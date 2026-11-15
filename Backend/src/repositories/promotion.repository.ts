import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { Prisma, OrderStatus } from '@prisma/client';

@Injectable()
export class PromotionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllActive() {
    const now = new Date();
    return this.prisma.voucher.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
      orderBy: [{ discountValue: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findMany(params: {
    where?: Prisma.VoucherWhereInput;
    skip?: number;
    take?: number;
  }) {
    const { where, skip, take } = params;
    const [total, items] = await Promise.all([
      this.prisma.voucher.count({ where }),
      this.prisma.voucher.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { usages: true },
          },
        },
      }),
    ]);
    return { total, items };
  }

  async findById(id: string) {
    return this.prisma.voucher.findUnique({
      where: { id },
      include: {
        _count: { select: { usages: true } },
      },
    });
  }

  async findByCode(code: string) {
    return this.prisma.voucher.findUnique({
      where: { code: code.toUpperCase().trim() },
    });
  }

  async create(data: Prisma.VoucherCreateInput) {
    return this.prisma.voucher.create({ data });
  }

  async update(id: string, data: Prisma.VoucherUpdateInput) {
    return this.prisma.voucher.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.voucher.delete({
      where: { id },
    });
  }

  async countUserUsages(voucherId: string, userId: string): Promise<number> {
    return this.prisma.voucherUsage.count({
      where: { voucherId, userId },
    });
  }

  async countUserNonCancelledOrders(userId: string): Promise<number> {
    return this.prisma.order.count({
      where: {
        userId,
        status: { not: OrderStatus.CANCELLED },
      },
    });
  }

  async findUsagesByVoucher(voucherId: string, skip: number, take: number) {
    const where: Prisma.VoucherUsageWhereInput = { voucherId };
    const [total, items] = await Promise.all([
      this.prisma.voucherUsage.count({ where }),
      this.prisma.voucherUsage.findMany({
        where,
        skip,
        take,
        orderBy: { usedAt: 'desc' },
        include: {
          user: { select: { id: true, fullName: true, email: true, phone: true } },
          order: { select: { id: true, orderNumber: true, totalAmount: true, status: true } },
        },
      }),
    ]);
    return { total, items };
  }

  async findMyUsages(userId: string) {
    return this.prisma.voucherUsage.findMany({
      where: { userId },
      orderBy: { usedAt: 'desc' },
      include: {
        voucher: { select: { code: true, description: true, discountType: true, discountValue: true } },
        order: { select: { id: true, orderNumber: true, totalAmount: true, status: true } },
      },
    });
  }

  async applyVoucherToOrderTransaction(params: {
    orderId: string;
    userId: string;
    voucherId: string;
    voucherCode: string;
    discountAmount: number;
    newTotalAmount: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: params.orderId },
        data: {
          voucherCode: params.voucherCode,
          discountAmount: params.discountAmount,
          totalAmount: params.newTotalAmount,
        },
        include: {
          items: true,
        },
      });

      await tx.voucher.update({
        where: { id: params.voucherId },
        data: { usedCount: { increment: 1 } },
      });

      const usageRecord = await tx.voucherUsage.create({
        data: {
          voucherId: params.voucherId,
          userId: params.userId,
          orderId: params.orderId,
          discountAmount: params.discountAmount,
        },
      });

      return { order: updatedOrder, usage: usageRecord };
    });
  }
}
