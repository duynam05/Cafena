import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrderService } from '../services/order.service.js';
import {
  CreateOrderDto,
  PreviewOrderDto,
  CancelOrderDto,
  UpdateOrderStatusDto,
  QueryOrderDto,
} from '../dto/order.dto.js';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { Roles } from '../guards/roles.decorator.js';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';

@ApiTags('Quản lý Đơn hàng (Orders)')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // ==========================================
  // 1. MÃ GIẢM GIÁ & TÍNH TOÁN NHÁP (VOUCHER & PREVIEW)
  // ==========================================

  @Public()
  @Get('vouchers')
  @ApiOperation({
    summary: 'Lấy danh sách mã giảm giá (Voucher) đang hoạt động',
    description: 'Hiển thị các mã khuyến mãi hiện có như CAFENA20, FREESHIP, CAFENA50K.',
  })
  getAvailableVouchers() {
    return this.orderService.getAvailableVouchers();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Tính thử tiền hàng, phí vận chuyển & mã giảm giá trước khi đặt hàng',
    description:
      'Tính trước tổng tiền hàng (subtotal), phí vận chuyển (Freeship >= 299k, dưới 299k là 30k), số tiền được giảm từ voucher và tổng thanh toán.',
  })
  previewOrder(
    @CurrentUser('id') userId: string,
    @Body() dto: PreviewOrderDto,
  ) {
    return this.orderService.previewOrder(userId, dto);
  }

  // ==========================================
  // 2. ĐẶT HÀNG & QUẢN LÝ ĐƠN CỦA KHÁCH HÀNG
  // ==========================================

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('checkout')
  @ApiOperation({
    summary: 'Tạo đơn hàng từ giỏ hàng (Checkout)',
    description:
      'Sinh mã ORD tự động, kiểm tra người nhận & địa chỉ (hoặc lấy từ addressId), kiểm tra tồn kho, áp dụng voucher, tính phí ship, lưu snapshot sản phẩm, trừ tồn kho và xóa giỏ.',
  })
  @ApiResponse({ status: 201, description: 'Đặt hàng thành công' })
  checkout(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateOrderDto,
  ) {
    return this.orderService.checkout(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-orders')
  @ApiOperation({
    summary: 'Lấy danh sách đơn hàng của khách hàng (phân trang, lọc & tìm kiếm)',
  })
  getMyOrders(
    @CurrentUser('id') userId: string,
    @Query() query: QueryOrderDto,
  ) {
    return this.orderService.getMyOrders(userId, query);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-orders/:idOrNumber/tracking')
  @ApiOperation({
    summary: 'Theo dõi trạng thái & lịch sử thay đổi đơn hàng (Timeline)',
    description: 'Trả về tiến trình thay đổi trạng thái đơn hàng theo thời gian thực.',
  })
  trackMyOrder(
    @CurrentUser('id') userId: string,
    @Param('idOrNumber') idOrNumber: string,
  ) {
    return this.orderService.trackOrder(idOrNumber, userId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('my-orders/:idOrNumber/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Khách hàng hủy đơn hàng theo điều kiện & Tự động hoàn tồn kho',
    description:
      'Cho phép hủy khi đơn đang ở PENDING hoặc CONFIRMED. Tự động cộng hoàn lại số lượng tồn kho và ghi nhận lịch sử hủy.',
  })
  cancelMyOrder(
    @CurrentUser('id') userId: string,
    @Param('idOrNumber') idOrNumber: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.orderService.cancelMyOrder(userId, idOrNumber, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-orders/:idOrNumber')
  @ApiOperation({
    summary: 'Xem chi tiết đơn hàng của bản thân (theo UUID hoặc Mã đơn ORD-...)',
  })
  getMyOrderDetail(
    @CurrentUser('id') userId: string,
    @Param('idOrNumber') idOrNumber: string,
  ) {
    return this.orderService.getOrderDetail(idOrNumber, userId);
  }

  // ==========================================
  // 3. QUẢN TRỊ ĐƠN HÀNG (ADMIN & STAFF)
  // ==========================================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/all')
  @ApiOperation({ summary: 'Danh sách toàn bộ đơn hàng hệ thống (Admin, Staff)' })
  findAllOrders(@Query() query: QueryOrderDto) {
    return this.orderService.findAllOrders(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/:idOrNumber')
  @ApiOperation({ summary: 'Xem chi tiết đơn hàng bất kỳ (Admin, Staff)' })
  getAdminOrderDetail(@Param('idOrNumber') idOrNumber: string) {
    return this.orderService.getOrderDetail(idOrNumber);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/:idOrNumber/status')
  @ApiOperation({
    summary: 'Cập nhật trạng thái đơn hàng theo quy trình (Admin, Staff)',
    description:
      'Chuyển trạng thái (CONFIRMED, PROCESSING, SHIPPING, COMPLETED, CANCELLED), tự động ghi lịch sử trạng thái và hoàn kho nếu hủy đơn.',
  })
  updateOrderStatus(
    @CurrentUser('id') adminUserId: string,
    @Param('idOrNumber') idOrNumber: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateOrderStatus(idOrNumber, adminUserId, dto);
  }
}
