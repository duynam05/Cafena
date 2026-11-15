import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { PromotionRepository } from '../repositories/promotion.repository.js';
import { CartRepository } from '../repositories/cart.repository.js';
import { OrderRepository } from '../repositories/order.repository.js';
import { PrismaService } from '../repositories/prisma.service.js';
import { calculatePagination } from '../utils/pagination.util.js';
import {
  CreatePromotionDto,
  UpdatePromotionDto,
  ApplyPromotionToOrderDto,
  QueryPromotionDto,
} from '../dto/promotion.dto.js';
import {
  DiscountType,
  OrderStatus,
  PaymentStatus,
  Prisma,
  VoucherTargetType,
} from '@prisma/client';

const FREESHIP_THRESHOLD = 299000;
const STANDARD_SHIPPING_FEE = 30000;

export interface CartOrOrderItemContext {
  productId: string;
  categoryId?: string | null;
  quantity: number;
  price: number;
}

@Injectable()
export class PromotionService {
  constructor(
    @Inject(PromotionRepository) private readonly promoRepo: PromotionRepository,
    @Inject(CartRepository) private readonly cartRepo: CartRepository,
    @Inject(OrderRepository) private readonly orderRepo: OrderRepository,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  /**
   * 1. Lấy danh sách mã giảm giá đang hoạt động (Public / Khách hàng)
   */
  async getActiveVouchers(userId?: string) {
    const activeVouchers = await this.promoRepo.findAllActive();

    // Lọc bỏ các mã đã hết lượt dùng toàn hệ thống
    const available = activeVouchers.filter(
      (v) => v.usageLimit === null || v.usedCount < v.usageLimit,
    );

    if (!userId) {
      return available;
    }

    // Kiểm tra thêm quyền sử dụng của từng user
    const userOrderCount = await this.promoRepo.countUserNonCancelledOrders(userId);
    const enriched = await Promise.all(
      available.map(async (v) => {
        const userUsed = await this.promoRepo.countUserUsages(v.id, userId);
        let isEligibleForUser = userUsed < v.maxUsagePerUser;

        if (v.targetType === VoucherTargetType.NEW_CUSTOMER && userOrderCount > 0) {
          isEligibleForUser = false;
        }
        if (v.targetType === VoucherTargetType.SPECIFIC_USERS && !v.targetUserIds.includes(userId)) {
          isEligibleForUser = false;
        }

        return {
          ...v,
          userUsedCount: userUsed,
          remainingUsesForUser: Math.max(0, v.maxUsagePerUser - userUsed),
          isEligibleForUser,
        };
      }),
    );

    return enriched;
  }

  /**
   * 2, 3, 4, 5, 6, 7. Hàm lõi: Kiểm tra toàn diện điều kiện mã giảm giá & Tính số tiền giảm
   */
  async validateVoucherForContext(params: {
    code: string;
    userId: string;
    items: CartOrOrderItemContext[];
    subtotal: number;
    shippingFee: number;
  }) {
    const code = params.code.toUpperCase().trim();
    const voucher = await this.promoRepo.findByCode(code);

    // 2. Kiểm tra tồn tại & kích hoạt
    if (!voucher) {
      throw new BadRequestException(`Mã giảm giá "${code}" không tồn tại`);
    }
    if (!voucher.isActive) {
      throw new BadRequestException(`Mã giảm giá "${code}" hiện đã ngừng áp dụng`);
    }

    // 3. Kiểm tra thời gian áp dụng
    const now = new Date();
    if (voucher.startDate > now) {
      throw new BadRequestException(
        `Mã giảm giá "${code}" chưa đến thời gian áp dụng (bắt đầu từ ${voucher.startDate.toLocaleDateString('vi-VN')})`,
      );
    }
    if (voucher.endDate && voucher.endDate < now) {
      throw new BadRequestException(`Mã giảm giá "${code}" đã hết hạn sử dụng`);
    }

    // 4. Kiểm tra giá trị đơn hàng tối thiểu
    if (params.subtotal < voucher.minOrderAmount) {
      throw new BadRequestException(
        `Mã giảm giá "${code}" yêu cầu đơn hàng tối thiểu ${voucher.minOrderAmount.toLocaleString('vi-VN')}đ`,
      );
    }

    // 5. Kiểm tra giới hạn lượt sử dụng (Toàn hệ thống & Từng khách hàng)
    if (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit) {
      throw new BadRequestException(`Mã giảm giá "${code}" đã hết tổng lượt sử dụng`);
    }

    const userUsedCount = await this.promoRepo.countUserUsages(voucher.id, params.userId);
    if (userUsedCount >= voucher.maxUsagePerUser) {
      throw new BadRequestException(
        `Bạn đã sử dụng hết số lượt tối đa (${voucher.maxUsagePerUser} lần) cho mã "${code}"`,
      );
    }

    // 6. Kiểm tra đối tượng được áp dụng (Target Audience & Scope)
    let applicableSubtotal = params.subtotal;

    if (voucher.targetType === VoucherTargetType.NEW_CUSTOMER) {
      const existingOrderCount = await this.promoRepo.countUserNonCancelledOrders(params.userId);
      if (existingOrderCount > 0) {
        throw new BadRequestException(
          `Mã giảm giá "${code}" chỉ áp dụng dành riêng cho khách hàng mới đặt đơn đầu tiên`,
        );
      }
    } else if (voucher.targetType === VoucherTargetType.SPECIFIC_USERS) {
      if (!voucher.targetUserIds.includes(params.userId)) {
        throw new BadRequestException(
          `Tài khoản của bạn không nằm trong danh sách được áp dụng mã "${code}"`,
        );
      }
    } else if (voucher.targetType === VoucherTargetType.SPECIFIC_CATEGORIES) {
      const matchingItems = params.items.filter(
        (item) => item.categoryId && voucher.targetCategoryIds.includes(item.categoryId),
      );
      if (matchingItems.length === 0) {
        throw new BadRequestException(
          `Mã giảm giá "${code}" không áp dụng cho nhóm danh mục sản phẩm bạn đang chọn`,
        );
      }
      applicableSubtotal = matchingItems.reduce((sum, i) => sum + i.quantity * i.price, 0);
    } else if (voucher.targetType === VoucherTargetType.SPECIFIC_PRODUCTS) {
      const matchingItems = params.items.filter((item) =>
        voucher.targetProductIds.includes(item.productId),
      );
      if (matchingItems.length === 0) {
        throw new BadRequestException(
          `Mã giảm giá "${code}" không áp dụng cho các sản phẩm có trong giỏ hàng`,
        );
      }
      applicableSubtotal = matchingItems.reduce((sum, i) => sum + i.quantity * i.price, 0);
    }

    // 7. Tính số tiền giảm
    let discountAmount = 0;

    if (voucher.discountType === DiscountType.PERCENTAGE) {
      const rawDiscount = Math.round((applicableSubtotal * voucher.discountValue) / 100);
      discountAmount = voucher.maxDiscountAmount
        ? Math.min(rawDiscount, voucher.maxDiscountAmount)
        : rawDiscount;
    } else if (voucher.discountType === DiscountType.FIXED_AMOUNT) {
      discountAmount = Math.min(voucher.discountValue, applicableSubtotal);
    } else if (voucher.discountType === DiscountType.FREE_SHIPPING) {
      discountAmount = Math.min(params.shippingFee, voucher.discountValue);
    }

    const finalTotalAmount = Math.max(0, params.subtotal + params.shippingFee - discountAmount);

    return {
      isValid: true,
      voucher,
      applicableSubtotal,
      discountAmount,
      finalTotalAmount,
    };
  }

  /**
   * Kiểm tra mã giảm giá với Giỏ hàng hiện tại của khách hàng
   */
  async validateWithCart(userId: string, code: string) {
    const cart = await this.cartRepo.findCartByUserId(userId);
    if (!cart || !cart.items || cart.items.length === 0) {
      throw new BadRequestException('Giỏ hàng của bạn đang trống, không thể kiểm tra mã giảm giá');
    }

    const itemsContext: CartOrOrderItemContext[] = cart.items.map((item) => ({
      productId: item.productId,
      categoryId: item.product.category?.id || null,
      quantity: item.quantity,
      price: item.product.Price,
    }));

    const subtotal = itemsContext.reduce((sum, i) => sum + i.quantity * i.price, 0);
    const shippingFee = subtotal >= FREESHIP_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

    const validation = await this.validateVoucherForContext({
      code,
      userId,
      items: itemsContext,
      subtotal,
      shippingFee,
    });

    return {
      isValid: true,
      code: validation.voucher.code,
      description: validation.voucher.description,
      discountType: validation.voucher.discountType,
      targetType: validation.voucher.targetType,
      subtotal,
      shippingFee,
      applicableSubtotal: validation.applicableSubtotal,
      discountAmount: validation.discountAmount,
      finalTotalAmount: validation.finalTotalAmount,
      message: `Mã giảm giá "${validation.voucher.code}" hợp lệ! Bạn được giảm ${validation.discountAmount.toLocaleString('vi-VN')}đ.`,
    };
  }

  /**
   * 8 & 9. Áp dụng mã giảm giá trực tiếp vào một đơn hàng đang chờ (PENDING & UNPAID) & Lưu lịch sử dùng mã
   */
  async applyToOrder(userId: string, dto: ApplyPromotionToOrderDto) {
    const order = await this.orderRepo.findOrderByIdOrNumber(dto.orderIdOrNumber);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng "${dto.orderIdOrNumber}"`);
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền áp dụng mã cho đơn hàng của người khác');
    }

    if (order.status !== OrderStatus.PENDING || order.paymentStatus !== PaymentStatus.UNPAID) {
      throw new BadRequestException(
        'Chỉ có thể áp dụng mã giảm giá cho đơn hàng đang Chờ xác nhận (PENDING) và Chưa thanh toán (UNPAID)',
      );
    }

    if (order.voucherCode) {
      throw new BadRequestException(
        `Đơn hàng này đã áp dụng mã giảm giá "${order.voucherCode}" trước đó rồi`,
      );
    }

    // Lấy thông tin categoryId cho các sản phẩm trong đơn
    const productIds = order.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { ProductID: { in: productIds } },
      select: { ProductID: true, categoryId: true },
    });

    const itemsContext: CartOrOrderItemContext[] = order.items.map((item) => {
      const prod = products.find((p) => p.ProductID === item.productId);
      return {
        productId: item.productId,
        categoryId: prod?.categoryId || null,
        quantity: item.quantity,
        price: item.price,
      };
    });

    const subtotal = order.subtotal > 0 ? order.subtotal : itemsContext.reduce((s, i) => s + i.quantity * i.price, 0);
    const shippingFee = order.shippingFee;

    const validation = await this.validateVoucherForContext({
      code: dto.code,
      userId,
      items: itemsContext,
      subtotal,
      shippingFee,
    });

    const result = await this.promoRepo.applyVoucherToOrderTransaction({
      orderId: order.id,
      userId,
      voucherId: validation.voucher.id,
      voucherCode: validation.voucher.code,
      discountAmount: validation.discountAmount,
      newTotalAmount: validation.finalTotalAmount,
    });

    return {
      message: `Đã áp dụng mã "${validation.voucher.code}" vào đơn hàng ${order.orderNumber} thành công! Giảm ${validation.discountAmount.toLocaleString('vi-VN')}đ.`,
      order: result.order,
      usage: result.usage,
    };
  }

  /**
   * 9. Lịch sử sử dụng mã của khách hàng hiện tại
   */
  async getMyUsageHistory(userId: string) {
    return this.promoRepo.findMyUsages(userId);
  }

  // ==========================================
  // QUẢN TRỊ KHUYẾN MÃI (ADMIN & STAFF)
  // ==========================================

  async findAllAdmin(query: QueryPromotionDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.VoucherWhereInput = {};
    if (query.search && query.search.trim()) {
      const term = query.search.trim();
      where.OR = [
        { code: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }
    if (query.discountType) where.discountType = query.discountType;
    if (query.targetType) where.targetType = query.targetType;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const { total, items } = await this.promoRepo.findMany({ where, skip, take: limit });

    return {
      items,
      meta: calculatePagination(total, page, limit),
    };
  }

  async create(dto: CreatePromotionDto) {
    const code = dto.code.toUpperCase().trim();
    const existing = await this.promoRepo.findByCode(code);
    if (existing) {
      throw new ConflictException(`Mã giảm giá "${code}" đã tồn tại`);
    }

    if (dto.discountType === DiscountType.PERCENTAGE && dto.discountValue > 100) {
      throw new BadRequestException('Giá trị giảm theo phần trăm không được vượt quá 100%');
    }

    if (dto.startDate && dto.endDate && new Date(dto.startDate) >= new Date(dto.endDate)) {
      throw new BadRequestException('Ngày kết thúc phải lớn hơn ngày bắt đầu');
    }

    return this.promoRepo.create({
      code,
      description: dto.description?.trim(),
      discountType: dto.discountType,
      discountValue: dto.discountValue,
      maxDiscountAmount: dto.maxDiscountAmount,
      minOrderAmount: dto.minOrderAmount ?? 0,
      usageLimit: dto.usageLimit,
      maxUsagePerUser: dto.maxUsagePerUser ?? 1,
      targetType: dto.targetType ?? VoucherTargetType.ALL,
      targetUserIds: dto.targetUserIds ?? [],
      targetCategoryIds: dto.targetCategoryIds ?? [],
      targetProductIds: dto.targetProductIds ?? [],
      startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      isActive: dto.isActive ?? true,
    });
  }

  async update(id: string, dto: UpdatePromotionDto) {
    const existing = await this.promoRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá ID "${id}"`);
    }

