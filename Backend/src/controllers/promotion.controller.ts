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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PromotionService } from '../services/promotion.service.js';
import {
  CreatePromotionDto,
  UpdatePromotionDto,
  ValidatePromotionDto,
  ApplyPromotionToOrderDto,
  QueryPromotionDto,
} from '../dto/promotion.dto.js';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { Roles } from '../guards/roles.decorator.js';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';

@ApiTags('Khuyến mãi & Mã giảm giá (Promotions & Vouchers)')
@Controller('promotions')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  // ==========================================
  // 1. DÀNH CHO KHÁCH HÀNG & PUBLIC
  // ==========================================

  @Public()
  @Get('active')
  @ApiOperation({
    summary: 'Lấy danh sách mã giảm giá đang hoạt động (Public)',
    description: 'Trả về các mã khuyến mãi còn hiệu lực thời gian và chưa hết lượt sử dụng.',
  })
  getActiveVouchers() {
    return this.promotionService.getActiveVouchers();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('eligible')
  @ApiOperation({
    summary: 'Lấy danh sách mã giảm giá kèm điều kiện khả dụng cho tài khoản hiện tại',
    description:
      'Tự động kiểm tra khách hàng có thuộc đối tượng được dùng (VD: khách mới) và còn bao nhiêu lượt sử dụng.',
  })
  getEligibleVouchers(@CurrentUser('id') userId: string) {
    return this.promotionService.getActiveVouchers(userId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Kiểm tra mã giảm giá với giỏ hàng hiện tại & tính số tiền giảm',
    description:
      'Kiểm tra toàn diện: hạn dùng, đơn tối thiểu, giới hạn lượt dùng (hệ thống & cá nhân), đối tượng (All/Khách mới/Sản phẩm/Danh mục) và tính chính xác số tiền được giảm.',
  })
  validateWithCart(
    @CurrentUser('id') userId: string,
    @Body() dto: ValidatePromotionDto,
  ) {
    return this.promotionService.validateWithCart(userId, dto.code);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('apply-to-order')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Áp dụng mã giảm giá trực tiếp vào đơn hàng đang chờ (PENDING & UNPAID)',
    description: 'Cập nhật số tiền giảm vào đơn hàng và lưu lịch sử sử dụng mã.',
  })
  applyToOrder(
    @CurrentUser('id') userId: string,
    @Body() dto: ApplyPromotionToOrderDto,
  ) {
    return this.promotionService.applyToOrder(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-usages')
  @ApiOperation({
    summary: 'Xem lịch sử các mã giảm giá mà bản thân đã sử dụng',
  })
  getMyUsageHistory(@CurrentUser('id') userId: string) {
    return this.promotionService.getMyUsageHistory(userId);
  }

  // ==========================================
  // 2. QUẢN TRỊ MÃ KHUYẾN MÃI (ADMIN & STAFF)
  // ==========================================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin')
  @ApiOperation({ summary: 'Danh sách toàn bộ mã giảm giá (Admin, Staff - có phân trang & bộ lọc)' })
  findAllAdmin(@Query() query: QueryPromotionDto) {
    return this.promotionService.findAllAdmin(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Post('admin')
  @ApiOperation({ summary: 'Tạo mới mã giảm giá (Admin, Staff)' })
  create(@Body() dto: CreatePromotionDto) {
    return this.promotionService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/:id')
  @ApiOperation({ summary: 'Cập nhật thông tin mã giảm giá (Admin, Staff)' })
  update(@Param('id') id: string, @Body() dto: UpdatePromotionDto) {
    return this.promotionService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/:id/status')
  @ApiOperation({ summary: 'Kích hoạt hoặc tạm ngừng mã giảm giá (Admin, Staff)' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  toggleStatus(@Param('id') id: string, @Query('isActive') isActive?: boolean) {
    const activeBool =
      isActive !== undefined ? isActive === true || String(isActive) === 'true' : undefined;
    return this.promotionService.toggleStatus(id, activeBool);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @Delete('admin/:id')
  @ApiOperation({ summary: 'Xóa mã giảm giá an toàn (Admin)' })
  remove(@Param('id') id: string) {
    return this.promotionService.remove(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/:id/usages')
  @ApiOperation({ summary: 'Xem lịch sử chi tiết khách hàng đã sử dụng mã này (Admin, Staff)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  getVoucherUsageHistory(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.promotionService.getVoucherUsageHistory(
      id,
      Number(page) || 1,
      Number(limit) || 10,
    );
  }
}
