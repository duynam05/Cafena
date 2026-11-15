import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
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
import { PaymentService } from '../services/payment.service.js';
import {
  CreatePaymentRequestDto,
  SimulateVnpayCallbackDto,
  ConfirmBankTransferDto,
  CreateRefundRequestDto,
  ProcessRefundDto,
  QueryTransactionDto,
} from '../dto/payment.dto.js';
import { CurrentUser } from '../guards/current-user.decorator.js';
import { Public } from '../guards/public.decorator.js';
import { Roles } from '../guards/roles.decorator.js';
import { RefundStatus, Role } from '@prisma/client';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';

@ApiTags('Thanh toán & Giao dịch (Payments)')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // ==========================================
  // 1. DANH SÁCH PHƯƠNG THỨC & TẠO YÊU CẦU THANH TOÁN
  // ==========================================

  @Public()
  @Get('methods')
  @ApiOperation({
    summary: 'Lấy danh sách các phương thức thanh toán đang hỗ trợ',
    description: 'Trả về danh sách COD, BANK_TRANSFER (VietQR) và VNPAY.',
  })
  getPaymentMethods() {
    return this.paymentService.getPaymentMethods();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('create')
  @ApiOperation({
    summary: 'Tạo yêu cầu thanh toán (COD, Chuyển khoản VietQR, hoặc VNPay Online)',
    description:
      'Khởi tạo giao dịch thanh toán cho đơn hàng: sinh thông tin chuyển khoản kèm ảnh VietQR hoặc tạo link chuyển hướng VNPay ký HMAC-SHA512.',
  })
  createPaymentRequest(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePaymentRequestDto,
    @Req() req: any,
  ) {
    const clientIp =
      req.headers['x-forwarded-for'] ||
      req.connection?.remoteAddress ||
      req.ip ||
      '127.0.0.1';
    return this.paymentService.createPaymentRequest(userId, dto, String(clientIp));
  }

  // ==========================================
  // 2. TIẾP NHẬN CALLBACK, XÁC MINH CHỮ KÝ & GIẢ LẬP SANDBOX
  // ==========================================

  @Public()
  @Get('vnpay/callback')
  @ApiOperation({
    summary: 'Tiếp nhận Callback Return URL từ VNPay & Xác minh chữ ký HMAC-SHA512',
    description: 'Kiểm tra chữ ký vnp_SecureHash, xử lý cập nhật PAID (nếu 00) hoặc FAILED (nếu lỗi).',
  })
  handleVnpayCallback(@Query() query: Record<string, any>) {
    return this.paymentService.handleVnpayCallback(query);
  }

  @Public()
  @Post('vnpay/ipn')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Tiếp nhận IPN Webhook từ máy chủ VNPay',
    description: 'Endpoint tiếp nhận thông báo tức thì (Instant Payment Notification) từ VNPay.',
  })
  handleVnpayIpn(@Query() query: Record<string, any>, @Body() body: Record<string, any>) {
    const params = Object.keys(query).length > 0 ? query : body;
    return this.paymentService.handleVnpayCallback(params);
  }

  @Public()
  @Post('vnpay/simulate-callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[Sandbox Simulator] Giả lập Callback VNPay chuẩn chữ ký HMAC-SHA512 cho Localhost',
    description:
      'Giúp kiểm thử ngay luồng thanh toán thành công (00), thanh toán thất bại (24) hoặc giả mạo chữ ký (tamperSignature=true) trên Postman mà không cần tên miền công khai.',
  })
  simulateVnpayCallback(@Body() dto: SimulateVnpayCallbackDto) {
    return this.paymentService.simulateVnpayCallback(dto);
  }

  // ==========================================
  // 3. LỊCH SỬ GIAO DỊCH & YÊU CẦU HOÀN TIỀN (KHÁCH HÀNG)
  // ==========================================

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('my-transactions')
  @ApiOperation({ summary: 'Xem lịch sử giao dịch thanh toán của bản thân' })
  getMyTransactions(
    @CurrentUser('id') userId: string,
    @Query() query: QueryTransactionDto,
  ) {
    return this.paymentService.getMyTransactions(userId, query);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('order/:orderIdOrNumber')
  @ApiOperation({ summary: 'Xem các giao dịch thanh toán của một đơn hàng cụ thể' })
  getOrderTransactions(
    @CurrentUser('id') userId: string,
    @Param('orderIdOrNumber') orderIdOrNumber: string,
  ) {
    return this.paymentService.getOrderTransactions(orderIdOrNumber, userId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Post('refunds')
  @ApiOperation({
    summary: 'Khách hàng gửi yêu cầu hoàn tiền cho đơn đã thanh toán (PAID)',
    description: 'Chỉ áp dụng cho đơn hàng có paymentStatus = PAID.',
  })
  requestRefund(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateRefundRequestDto,
  ) {
    return this.paymentService.requestRefund(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @Get('refunds/my-requests')
  @ApiOperation({ summary: 'Xem danh sách yêu cầu hoàn tiền của bản thân' })
  getMyRefundRequests(@CurrentUser('id') userId: string) {
    return this.paymentService.getMyRefundRequests(userId);
  }

  // ==========================================
  // 4. QUẢN TRỊ THANH TOÁN & DUYỆT HOÀN TIỀN (ADMIN & STAFF)
  // ==========================================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/transactions')
  @ApiOperation({ summary: 'Xem toàn bộ lịch sử giao dịch trên hệ thống (Admin, Staff)' })
  getAllTransactions(@Query() query: QueryTransactionDto) {
    return this.paymentService.getAllTransactions(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Post('admin/bank-transfer/:transactionRef/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xác nhận đã nhận tiền chuyển khoản ngân hàng (Admin, Staff)',
    description: 'Cập nhật giao dịch sang SUCCESS và đơn hàng sang PAID.',
  })
  confirmBankTransfer(
    @Param('transactionRef') transactionRef: string,
    @Body() dto: ConfirmBankTransferDto,
  ) {
    return this.paymentService.confirmBankTransfer(transactionRef, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Get('admin/refunds')
  @ApiOperation({ summary: 'Danh sách tất cả yêu cầu hoàn tiền từ khách hàng (Admin, Staff)' })
  @ApiQuery({ name: 'status', enum: RefundStatus, required: false })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  getAllRefundRequests(
    @Query('status') status?: RefundStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.paymentService.getAllRefundRequests(
      status,
      Number(page) || 1,
      Number(limit) || 10,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @ApiBearerAuth('JWT-auth')
  @Patch('admin/refunds/:refundId')
  @ApiOperation({
    summary: 'Duyệt, Hoàn tất hoặc Từ chối yêu cầu hoàn tiền (Admin, Staff)',
    description:
      'Nếu chọn COMPLETED: cập nhật paymentStatus của đơn hàng thành REFUNDED và lưu giao dịch hoàn tiền vào lịch sử.',
  })
  processRefund(
    @CurrentUser('id') adminUserId: string,
    @Param('refundId') refundId: string,
    @Body() dto: ProcessRefundDto,
  ) {
    return this.paymentService.processRefund(refundId, adminUserId, dto);
  }
}
