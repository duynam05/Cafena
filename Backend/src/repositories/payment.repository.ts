import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import {
  PaymentStatus,
  Prisma,
  RefundStatus,
  TransactionStatus,
} from '@prisma/client';

@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createTransaction(data: Prisma.PaymentTransactionCreateInput) {
    return this.prisma.paymentTransaction.create({
      data,
      include: {
        order: {
          select: { id: true, orderNumber: true, totalAmount: true, paymentStatus: true },
        },
      },
    });
  }

  async findTransactionByRef(transactionRef: string) {
    return this.prisma.paymentTransaction.findUnique({
      where: { transactionRef },
      include: {
        order: true,
        user: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findTransactionsByOrder(orderId: string) {
    return this.prisma.paymentTransaction.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findUserTransactions(
    userId: string,
    skip: number,
    take: number,
    status?: TransactionStatus,
    paymentMethod?: string,
  ) {
    const where: Prisma.PaymentTransactionWhereInput = { userId };
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;

    const [total, transactions] = await Promise.all([
      this.prisma.paymentTransaction.count({ where }),
      this.prisma.paymentTransaction.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: { id: true, orderNumber: true, status: true, paymentStatus: true },
          },
        },
      }),
    ]);
    return { total, transactions };
  }

  async findAllTransactions(
    skip: number,
    take: number,
    status?: TransactionStatus,
    paymentMethod?: string,
  ) {
    const where: Prisma.PaymentTransactionWhereInput = {};
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;

    const [total, transactions] = await Promise.all([
      this.prisma.paymentTransaction.count({ where }),
      this.prisma.paymentTransaction.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: { id: true, orderNumber: true, status: true, paymentStatus: true },
          },
          user: {
            select: { id: true, fullName: true, email: true },
          },
        },
      }),
    ]);
    return { total, transactions };
  }

  async completePaymentTransaction(params: {
    transactionId: string;
    orderId: string;
    paymentMethod: string;
    gatewayTransId?: string;
    responseCode: string;
    responseMessage: string;
    rawCallbackData?: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updatedTx = await tx.paymentTransaction.update({
        where: { id: params.transactionId },
        data: {
          status: TransactionStatus.SUCCESS,
          gatewayTransId: params.gatewayTransId,
          responseCode: params.responseCode,
          responseMessage: params.responseMessage,
          rawCallbackData: params.rawCallbackData || undefined,
          paidAt: new Date(),
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: params.orderId },
        data: {
          paymentStatus: PaymentStatus.PAID,
          paymentMethod: params.paymentMethod,
        },
      });

      return { transaction: updatedTx, order: updatedOrder };
    });
  }

  async failPaymentTransaction(params: {
    transactionId: string;
    orderId: string;
    responseCode: string;
    responseMessage: string;
    rawCallbackData?: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updatedTx = await tx.paymentTransaction.update({
        where: { id: params.transactionId },
        data: {
          status: TransactionStatus.FAILED,
          responseCode: params.responseCode,
          responseMessage: params.responseMessage,
          rawCallbackData: params.rawCallbackData || undefined,
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: params.orderId },
        data: {
          paymentStatus: PaymentStatus.FAILED,
        },
      });

      return { transaction: updatedTx, order: updatedOrder };
    });
  }

  // --- REFUND REQUEST METHODS ---

  async createRefundRequest(params: {
    orderId: string;
    userId: string;
    amount: number;
    reason: string;
    bankName?: string;
    bankAccountNo?: string;
    bankAccountName?: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const refund = await tx.refundRequest.create({
        data: {
          orderId: params.orderId,
          userId: params.userId,
          amount: params.amount,
          reason: params.reason,
          bankName: params.bankName,
          bankAccountNo: params.bankAccountNo,
          bankAccountName: params.bankAccountName,
          status: RefundStatus.PENDING,
        },
        include: {
          order: { select: { id: true, orderNumber: true, totalAmount: true } },
        },
      });

      await tx.order.update({
        where: { id: params.orderId },
        data: { paymentStatus: PaymentStatus.REFUND_PENDING },
      });

      return refund;
    });
  }

  async findRefundById(id: string) {
    return this.prisma.refundRequest.findUnique({
      where: { id },
      include: {
        order: true,
        user: { select: { id: true, fullName: true, email: true } },
        processedBy: { select: { id: true, fullName: true, role: true } },
      },
    });
  }

  async findActiveRefundByOrderId(orderId: string) {
    return this.prisma.refundRequest.findFirst({
      where: {
        orderId,
        status: { in: [RefundStatus.PENDING, RefundStatus.APPROVED, RefundStatus.COMPLETED] },
      },
    });
  }

  async findUserRefundRequests(userId: string) {
    return this.prisma.refundRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { id: true, orderNumber: true, totalAmount: true, status: true } },
      },
    });
  }

  async findAllRefundRequests(skip: number, take: number, status?: RefundStatus) {
    const where: Prisma.RefundRequestWhereInput = status ? { status } : {};
    const [total, refunds] = await Promise.all([
      this.prisma.refundRequest.count({ where }),
      this.prisma.refundRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          order: { select: { id: true, orderNumber: true, totalAmount: true, status: true } },
          user: { select: { id: true, fullName: true, email: true, phone: true } },
          processedBy: { select: { id: true, fullName: true, role: true } },
        },
      }),
    ]);
    return { total, refunds };
  }

  async processRefundTransaction(params: {
    refundId: string;
    orderId: string;
    orderUserId: string;
    orderNumber: string;
    adminUserId: string;
    status: RefundStatus;
    adminNote?: string;
    amount: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      if (params.status === RefundStatus.COMPLETED) {
        await tx.order.update({
          where: { id: params.orderId },
          data: { paymentStatus: PaymentStatus.REFUNDED },
        });

        await tx.paymentTransaction.create({
          data: {
            orderId: params.orderId,
            userId: params.orderUserId,
            paymentMethod: 'BANK_REFUND',
            transactionRef: `REF-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
            amount: params.amount,
            status: TransactionStatus.REFUNDED,
            responseCode: '00',
            responseMessage: `Hoàn tiền thành công cho đơn ${params.orderNumber}: ${params.adminNote || ''}`.trim(),
            paidAt: new Date(),
          },
        });
      } else if (params.status === RefundStatus.REJECTED) {
        await tx.order.update({
          where: { id: params.orderId },
          data: { paymentStatus: PaymentStatus.PAID },
        });
      }

      const updatedRefund = await tx.refundRequest.update({
        where: { id: params.refundId },
        data: {
          status: params.status,
          adminNote: params.adminNote,
          processedById: params.adminUserId,
          processedAt: new Date(),
        },
        include: {
          order: { select: { id: true, orderNumber: true, paymentStatus: true } },
        },
      });

      return updatedRefund;
    });
  }
}