    if (dto.code) {
      const code = dto.code.toUpperCase().trim();
      const dup = await this.promoRepo.findByCode(code);
      if (dup && dup.id !== id) {
        throw new ConflictException(`Mã giảm giá "${code}" đã được dùng bởi khuyến mãi khác`);
      }
    }

    return this.promoRepo.update(id, {
      ...(dto.code && { code: dto.code.toUpperCase().trim() }),
      ...(dto.description !== undefined && { description: dto.description?.trim() }),
      ...(dto.discountType && { discountType: dto.discountType }),
      ...(dto.discountValue !== undefined && { discountValue: dto.discountValue }),
      ...(dto.maxDiscountAmount !== undefined && { maxDiscountAmount: dto.maxDiscountAmount }),
      ...(dto.minOrderAmount !== undefined && { minOrderAmount: dto.minOrderAmount }),
      ...(dto.usageLimit !== undefined && { usageLimit: dto.usageLimit }),
      ...(dto.maxUsagePerUser !== undefined && { maxUsagePerUser: dto.maxUsagePerUser }),
      ...(dto.targetType && { targetType: dto.targetType }),
      ...(dto.targetUserIds && { targetUserIds: dto.targetUserIds }),
      ...(dto.targetCategoryIds && { targetCategoryIds: dto.targetCategoryIds }),
      ...(dto.targetProductIds && { targetProductIds: dto.targetProductIds }),
      ...(dto.startDate && { startDate: new Date(dto.startDate) }),
      ...(dto.endDate !== undefined && { endDate: dto.endDate ? new Date(dto.endDate) : null }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    });
  }

