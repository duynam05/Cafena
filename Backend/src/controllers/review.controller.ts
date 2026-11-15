import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ReviewService } from '../services/review.service.js';
import {
  CreateReviewDto,
  UpdateReviewDto,
  AdminReplyReviewDto,
  QueryReviewDto,
} from '../dto/review.dto.js';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { Roles } from '../guards/roles.decorator.js';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';

@ApiTags('Đánh giá Sản phẩm (Product Reviews & Ratings)')
@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // ==========================================
  // 1. HIỂN THỊ ĐÁNH GIÁ & THỐNG KÊ SAO (PUBLIC)
  // ==========================================

  @Public()
  @Get('product/:idOrSlug')
  @ApiOperation({
    summary: 'Lấy danh sách đánh giá của một sản phẩm & Tính điểm đánh giá trung bình',
    description:
      'Trả về điểm trung bình (averageRating), tổng số đánh giá, phân bố số sao (5★ -> 1★), kèm danh sách nhận xét có phân trang và lọc theo số sao.',
  })
  getProductReviews(
    @Param('idOrSlug') idOrSlug: string,
    @Query() query: QueryReviewDto,
  ) {
    return this.reviewService.getProductReviews(idOrSlug, query);
  }

  // ==========================================
  // 2. DÀNH CHO KHÁCH HÀNG ĐÃ ĐĂNG NHẬP
  // ==========================================

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('eligibility/:idOrSlug')
  @ApiOperation({
    summary: 'Kiểm tra khách hàng đã mua sản phẩm & có đủ điều kiện đánh giá hay chưa',
    description: 'Kiểm tra xem khách đã từng có đơn COMPLETED chứa sản phẩm này và chưa từng đánh giá trước đó.',
  })
  checkEligibility(
    @CurrentUser('id') userId: string,
    @Param('idOrSlug') idOrSlug: string,
  ) {
    return this.reviewService.checkEligibility(userId, idOrSlug);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post()
  @ApiOperation({
    summary: 'Gửi đánh giá sản phẩm (1-5 sao & Nhận xét)',
    description:
      'Yêu cầu: khách hàng phải có ít nhất 1 đơn hàng COMPLETED chứa sản phẩm và không được đánh giá trùng lặp cùng 1 sản phẩm.',
  })
  @ApiResponse({ status: 201, description: 'Gửi đánh giá thành công' })
  @ApiResponse({ status: 403, description: 'Chưa mua hoặc đơn chưa giao thành công (COMPLETED)' })
  @ApiResponse({ status: 409, description: 'Đã đánh giá sản phẩm này rồi (Trùng lặp)' })
  createReview(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewService.createReview(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-reviews')
  @ApiOperation({ summary: 'Xem danh sách các đánh giá mà bản thân đã viết' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  getMyReviews(
    @CurrentUser('id') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.reviewService.getMyReviews(userId, Number(page) || 1, Number(limit) || 10);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Patch(':reviewId')
  @ApiOperation({
    summary: 'Chỉnh sửa đánh giá của bản thân & tự động tính lại điểm trung bình',
  })
  updateMyReview(
    @CurrentUser('id') userId: string,
    @Param('reviewId') reviewId: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewService.updateMyReview(userId, reviewId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Delete(':reviewId')
  @ApiOperation({ summary: 'Xóa đánh giá (Chủ sở hữu hoặc Admin)' })
  deleteReview(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: Role,
    @Param('reviewId') reviewId: string,
  ) {
    return this.reviewService.deleteReview(userId, userRole, reviewId);
  }

  // ==========================================
  // 3. QUẢN TRỊ & PHẢN HỒI ĐÁNH GIÁ (ADMIN & STAFF)
  // ==========================================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/all')
  @ApiOperation({ summary: 'Quản lý toàn bộ đánh giá trên hệ thống (Admin, Staff)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'rating', required: false, type: Number })
  @ApiQuery({ name: 'isApproved', required: false, type: Boolean })
  findAllAdmin(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('rating') rating?: number,
    @Query('isApproved') isApproved?: boolean,
  ) {
    const approvedBool =
      isApproved !== undefined ? isApproved === true || String(isApproved) === 'true' : undefined;
    return this.reviewService.findAllAdmin(
      Number(page) || 1,
      Number(limit) || 10,
      rating ? Number(rating) : undefined,
      approvedBool,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/:reviewId/reply')
  @ApiOperation({ summary: 'Cửa hàng phản hồi bình luận đánh giá của khách hàng (Admin, Staff)' })
  adminReply(
    @Param('reviewId') reviewId: string,
    @Body() dto: AdminReplyReviewDto,
  ) {
    return this.reviewService.adminReply(reviewId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/:reviewId/status')
  @ApiOperation({ summary: 'Ẩn hoặc hiển thị đánh giá (Admin, Staff)' })
  @ApiQuery({ name: 'isApproved', required: false, type: Boolean })
  toggleApproval(
    @Param('reviewId') reviewId: string,
    @Query('isApproved') isApproved?: boolean,
  ) {
    const approvedBool =
      isApproved !== undefined ? isApproved === true || String(isApproved) === 'true' : undefined;
    return this.reviewService.toggleApproval(reviewId, approvedBool);
  }
}
