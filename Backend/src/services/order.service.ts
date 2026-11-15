import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { OrderRepository } from '../repositories/order.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { PromotionService } from './promotion.service.js';
import {
  CreateOrderDto,
  PreviewOrderDto,
  CancelOrderDto,
  UpdateOrderStatusDto,
  QueryOrderDto,
} from '../dto/order.dto.js';
import { calculatePagination } from '../utils/pagination.util.js';
import { OrderStatus, PaymentStatus } from '@prisma/client';

const FREESHIP_THRESHOLD = 299000;
const STANDARD_SHIPPING_FEE = 30000;

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang chuẩn bị / Rang xay đóng gói',
  SHIPPING: 'Đang giao hàng',
  COMPLETED: 'Giao hàng thành công',
  CANCELLED: 'Đã hủy',
};

@Injectable()
export class OrderService {
  constructor(
    @Inject(OrderRepository) private readonly orderRepo: OrderRepository,
    @Inject(UserRepository) private readonly userRepo: UserRepository,
    @Inject(PromotionService) private readonly promotionService: PromotionService,
  ) {}

  /**
   * Helper: Sinh mã đơn hàng tự động (VD: ORD-20261110-4829)
   */
  private generateOrderNumber(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${y}${m}${d}-${randomDigits}`;
  }

  /**
   * Helper: Tính phí vận chuyển (Freeship >= 299.000đ, ngược lại 30.000đ)
   */
  private calculateShippingFee(subtotal: number): number {
    if (subtotal <= 0) return 0;
    return subtotal >= FREESHIP_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }

  /**
   * Danh sách mã giảm giá đang hoạt động cho khách hàng tham khảo
   */
  async getAvailableVouchers() {
    return this.promotionService.getActiveVouchers();
  }

  /**
   * Tính toán nháp (Preview) giá tiền sản phẩm, phí ship, giảm giá và tổng thanh toán trước khi đặt hàng
   */
  async previewOrder(userId: string, dto: PreviewOrderDto) {
    const cart = await this.orderRepo.findCartByUserId(userId);
    if (!cart || !cart.items || cart.items.length === 0) {
      throw new BadRequestException('Giỏ hàng của bạn đang trống');
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.quantity * item.product.Price,
      0,
    );
    const shippingFee = this.calculateShippingFee(subtotal);

    let appliedCode: string | null = null;
    let voucherDescription: string | null = null;
    let discountAmount = 0;

    if (dto.voucherCode && dto.voucherCode.trim()) {
      const itemsContext = cart.items.map((item) => ({
        productId: item.productId,
        categoryId: item.product.categoryId,
        quantity: item.quantity,
        price: item.product.Price,
      }));

      const promoRes = await this.promotionService.validateVoucherForContext({
        code: dto.voucherCode,
        userId,
        items: itemsContext,
        subtotal,
        shippingFee,
      });

      appliedCode = promoRes.voucher.code;
      voucherDescription = promoRes.voucher.description || null;
      discountAmount = promoRes.discountAmount;
    }

    const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

    return {
      subtotal,
      shippingFee,
      freeshipThreshold: FREESHIP_THRESHOLD,
      isFreeShipping: shippingFee === 0,
      voucherCode: appliedCode,
      voucherDescription,
      discountAmount,
      totalAmount,
      totalItems: cart.items.reduce((count, i) => count + i.quantity, 0),
    };
  }

  /**
   * 1 -> 11. Tạo đơn hàng từ giỏ hàng (Checkout)
   */
  async checkout(userId: string, dto: CreateOrderDto) {
    const cart = await this.orderRepo.findCartByUserId(userId);
    if (!cart || !cart.items || cart.items.length === 0) {
      throw new BadRequestException('Giỏ hàng đang trống, không thể tạo đơn hàng');
    }

    // 3 & 4. Kiểm tra thông tin người nhận & địa chỉ giao hàng
    let recipientName = dto.recipientName?.trim() || '';
    let recipientPhone = dto.recipientPhone?.trim() || '';
    let shippingAddress = dto.shippingAddress?.trim() || '';

    if (dto.addressId) {
      const savedAddress = await this.userRepo.findAddressById(dto.addressId, userId);
      if (!savedAddress) {
        throw new NotFoundException('Địa chỉ giao hàng đã chọn không tồn tại trong sổ địa chỉ của bạn');
      }
      recipientName = recipientName || savedAddress.recipientName;
      recipientPhone = recipientPhone || savedAddress.phone;
      shippingAddress = shippingAddress || savedAddress.fullAddress;
    }

    if (!recipientName || !recipientPhone || !shippingAddress) {
      throw new BadRequestException(
        'Vui lòng cung cấp đầy đủ Họ tên người nhận, Số điện thoại và Địa chỉ giao hàng (hoặc chọn từ danh bạ địa chỉ)',
      );
    }

    // Kiểm tra định dạng số điện thoại cơ bản
    const cleanPhone = recipientPhone.replace(/[\s.-]/g, '');
    if (!/^(0|\+84)[0-9]{8,10}$/.test(cleanPhone)) {
      throw new BadRequestException('Số điện thoại người nhận không đúng định dạng hợp lệ');
    }

    // 5. Kiểm tra tồn kho & tình trạng kinh doanh của từng sản phẩm
    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new BadRequestException(
          `Sản phẩm "${item.product.ProductName}" hiện đã tạm ngừng kinh doanh, vui lòng xóa khỏi giỏ hàng`,
        );
      }
      if (item.product.Quantity < item.quantity) {
        throw new BadRequestException(
          `Sản phẩm "${item.product.ProductName}" không đủ số lượng tồn kho (chỉ còn ${item.product.Quantity} ${item.product.Unit})`,
        );
      }
    }

    // 6. Tính tiền sản phẩm (subtotal)
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.quantity * item.product.Price,
      0,
    );

    // 7. Tính phí vận chuyển
    const shippingFee = this.calculateShippingFee(subtotal);

    // 8. Áp dụng mã giảm giá (nếu có) qua PromotionService
    let voucherId: string | undefined;
    let appliedCode: string | undefined;
    let discountAmount = 0;

    if (dto.voucherCode && dto.voucherCode.trim()) {
      const itemsContext = cart.items.map((item) => ({
        productId: item.productId,
        categoryId: item.product.categoryId,
        quantity: item.quantity,
        price: item.product.Price,
      }));

      const promoRes = await this.promotionService.validateVoucherForContext({
        code: dto.voucherCode,
        userId,
        items: itemsContext,
        subtotal,
        shippingFee,
      });

      voucherId = promoRes.voucher.id;
      appliedCode = promoRes.voucher.code;
      discountAmount = promoRes.discountAmount;
    }

    // 9. Tính tổng tiền thanh toán cuối cùng
    const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

    // 2. Sinh mã đơn hàng tự động
    const orderNumber = this.generateOrderNumber();

    // 10. Chuẩn bị thông tin Snapshot sản phẩm tại thời điểm đặt hàng
    const orderItemsSnapshot = cart.items.map((item) => ({
      productId: item.productId,
      productName: item.product.ProductName,
      productImage: item.product.PathImage || null,
      unit: item.product.Unit || 'gói',
      quantity: item.quantity,
      price: item.product.Price,
    }));

    // Tạo đơn hàng trong Transaction (bao gồm trừ kho + ghi lịch sử trạng thái + lưu VoucherUsage + xóa giỏ)
    const createdOrder = await this.orderRepo.createOrderTransaction({
      orderNumber,
      userId,
      recipientName,
      recipientPhone: cleanPhone,
      shippingAddress,
      note: dto.note?.trim(),
      paymentMethod: dto.paymentMethod || 'COD',
      subtotal,
      shippingFee,
      discountAmount,
      voucherCode: appliedCode,
      voucherId,
      totalAmount,
      items: orderItemsSnapshot,
      cartId: cart.id,
    });

    return {
      message: `Đặt hàng thành công! Mã đơn hàng của bạn là ${createdOrder.orderNumber}`,
      order: createdOrder,
    };
  }

  /**
   * 12. Lấy danh sách đơn hàng của khách hàng (có phân trang, lọc, tìm kiếm)
   */
  async getMyOrders(userId: string, query: QueryOrderDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const { total, orders } = await this.orderRepo.findUserOrders(
      userId,
      skip,
      limit,
      query.status,
      query.search,
    );

    return {
      items: orders,
      meta: calculatePagination(total, page, limit),
    };
  }

  /**
   * 13. Xem chi tiết đơn hàng (theo UUID hoặc Mã đơn hàng ORD-...)
   */
  async getOrderDetail(idOrOrderNumber: string, userId?: string) {
    const order = await this.orderRepo.findOrderByIdOrNumber(idOrOrderNumber);

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${idOrOrderNumber}"`);
    }

    if (userId && order.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền xem đơn hàng của người dùng khác');
    }

    return order;
  }

  /**
   * 14. Theo dõi trạng thái & lịch sử thay đổi của đơn hàng
   */
  async trackOrder(idOrOrderNumber: string, userId?: string) {
    const order = await this.getOrderDetail(idOrOrderNumber, userId);

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      currentStatus: order.status,
      currentStatusLabel: ORDER_STATUS_LABELS[order.status],
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      timeline: order.statusHistory.map((h) => ({
        status: h.status,
        statusLabel: ORDER_STATUS_LABELS[h.status],
        note: h.note,
        timestamp: h.createdAt,
        changedBy: h.changedBy ? { fullName: h.changedBy.fullName, role: h.changedBy.role } : null,
      })),
    };
  }

  /**
   * 15 & 16. Khách hàng hủy đơn hàng theo điều kiện (Chỉ hủy khi ở PENDING hoặc CONFIRMED) + Hoàn trả tồn kho
   */
  async cancelMyOrder(userId: string, idOrOrderNumber: string, dto: CancelOrderDto) {
    const order = await this.getOrderDetail(idOrOrderNumber, userId);

    const cancellableStatuses: OrderStatus[] = [OrderStatus.PENDING, OrderStatus.CONFIRMED];
    if (!cancellableStatuses.includes(order.status)) {
      throw new BadRequestException(
        `Không thể hủy đơn hàng đang ở trạng thái "${ORDER_STATUS_LABELS[order.status]}". Bạn chỉ có thể hủy khi đơn đang Chờ xác nhận hoặc Đã xác nhận.`,
      );
    }

    const reason = dto.cancelReason?.trim() || 'Khách hàng yêu cầu hủy đơn';

    const cancelledOrder = await this.orderRepo.cancelOrderTransaction(
      order.id,
      userId,
      order.orderNumber,
      reason,
      order.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    );

    return {
      message: `Đã hủy đơn hàng ${order.orderNumber} thành công và hoàn trả tồn kho.`,
      order: cancelledOrder,
    };
  }

  /**
   * Quản trị (Admin / Staff): Xem danh sách tất cả đơn hàng
   */
  async findAllOrders(query: QueryOrderDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const { total, orders } = await this.orderRepo.findAllOrders(
      skip,
      limit,
      query.status,
      query.search,
    );

    return {
      items: orders,
      meta: calculatePagination(total, page, limit),
    };
  }

  /**
   * 16. Quản trị (Admin / Staff): Cập nhật trạng thái đơn hàng theo quy trình + Hoàn kho nếu hủy
   */
  async updateOrderStatus(
    idOrOrderNumber: string,
    adminUserId: string,
    dto: UpdateOrderStatusDto,
  ) {
    const order = await this.orderRepo.findOrderByIdOrNumber(idOrOrderNumber);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${idOrOrderNumber}"`);
    }

    if (order.status === OrderStatus.CANCELLED && dto.status && dto.status !== OrderStatus.CANCELLED) {
      throw new BadRequestException('Đơn hàng đã bị hủy, không thể khôi phục sang trạng thái khác');
    }

    if (order.status === OrderStatus.COMPLETED && dto.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Đơn hàng đã giao thành công, không thể chuyển sang trạng thái hủy');
    }

    const isCancelling =
      dto.status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED;

    let paymentStatus = dto.paymentStatus;
    if (dto.status === OrderStatus.COMPLETED && !paymentStatus && order.paymentStatus === PaymentStatus.UNPAID) {
      paymentStatus = PaymentStatus.PAID;
    }

    const updatedOrder = await this.orderRepo.updateOrderStatusTransaction({
      orderId: order.id,
      orderNumber: order.orderNumber,
      adminUserId,
      status: dto.status,
      paymentStatus,
      note: dto.note,
      restoreInventory: isCancelling,
      items: order.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    });

    return {
      message: isCancelling
        ? `Đã hủy đơn hàng ${order.orderNumber} và tự động hoàn trả tồn kho.`
        : `Cập nhật trạng thái đơn hàng ${order.orderNumber} thành công.`,
      order: updatedOrder,
    };
  }
}