  async toggleStatus(id: string, isActive?: boolean) {
    const existing = await this.promoRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá ID "${id}"`);
    }
    const newStatus = isActive !== undefined ? isActive : !existing.isActive;
    const updated = await this.promoRepo.update(id, { isActive: newStatus });

    return {
      message: `Đã ${newStatus ? 'kích hoạt' : 'vô hiệu hóa'} mã giảm giá "${updated.code}"`,
      voucher: updated,
    };
  }

  async remove(id: string) {
    const existing = await this.promoRepo.findById(id);
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá ID "${id}"`);
    }

    if (existing._count.usages > 0) {
      throw new BadRequestException(
        `Không thể xóa mã "${existing.code}" vì đã có ${existing._count.usages} lượt khách hàng sử dụng. Vui lòng chuyển sang trạng thái tạm ngưng (isActive = false).`,
      );
    }

    await this.promoRepo.delete(id);
    return {
      message: `Đã xóa mã giảm giá "${existing.code}" thành công`,
    };
  }

  async getVoucherUsageHistory(voucherId: string, page: number = 1, limit: number = 10) {
    const existing = await this.promoRepo.findById(voucherId);
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy mã giảm giá ID "${voucherId}"`);
    }

    const skip = (page - 1) * limit;
    const { total, items } = await this.promoRepo.findUsagesByVoucher(voucherId, skip, limit);

    return {
      voucher: {
        id: existing.id,
        code: existing.code,
        usedCount: existing.usedCount,
        usageLimit: existing.usageLimit,
      },
      usages: {
        items,
        meta: calculatePagination(total, page, limit),
      },
    };
  }
}
