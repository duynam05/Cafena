import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentRepository } from '../repositories/payment.repository.js';
import { OrderRepository } from '../repositories/order.repository.js';
import { VnpayUtil } from '../utils/vnpay.util.js';
import { calculatePagination } from '../utils/pagination.util.js';
import {
  CreatePaymentRequestDto,
  SimulateVnpayCallbackDto,
  ConfirmBankTransferDto,
  CreateRefundRequestDto,
  ProcessRefundDto,
  QueryTransactionDto,
} from '../dto/payment.dto.js';
import {
  OrderStatus,
  PaymentStatus,
  RefundStatus,
  TransactionStatus,
} from '@prisma/client';

const VNPAY_RESPONSE_MESSAGES: Record<string, string> = {
  '00': 'Giao dịch thành công',
  '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường).',
  '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking tại ngân hàng.',
  '10': 'Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần.',
  '11': 'Đã hết hạn chờ thanh toán. Xin quý khách vui lòng thực hiện lại giao dịch.',
  '12': 'Thẻ/Tài khoản của khách hàng bị khóa.',
  '13': 'Quý khách nhập sai mật khẩu xác thực giao dịch (OTP).',
  '24': 'Khách hàng hủy giao dịch.',
  '51': 'Tài khoản của quý khách không đủ số dư để thực hiện giao dịch.',
  '65': 'Tài khoản đã vượt quá hạn mức giao dịch trong ngày.',
  '75': 'Ngân hàng thanh toán đang bảo trì.',
  '79': 'Nhập sai mật khẩu thanh toán quá số lần quy định.',
  '99': 'Lỗi không xác định từ cổng thanh toán.',
};

