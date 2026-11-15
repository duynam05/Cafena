import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import {
  InventoryChangeType,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from '@prisma/client';

@Injectable()
export class OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCartByUserId(userId: string) {
    return this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
          orderBy: { id: 'asc' },
        },
      },
    });
  }

  async createCart(userId: string) {
    return this.prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });
  }

  async findCartItem(id: string) {
    return this.prisma.cartItem.findUnique({
      where: { id },
      include: { product: true },
    });
  }

  async updateCartItem(id: string, quantity: number) {
    return this.prisma.cartItem.update({
      where: { id },
      data: { quantity },
    });
  }

  async createCartItem(cartId: string, productId: string, quantity: number) {
    return this.prisma.cartItem.create({
      data: {
        cartId,
        productId,
        quantity,
      },
    });
  }

  async removeCartItem(userId: string, cartItemId: string) {
    return this.prisma.cartItem.deleteMany({
      where: {
        id: cartItemId,
        cart: { userId },
      },
    });
  }

  async findVoucherByCode(code: string) {
    return this.prisma.voucher.findUnique({
      where: { code: code.toUpperCase().trim() },
    });
  }

  async findAllActiveVouchers() {
    const now = new Date();
    return this.prisma.voucher.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
      orderBy: { discountValue: 'desc' },
    });
  }

  async createOrderTransaction(params: {
    orderNumber: string;
    userId: string;
    recipientName: string;
    recipientPhone: string;
    shippingAddress: string;
    note?: string;
    paymentMethod: string;
    subtotal: number;
    shippingFee: number;
    discountAmount: number;
    voucherCode?: string;
    voucherId?: string;
    totalAmount: number;
    items: {
      productId: string;
      productName: string;
      productImage: string | null;
      unit: string;
      quantity: number;
      price: number;
    }[];
    cartId: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Tạo đơn hàng với thông tin chi tiết & snapshot sản phẩm
      const newOrder = await tx.order.create({
        data: {
          orderNumber: params.orderNumber,
          userId: params.userId,
          recipientName: params.recipientName,
          recipientPhone: params.recipientPhone,
          shippingAddress: params.shippingAddress,
          note: params.note,
          paymentMethod: params.paymentMethod || 'COD',
          subtotal: params.subtotal,
          shippingFee: params.shippingFee,
          discountAmount: params.discountAmount,
          voucherCode: params.voucherCode || null,
          totalAmount: params.totalAmount,
          items: {
            create: params.items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              productImage: item.productImage,
              unit: item.unit,
              quantity: item.quantity,
              price: item.price,
            })),
          },
          statusHistory: {
            create: {
              status: OrderStatus.PENDING,
              note: 'Đơn hàng mới được tạo từ giỏ hàng',
              changedById: params.userId,
            },
          },
        },
        include: {
          items: {
            include: { product: true },
          },
          statusHistory: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      // 2. Trừ tồn kho ngay khi đặt đơn (chống overselling) và ghi nhận lịch sử kho
      for (const item of params.items) {
        const updatedProduct = await tx.product.update({
          where: { ProductID: item.productId },
          data: {
            Quantity: { decrement: item.quantity },
          },
        });

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            type: InventoryChangeType.ORDER_DEDUCT,
            quantity: -item.quantity,
            balanceAfter: updatedProduct.Quantity,
            reason: `Xuất kho giữ hàng cho đơn ${params.orderNumber}`,
            createdById: params.userId,
          },
        });
      }

      // 3. Tăng lượt sử dụng của Voucher và lưu lịch sử sử dụng mã nếu có áp dụng
      if (params.voucherId) {
        await tx.voucher.update({
          where: { id: params.voucherId },
          data: { usedCount: { increment: 1 } },
        });

        await tx.voucherUsage.create({
          data: {
            voucherId: params.voucherId,
            userId: params.userId,
            orderId: newOrder.id,
            discountAmount: params.discountAmount,
          },
        });
      }

      // 4. Dọn sạch giỏ hàng
      await tx.cartItem.deleteMany({
        where: { cartId: params.cartId },
      });

      return newOrder;
    });
  }

  async findOrdersByUserId(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findUserOrders(
    userId: string,
    skip: number,
    take: number,
    status?: OrderStatus,
    search?: string,
  ) {
    const where: Prisma.OrderWhereInput = { userId };
    if (status) {
      where.status = status;
    }
    if (search && search.trim()) {
      const term = search.trim();
      where.OR = [
        { orderNumber: { contains: term, mode: 'insensitive' } },
        { recipientName: { contains: term, mode: 'insensitive' } },
        { recipientPhone: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip,
        take,
        include: {
          items: {
            include: { product: { select: { ProductID: true, slug: true, PathImage: true } } },
          },
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return { total, orders };
  }

  async findAllOrders(
    skip: number,
    take: number,
    status?: OrderStatus,
    search?: string,
  ) {
    const where: Prisma.OrderWhereInput = {};
    if (status) {
      where.status = status;
    }
    if (search && search.trim()) {
      const term = search.trim();
      where.OR = [
        { orderNumber: { contains: term, mode: 'insensitive' } },
        { recipientName: { contains: term, mode: 'insensitive' } },
        { recipientPhone: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip,
        take,
        include: {
          user: {
            select: { id: true, fullName: true, email: true, phone: true },
          },
          items: true,
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return { total, orders };
  }

  async findOrderById(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: {
          include: { product: { select: { ProductID: true, slug: true, PathImage: true } } },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          include: {
            changedBy: { select: { id: true, fullName: true, role: true } },
          },
        },
      },
    });
  }

  async findOrderByIdOrNumber(idOrOrderNumber: string) {
    return this.prisma.order.findFirst({
      where: {
        OR: [{ id: idOrOrderNumber }, { orderNumber: idOrOrderNumber }],
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: {
          include: { product: { select: { ProductID: true, slug: true, PathImage: true } } },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          include: {
            changedBy: { select: { id: true, fullName: true, role: true } },
          },
        },
      },
    });
  }

  async cancelOrderTransaction(
    orderId: string,
    userId: string,
    orderNumber: string,
    reason: string,
    items: { productId: string; quantity: number }[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái hủy
      const cancelledOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
          cancelReason: reason,
          cancelledAt: new Date(),
          statusHistory: {
            create: {
              status: OrderStatus.CANCELLED,
              note: reason,
              changedById: userId,
            },
          },
        },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      });

      // 2. Hoàn lại số lượng tồn kho và ghi log kho
      for (const item of items) {
        const updatedProduct = await tx.product.update({
          where: { ProductID: item.productId },
          data: {
            Quantity: { increment: item.quantity },
          },
        });

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            type: InventoryChangeType.ORDER_RESTORE,
            quantity: item.quantity,
            balanceAfter: updatedProduct.Quantity,
            reason: `Hoàn trả tồn kho do hủy đơn hàng ${orderNumber}`,
            createdById: userId,
          },
        });
      }

      return cancelledOrder;
    });
  }

  async updateOrderStatusTransaction(params: {
    orderId: string;
    orderNumber: string;
    adminUserId: string;
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    note?: string;
    restoreInventory: boolean;
    items: { productId: string; quantity: number }[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updateData: Prisma.OrderUpdateInput = {
        ...(params.status && { status: params.status }),
        ...(params.paymentStatus && { paymentStatus: params.paymentStatus }),
      };

      if (params.status === OrderStatus.CANCELLED) {
        updateData.cancelledAt = new Date();
        updateData.cancelReason = params.note || 'Đơn hàng bị hủy bởi quản trị viên';
      }

      if (params.status) {
        updateData.statusHistory = {
          create: {
            status: params.status,
            note: params.note || `Cập nhật trạng thái sang ${params.status}`,
            changedById: params.adminUserId,
          },
        };
      }

      const updatedOrder = await tx.order.update({
        where: { id: params.orderId },
        data: updateData,
        include: {
          items: true,
          statusHistory: {
            orderBy: { createdAt: 'asc' },
            include: {
              changedBy: { select: { id: true, fullName: true, role: true } },
            },
          },
        },
      });

      // Nếu chuyển sang trạng thái HỦY -> Hoàn lại tồn kho
      if (params.restoreInventory) {
        for (const item of params.items) {
          const updatedProduct = await tx.product.update({
            where: { ProductID: item.productId },
            data: {
              Quantity: { increment: item.quantity },
            },
          });

          await tx.inventoryLog.create({
            data: {
              productId: item.productId,
              type: InventoryChangeType.ORDER_RESTORE,
              quantity: item.quantity,
              balanceAfter: updatedProduct.Quantity,
              reason: `Hoàn trả tồn kho do quản trị hủy đơn hàng ${params.orderNumber}`,
              createdById: params.adminUserId,
            },
          });
        }
      }

      return updatedOrder;
    });
  }
}
