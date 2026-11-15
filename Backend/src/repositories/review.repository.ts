import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { OrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class ReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Kiểm tra khách hàng đã từng mua sản phẩm này và giao hàng thành công (COMPLETED) chưa
   */
  async findVerifiedCompletedOrder(userId: string, productId: string) {
    return this.prisma.order.findFirst({
      where: {
        userId,
        status: OrderStatus.COMPLETED,
        items: {
          some: { productId },
        },
      },
      select: { id: true, orderNumber: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Kiểm tra đánh giá trùng lặp cho cặp (userId, productId)
   */
  async findExistingReview(userId: string, productId: string) {
    return this.prisma.review.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.review.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, fullName: true, avatar: true } },
        product: { select: { ProductID: true, ProductName: true, slug: true, PathImage: true } },
      },
    });
  }

  /**
   * Helper: Tính lại điểm trung bình và tổng lượt đánh giá của Sản phẩm trong transaction
   */
  private async recalculateProductStats(tx: Prisma.TransactionClient, productId: string) {
    const stats = await tx.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });

    const rawAvg = stats._avg.rating || 0;
    const averageRating = Math.round(rawAvg * 10) / 10; // Làm tròn 1 chữ số thập phân (VD: 4.7)
    const reviewCount = stats._count._all || 0;

    await tx.product.update({
      where: { ProductID: productId },
      data: {
        averageRating,
        reviewCount,
      },
    });

    return { averageRating, reviewCount };
  }

  async createAndRecalculate(data: {
    userId: string;
    productId: string;
    orderId?: string;
    rating: number;
    comment?: string;
    images?: string[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          userId: data.userId,
          productId: data.productId,
          orderId: data.orderId,
          rating: data.rating,
          comment: data.comment,
          images: data.images || [],
          isApproved: true,
        },
        include: {
          user: { select: { id: true, fullName: true, avatar: true } },
        },
      });

      const stats = await this.recalculateProductStats(tx, data.productId);
      return { review, ...stats };
    });
  }

  async updateAndRecalculate(
    id: string,
    productId: string,
    data: Prisma.ReviewUpdateInput,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const review = await tx.review.update({
        where: { id },
        data,
        include: {
          user: { select: { id: true, fullName: true, avatar: true } },
        },
      });

      const stats = await this.recalculateProductStats(tx, productId);
      return { review, ...stats };
    });
  }

  async deleteAndRecalculate(id: string, productId: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });
      const stats = await this.recalculateProductStats(tx, productId);
      return stats;
    });
  }

  async findByProduct(params: {
    productId: string;
    where: Prisma.ReviewWhereInput;
    skip: number;
    take: number;
    orderBy: Prisma.ReviewOrderByWithRelationInput;
  }) {
    const [total, items] = await Promise.all([
      this.prisma.review.count({ where: params.where }),
      this.prisma.review.findMany({
        where: params.where,
        skip: params.skip,
        take: params.take,
        orderBy: params.orderBy,
        include: {
          user: {
            select: { id: true, fullName: true, avatar: true },
          },
        },
      }),
    ]);

    return { total, items };
  }

  async getRatingSummary(productId: string) {
    const [agg, grouped] = await Promise.all([
      this.prisma.review.aggregate({
        where: { productId, isApproved: true },
        _avg: { rating: true },
        _count: { _all: true },
      }),
      this.prisma.review.groupBy({
        by: ['rating'],
        where: { productId, isApproved: true },
        _count: { _all: true },
      }),
    ]);

    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    grouped.forEach((g) => {
      if (g.rating >= 1 && g.rating <= 5) {
        breakdown[g.rating] = g._count._all;
      }
    });

    const totalReviews = agg._count._all || 0;
    const averageRating = agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 0;

    return {
      averageRating,
      totalReviews,
      breakdown,
    };
  }

  async findByUser(userId: string, skip: number, take: number) {
    const where: Prisma.ReviewWhereInput = { userId };
    const [total, items] = await Promise.all([
      this.prisma.review.count({ where }),
      this.prisma.review.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: {
              ProductID: true,
              ProductName: true,
              slug: true,
              PathImage: true,
              Price: true,
            },
          },
        },
      }),
    ]);

    return { total, items };
  }

  async findAllAdmin(where: Prisma.ReviewWhereInput, skip: number, take: number) {
    const [total, items] = await Promise.all([
      this.prisma.review.count({ where }),
      this.prisma.review.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          product: { select: { ProductID: true, ProductName: true, slug: true } },
        },
      }),
    ]);

    return { total, items };
  }
}