@Injectable()
export class PaymentService {
  constructor(
    @Inject(PaymentRepository) private readonly paymentRepo: PaymentRepository,
    @Inject(OrderRepository) private readonly orderRepo: OrderRepository,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  /**
   * 1. Lấy danh sách các phương thức thanh toán đang hỗ trợ
   */
  getPaymentMethods() {
    return [
      {
        code: 'COD',
        name: 'Thanh toán khi nhận hàng (COD)',
        description: 'Thanh toán trực tiếp bằng tiền mặt cho nhân viên giao hàng khi nhận sản phẩm.',
        isOnline: false,
        isEnabled: true,
      },
      {
        code: 'BANK_TRANSFER',
        name: 'Chuyển khoản ngân hàng (VietQR)',
        description: 'Quét mã QR chuyển khoản nhanh 24/7 tự động điền số tiền và mã đơn hàng.',
        isOnline: true,
        isEnabled: true,
      },
      {
        code: 'VNPAY',
        name: 'Ví điện tử / Cổng thanh toán VNPay',
        description: 'Thanh toán trực tuyến an toàn qua ứng dụng ngân hàng, thẻ ATM nội địa hoặc thẻ quốc tế Visa/Master.',
        isOnline: true,
        isEnabled: true,
      },
    ];
  }

  /**
   * Helper: Định dạng ngày chuẩn VNPay yyyyMMddHHmmss
   */
  private formatVnpDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      date.getFullYear() +
      pad(date.getMonth() + 1) +
      pad(date.getDate()) +
      pad(date.getHours()) +
      pad(date.getMinutes()) +
      pad(date.getSeconds())
    );
  }

  /**
   * 2, 3, 4, 5. Tạo yêu cầu thanh toán (COD, Chuyển khoản VietQR, VNPay)
   */
  async createPaymentRequest(
    userId: string,
    dto: CreatePaymentRequestDto,
    clientIp: string = '127.0.0.1',
  ) {
    const order = await this.orderRepo.findOrderByIdOrNumber(dto.orderIdOrNumber);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${dto.orderIdOrNumber}"`);
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền thanh toán cho đơn hàng của người khác');
    }

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Không thể tạo thanh toán cho đơn hàng đã bị hủy');
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException(`Đơn hàng ${order.orderNumber} đã được thanh toán trước đó rồi`);
    }

    const method = dto.paymentMethod.toUpperCase().trim();
    const transactionRef = `PAY-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 2. XỬ LÝ PHƯƠNG THỨC COD
    if (method === 'COD') {
      const tx = await this.paymentRepo.createTransaction({
        order: { connect: { id: order.id } },
        user: { connect: { id: userId } },
        paymentMethod: 'COD',
        transactionRef,
        amount: order.totalAmount,
        status: TransactionStatus.PENDING,
        responseMessage: 'Xác nhận phương thức thanh toán khi nhận hàng (COD)',
      });

      return {
        paymentMethod: 'COD',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        transactionRef: tx.transactionRef,
        message: 'Đã ghi nhận thanh toán tiền mặt khi nhận hàng (COD).',
      };
    }

    // 3. XỬ LÝ CHUYỂN KHOẢN NGÂN HÀNG & TỰ ĐỘNG SINH MÃ VIETQR
    if (method === 'BANK_TRANSFER') {
      const bankId = this.configService.get<string>('bank.bankId', 'MB');
      const bankName = this.configService.get<string>('bank.bankName', 'MB Bank');
      const accountNo = this.configService.get<string>('bank.accountNo', '090123456789');
      const accountName = this.configService.get<string>('bank.accountName', 'CAFENA COFFEE VIETNAM');

      const transferContent = order.orderNumber;
      const qrImageUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${Math.round(order.totalAmount)}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountName)}`;

      const tx = await this.paymentRepo.createTransaction({
        order: { connect: { id: order.id } },
        user: { connect: { id: userId } },
        paymentMethod: 'BANK_TRANSFER',
        transactionRef,
        amount: order.totalAmount,
        status: TransactionStatus.PENDING,
        paymentUrl: qrImageUrl,
        responseMessage: 'Chờ khách hàng chuyển khoản ngân hàng qua mã VietQR',
      });

      return {
        paymentMethod: 'BANK_TRANSFER',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        transactionRef: tx.transactionRef,
        bankInfo: {
          bankId,
          bankName,
          accountNo,
          accountName,
          transferContent,
          qrImageUrl,
        },
        message: 'Vui lòng quét mã QR hoặc chuyển khoản đúng nội dung để hoàn tất thanh toán.',
      };
    }

    // 4 & 5. TẠO YÊU CẦU THANH TOÁN TRỰC TUYẾN VNPAY (CHUẨN HMAC-SHA512)
    if (method === 'VNPAY') {
      const tmnCode = this.configService.get<string>('vnpay.tmnCode', 'CAFENA_SANDBOX_TMN');
      const hashSecret = this.configService.get<string>(
        'vnpay.hashSecret',
        'CAFENA_SUPER_SECRET_VNPAY_HASH_KEY_2026',
      );
      const vnpUrl = this.configService.get<string>(
        'vnpay.url',
        'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
      );
      const returnUrl = this.configService.get<string>(
        'vnpay.returnUrl',
        'http://localhost:4000/api/v1/payments/vnpay/callback',
      );

      const now = new Date();
      const expireDate = new Date(now.getTime() + 15 * 60 * 1000); // Hạn 15 phút

      const vnpParams: Record<string, any> = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: tmnCode,
        vnp_Locale: dto.locale === 'en' ? 'en' : 'vn',
        vnp_CurrCode: 'VND',
        vnp_TxnRef: transactionRef,
        vnp_OrderInfo: `Thanh toan don hang ${order.orderNumber} tai Cafena Coffee`,
        vnp_OrderType: 'other',
        vnp_Amount: Math.round(order.totalAmount * 100), // VNPay yêu cầu nhân 100
        vnp_ReturnUrl: returnUrl,
        vnp_IpAddr: clientIp === '::1' ? '127.0.0.1' : clientIp,
        vnp_CreateDate: this.formatVnpDate(now),
        vnp_ExpireDate: this.formatVnpDate(expireDate),
      };

      const { queryString, secureHash } = VnpayUtil.createSignature(vnpParams, hashSecret);
      const paymentUrl = `${vnpUrl}?${queryString}`;

      const tx = await this.paymentRepo.createTransaction({
        order: { connect: { id: order.id } },
        user: { connect: { id: userId } },
        paymentMethod: 'VNPAY',
        transactionRef,
        amount: order.totalAmount,
        status: TransactionStatus.PENDING,
        paymentUrl,
        responseMessage: 'Đã khởi tạo liên kết thanh toán VNPay, đang chờ phản hồi',
      });

      return {
        paymentMethod: 'VNPAY',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        transactionRef: tx.transactionRef,
        paymentUrl,
        signaturePreview: secureHash.substring(0, 16) + '...',
        message: 'Tạo liên kết thanh toán VNPay thành công! Vui lòng chuyển hướng tới paymentUrl.',
      };
    }

    throw new BadRequestException(`Phương thức thanh toán "${dto.paymentMethod}" không được hỗ trợ`);
  }

  /**
   * 6, 7, 8, 10. Tiếp nhận Callback từ VNPay, Xác minh chữ ký HMAC-SHA512 & Cập nhật trạng thái
   */
  async handleVnpayCallback(vnpParams: Record<string, any>) {
    const hashSecret = this.configService.get<string>(
      'vnpay.hashSecret',
      'CAFENA_SUPER_SECRET_VNPAY_HASH_KEY_2026',
    );

    // 7. Xác minh chữ ký giao dịch
    const isValidSignature = VnpayUtil.verifySignature(vnpParams, hashSecret);
    if (!isValidSignature) {
      throw new BadRequestException('Xác minh chữ ký thất bại: Chữ ký VNPay không hợp lệ (Invalid Checksum)');
    }

    const transactionRef = String(vnpParams['vnp_TxnRef'] || '');
    const responseCode = String(vnpParams['vnp_ResponseCode'] || '99');
    const gatewayTransId = String(vnpParams['vnp_TransactionNo'] || '');
    const vnpAmount = Number(vnpParams['vnp_Amount'] || 0) / 100;

    const tx = await this.paymentRepo.findTransactionByRef(transactionRef);
    if (!tx) {
      throw new NotFoundException(`Không tìm thấy giao dịch với mã tham chiếu "${transactionRef}"`);
    }

    if (Math.round(vnpAmount) !== Math.round(tx.amount)) {
      throw new BadRequestException(
        `Số tiền thanh toán không khớp (Cổng gửi: ${vnpAmount}đ, Đơn hàng: ${tx.amount}đ)`,
      );
    }

    // Kiểm tra Idempotency (tránh xử lý lặp)
    if (tx.status === TransactionStatus.SUCCESS) {
      return {
        isSuccess: true,
        alreadyProcessed: true,
        orderNumber: tx.order.orderNumber,
        transactionRef: tx.transactionRef,
        paymentStatus: PaymentStatus.PAID,
        message: 'Giao dịch này đã được ghi nhận thanh toán thành công trước đó.',
      };
    }

    const responseMessage =
      VNPAY_RESPONSE_MESSAGES[responseCode] || `Mã phản hồi từ VNPay: ${responseCode}`;

    // 8. Thanh toán thành công (ResponseCode === '00')
    if (responseCode === '00') {
      const result = await this.paymentRepo.completePaymentTransaction({
        transactionId: tx.id,
        orderId: tx.orderId,
        paymentMethod: 'VNPAY',
        gatewayTransId,
        responseCode,
        responseMessage,
        rawCallbackData: vnpParams,
      });

      return {
        isSuccess: true,
        orderNumber: result.order.orderNumber,
        transactionRef: result.transaction.transactionRef,
        gatewayTransId: result.transaction.gatewayTransId,
        amount: result.transaction.amount,
        paymentStatus: result.order.paymentStatus,
        transactionStatus: result.transaction.status,
        message: 'Thanh toán qua VNPay thành công! Trạng thái đơn hàng đã được cập nhật thành PAID.',
      };
    }

    // 10. Xử lý thanh toán thất bại
    const failResult = await this.paymentRepo.failPaymentTransaction({
      transactionId: tx.id,
      orderId: tx.orderId,
      responseCode,
      responseMessage,
      rawCallbackData: vnpParams,
    });

    return {
      isSuccess: false,
      orderNumber: failResult.order.orderNumber,
      transactionRef: failResult.transaction.transactionRef,
      responseCode,
      paymentStatus: failResult.order.paymentStatus,
      transactionStatus: failResult.transaction.status,
      message: `Thanh toán thất bại: ${responseMessage}. Bạn có thể thử tạo lại yêu cầu thanh toán khác.`,
    };
  }

  /**
   * Công cụ giả lập Callback VNPay chuẩn chữ ký HMAC-SHA512 để kiểm thử trên Localhost
   */
  async simulateVnpayCallback(dto: SimulateVnpayCallbackDto) {
    const tx = await this.paymentRepo.findTransactionByRef(dto.transactionRef);
    if (!tx) {
      throw new NotFoundException(`Không tìm thấy giao dịch "${dto.transactionRef}" để giả lập`);
    }

    const tmnCode = this.configService.get<string>('vnpay.tmnCode', 'CAFENA_SANDBOX_TMN');
    const hashSecret = this.configService.get<string>(
      'vnpay.hashSecret',
      'CAFENA_SUPER_SECRET_VNPAY_HASH_KEY_2026',
    );

    const mockParams: Record<string, any> = {
      vnp_TmnCode: tmnCode,
      vnp_Amount: Math.round(tx.amount * 100),
      vnp_BankCode: 'NCB',
      vnp_BankTranNo: `VNP${Date.now()}`,
      vnp_CardType: 'ATM',
      vnp_OrderInfo: `Thanh toan don hang ${tx.order.orderNumber}`,
      vnp_PayDate: this.formatVnpDate(new Date()),
      vnp_ResponseCode: dto.isSuccess ? '00' : '24',
      vnp_TransactionNo: String(Math.floor(10000000 + Math.random() * 90000000)),
      vnp_TransactionStatus: dto.isSuccess ? '00' : '02',
      vnp_TxnRef: tx.transactionRef,
    };

    const { secureHash } = VnpayUtil.createSignature(mockParams, hashSecret);

    // Nếu người dùng muốn kiểm tra cơ chế chống giả mạo chữ ký
    mockParams['vnp_SecureHash'] = dto.tamperSignature
      ? secureHash.replace(/^.{4}/, 'DEAD')
      : secureHash;

    return this.handleVnpayCallback(mockParams);
  }

  /**
   * Quản trị viên xác nhận đã nhận tiền chuyển khoản ngân hàng (Bank Transfer)
   */
  async confirmBankTransfer(transactionRef: string, dto: ConfirmBankTransferDto) {
    const tx = await this.paymentRepo.findTransactionByRef(transactionRef);
    if (!tx) {
      throw new NotFoundException(`Không tìm thấy giao dịch "${transactionRef}"`);
    }

    if (tx.status === TransactionStatus.SUCCESS) {
      throw new BadRequestException('Giao dịch chuyển khoản này đã được xác nhận thành công trước đó');
    }

    const result = await this.paymentRepo.completePaymentTransaction({
      transactionId: tx.id,
      orderId: tx.orderId,
      paymentMethod: tx.paymentMethod,
      gatewayTransId: dto.gatewayTransId || `MANUAL-${Date.now()}`,
      responseCode: '00',
      responseMessage: dto.note || 'Quản trị viên đã xác nhận nhận tiền chuyển khoản',
    });

    return {
      message: `Đã xác nhận thanh toán thành công cho đơn hàng ${result.order.orderNumber}`,
      transaction: result.transaction,
      orderPaymentStatus: result.order.paymentStatus,
    };
  }

  /**
   * 9. Xem lịch sử giao dịch của khách hàng
   */
  async getMyTransactions(userId: string, query: QueryTransactionDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const { total, transactions } = await this.paymentRepo.findUserTransactions(
      userId,
      skip,
      limit,
      query.status,
      query.paymentMethod,
    );

    return {
      items: transactions,
      meta: calculatePagination(total, page, limit),
    };
  }

  /**
   * Xem lịch sử giao dịch của một đơn hàng cụ thể
   */
  async getOrderTransactions(orderIdOrNumber: string, userId?: string) {
    const order = await this.orderRepo.findOrderByIdOrNumber(orderIdOrNumber);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${orderIdOrNumber}"`);
    }

    if (userId && order.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền xem giao dịch của đơn hàng này');
    }

    const transactions = await this.paymentRepo.findTransactionsByOrder(order.id);
    return {
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      totalAmount: order.totalAmount,
      transactions,
    };
  }

  /**
   * Quản trị viên xem toàn bộ giao dịch hệ thống
   */
  async getAllTransactions(query: QueryTransactionDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const { total, transactions } = await this.paymentRepo.findAllTransactions(
      skip,
      limit,
      query.status,
      query.paymentMethod,
    );

    return {
      items: transactions,
      meta: calculatePagination(total, page, limit),
    };
  }

  // ==========================================
  // 11. QUẢN LÝ YÊU CẦU HOÀN TIỀN (REFUND)
  // ==========================================

  /**
   * Khách hàng gửi yêu cầu hoàn tiền cho đơn đã thanh toán
   */
  async requestRefund(userId: string, dto: CreateRefundRequestDto) {
    const order = await this.orderRepo.findOrderByIdOrNumber(dto.orderIdOrNumber);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${dto.orderIdOrNumber}"`);
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền gửi yêu cầu hoàn tiền cho đơn hàng của người khác');
    }

    if (order.paymentStatus !== PaymentStatus.PAID) {
      throw new BadRequestException(
        `Chỉ có thể yêu cầu hoàn tiền đối với đơn hàng đã thanh toán (PAID). Trạng thái hiện tại: ${order.paymentStatus}`,
      );
    }

    const existingRefund = await this.paymentRepo.findActiveRefundByOrderId(order.id);
    if (existingRefund) {
      throw new BadRequestException('Đơn hàng này đã có một yêu cầu hoàn tiền đang được xử lý hoặc đã hoàn tất');
    }

    const refund = await this.paymentRepo.createRefundRequest({
      orderId: order.id,
      userId,
      amount: order.totalAmount,
      reason: dto.reason.trim(),
      bankName: dto.bankName?.trim(),
      bankAccountNo: dto.bankAccountNo?.trim(),
      bankAccountName: dto.bankAccountName?.trim(),
    });

    return {
      message: `Đã gửi yêu cầu hoàn tiền cho đơn hàng ${order.orderNumber} thành công. Quản trị viên sẽ xem xét và xử lý.`,
      refund,
    };
  }

  /**
   * Khách hàng xem danh sách yêu cầu hoàn tiền của mình
   */
  async getMyRefundRequests(userId: string) {
    return this.paymentRepo.findUserRefundRequests(userId);
  }

  /**
   * Quản trị viên xem toàn bộ yêu cầu hoàn tiền
   */
  async getAllRefundRequests(
    status?: RefundStatus,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;
    const { total, refunds } = await this.paymentRepo.findAllRefundRequests(skip, limit, status);

    return {
      items: refunds,
      meta: calculatePagination(total, page, limit),
    };
  }

  /**
   * Quản trị viên duyệt, hoàn thành hoặc từ chối yêu cầu hoàn tiền
   */
  async processRefund(refundId: string, adminUserId: string, dto: ProcessRefundDto) {
    const refund = await this.paymentRepo.findRefundById(refundId);
    if (!refund) {
      throw new NotFoundException(`Không tìm thấy yêu cầu hoàn tiền ID "${refundId}"`);
    }

    if (refund.status === RefundStatus.COMPLETED || refund.status === RefundStatus.REJECTED) {
      throw new BadRequestException(`Yêu cầu hoàn tiền này đã kết thúc với trạng thái ${refund.status}`);
    }

    const updated = await this.paymentRepo.processRefundTransaction({
      refundId: refund.id,
      orderId: refund.orderId,
      orderUserId: refund.userId,
      orderNumber: refund.order.orderNumber,
      adminUserId,
      status: dto.status,
      adminNote: dto.adminNote?.trim(),
      amount: refund.amount,
    });

    return {
      message:
        dto.status === RefundStatus.COMPLETED
          ? `Đã hoàn tất hoàn tiền ${refund.amount.toLocaleString('vi-VN')}đ cho đơn hàng ${refund.order.orderNumber}`
          : `Đã cập nhật yêu cầu hoàn tiền sang trạng thái ${dto.status}`,
      refund: updated,
    };
  }
}
