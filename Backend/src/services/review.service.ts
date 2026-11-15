import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { ReviewRepository } from '../repositories/review.repository.js';
import { ProductRepository } from '../repositories/product.repository.js';
import { calculatePagination } from '../utils/pagination.util.js';
import {
  CreateReviewDto,
  UpdateReviewDto,
  AdminReplyReviewDto,
  QueryReviewDto,
} from '../dto/review.dto.js';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class ReviewService {
  constructor(
    @Inject(ReviewRepository) private readonly reviewRepo: ReviewRepository,
    @Inject(ProductRepository) private readonly productRepo: ProductRepository,
  ) {}

  /**
   * 1, 2, 3, 4, 7. Gửi đánh giá sản phẩm (1-5 sao, nhận xét, kiểm tra đã mua COMPLETED, chống trùng lặp)
   */
  async createReview(userId: string, dto: CreateReviewDto) {
    // Kiểm tra sản phẩm tồn tại (theo ProductID hoặc Slug)
    const product = await this.productRepo.findByIdOrSlug(dto.productId);
    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm "${dto.productId}"`);
    }

    // 4. Kiểm tra khách hàng đã mua sản phẩm và đơn hàng đã COMPLETED chưa
    const verifiedOrder = await this.reviewRepo.findVerifiedCompletedOrder(
      userId,
      product.ProductID,
    );
    if (!verifiedOrder) {
      throw new ForbiddenException(
        'Bạn chỉ có thể đánh giá sản phẩm sau khi đã đặt mua và giao hàng thành công (Trạng thái đơn: COMPLETED).',
      );
    }

    // 7. Kiểm tra đánh giá trùng lặp (1 đánh giá / 1 sản phẩm)
    const existingReview = await this.reviewRepo.findExistingReview(
      userId,
      product.ProductID,
    );
    if (existingReview) {
      throw new ConflictException(
        'Bạn đã gửi đánh giá cho sản phẩm này rồi! Bạn có thể chỉnh sửa lại nhận xét trước đó của mình.',
      );
    }

    const result = await this.reviewRepo.createAndRecalculate({
      userId,
      productId: product.ProductID,
      orderId: verifiedOrder.id,
      rating: dto.rating,
      comment: dto.comment?.trim(),
      images: dto.images || [],
    });

    return {
      message: 'Cảm ơn bạn đã gửi đánh giá cho sản phẩm!',
      review: result.review,
      productStats: {
        averageRating: result.averageRating,
        reviewCount: result.reviewCount,
      },
    };
  }

  /**
   * Kiểm tra nhanh xem khách hàng hiện tại có đủ điều kiện viết đánh giá cho sản phẩm hay chưa
   */
  async checkEligibility(userId: string, idOrSlug: string) {
    const product = await this.productRepo.findByIdOrSlug(idOrSlug);
    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm "${idOrSlug}"`);
    }

    const [verifiedOrder, existingReview] = await Promise.all([
      this.reviewRepo.findVerifiedCompletedOrder(userId, product.ProductID),
      this.reviewRepo.findExistingReview(userId, product.ProductID),
    ]);

    const hasPurchased = Boolean(verifiedOrder);
    const hasReviewed = Boolean(existingReview);
    const canReview = hasPurchased && !hasReviewed;

    let reason = 'Bạn đủ điều kiện đánh giá sản phẩm này';
    if (!hasPurchased) {
      reason = 'Bạn cần mua và nhận sản phẩm thành công (COMPLETED) trước khi gửi đánh giá';
    } else if (hasReviewed) {
      reason = 'Bạn đã đánh giá sản phẩm này trước đó (có thể chỉnh sửa đánh giá cũ)';
    }

    return {
      productId: product.ProductID,
      productName: product.ProductName,
      canReview,
      hasPurchased,
      hasReviewed,
      existingReview,
      reason,
    };
  }

  /**
   * 5 & 6. Lấy danh sách đánh giá theo sản phẩm + Tính điểm trung bình & phân bố sao
   */
  async getProductReviews(idOrSlug: string, query: QueryReviewDto) {
    const product = await this.productRepo.findByIdOrSlug(idOrSlug);
    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm "${idOrSlug}"`);
    }

    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      productId: product.ProductID,
      isApproved: true,
    };

    if (query.rating) {
      where.rating = Number(query.rating);
    }

    if (query.hasImages) {
      where.images = { isEmpty: false };
    }

    let orderBy: Prisma.ReviewOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sortBy === 'oldest') orderBy = { createdAt: 'asc' };
    else if (query.sortBy === 'highest') orderBy = { rating: 'desc' };
    else if (query.sortBy === 'lowest') orderBy = { rating: 'asc' };

    const [summary, listResult] = await Promise.all([
      this.reviewRepo.getRatingSummary(product.ProductID),
      this.reviewRepo.findByProduct({
        productId: product.ProductID,
        where,
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    return {
      productId: product.ProductID,
      productName: product.ProductName,
      summary,
      items: listResult.items,
      meta: calculatePagination(listResult.total, page, limit),
    };
  }

  /**
   * Xem danh sách đánh giá mà khách hàng hiện tại đã viết
   */
  async getMyReviews(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const { total, items } = await this.reviewRepo.findByUser(userId, skip, limit);
    return {
      items,
      meta: calculatePagination(total, page, limit),
    };
  }

  /**
   * Chỉnh sửa đánh giá của bản thân (khi muốn cập nhật lại số sao hoặc nhận xét)
   */
  async updateMyReview(userId: string, reviewId: string, dto: UpdateReviewDto) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundException(`Không tìm thấy đánh giá ID "${reviewId}"`);
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa đánh giá của người khác');
    }

    const result = await this.reviewRepo.updateAndRecalculate(reviewId, review.productId, {
      ...(dto.rating !== undefined && { rating: dto.rating }),
      ...(dto.comment !== undefined && { comment: dto.comment?.trim() }),
      ...(dto.images !== undefined && { images: dto.images }),
    });

    return {
      message: 'Cập nhật đánh giá thành công!',
      review: result.review,
      productStats: {
        averageRating: result.averageRating,
        reviewCount: result.reviewCount,
      },
    };
  }

  /**
   * Xóa đánh giá (Chủ sở hữu hoặc Admin)
   */
  async deleteReview(userId: string, userRole: Role, reviewId: string) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundException(`Không tìm thấy đánh giá ID "${reviewId}"`);
    }

    if (review.userId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('Bạn không có quyền xóa đánh giá này');
    }

    const stats = await this.reviewRepo.deleteAndRecalculate(reviewId, review.productId);

    return {
      message: 'Đã xóa đánh giá thành công và cập nhật lại điểm sản phẩm',
      productStats: stats,
    };
  }

  // ==========================================
  // QUẢN TRỊ & PHẢN HỒI ĐÁNH GIÁ (ADMIN & STAFF)
  // ==========================================

  async findAllAdmin(
    page: number = 1,
    limit: number = 10,
    rating?: number,
    isApproved?: boolean,
  ) {
    const skip = (page - 1) * limit;
    const where: Prisma.ReviewWhereInput = {};
    if (rating) where.rating = Number(rating);
    if (isApproved !== undefined) where.isApproved = isApproved;

    const { total, items } = await this.reviewRepo.findAllAdmin(where, skip, limit);
    return {
      items,
      meta: calculatePagination(total, page, limit),
    };
  }

  async adminReply(reviewId: string, dto: AdminReplyReviewDto) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundException(`Không tìm thấy đánh giá ID "${reviewId}"`);
    }

    const result = await this.reviewRepo.updateAndRecalculate(reviewId, review.productId, {
      adminReply: dto.adminReply.trim(),
      repliedAt: new Date(),
    });

    return {
      message: 'Đã phản hồi đánh giá khách hàng thành công!',
      review: result.review,
    };
  }

  async toggleApproval(reviewId: string, isApproved?: boolean) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundException(`Không tìm thấy đánh giá ID "${reviewId}"`);
    }

    const newStatus = isApproved !== undefined ? isApproved : !review.isApproved;
    const result = await this.reviewRepo.updateAndRecalculate(reviewId, review.productId, {
      isApproved: newStatus,
    });

    return {
      message: `Đã ${newStatus ? 'hiển thị' : 'ẩn'} đánh giá thành công`,
      review: result.review,
      productStats: {
        averageRating: result.averageRating,
        reviewCount: result.reviewCount,
      },
    };
  }
}
