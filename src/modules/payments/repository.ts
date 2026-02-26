import { prisma } from '@infra/prisma';
import type { PaymentStatus } from '@modules/payments/types';

export class PaymentRepository {
  async createPayment(data: {
    amount: number;
    currency: string;
    description?: string;
    createdById: string;
  }) {
    return prisma.payment.create({
      data: {
        amount: data.amount,
        currency: data.currency,
        description: data.description,
        createdById: data.createdById
      }
    });
  }

  async updateStatus(id: string, status: PaymentStatus) {
    return prisma.payment.update({
      where: { id },
      data: { status }
    });
  }

  async findById(id: string) {
    return prisma.payment.findUnique({ where: { id } });
  }

  async list(params: { status?: PaymentStatus; skip: number; take: number }) {
    return prisma.payment.findMany({
      where: params.status ? { status: params.status } : undefined,
      skip: params.skip,
      take: params.take,
      orderBy: { createdAt: 'desc' }
    });
  }

  async count(status?: PaymentStatus) {
    return prisma.payment.count({ where: status ? { status } : undefined });
  }

  async createTransaction(paymentId: string, action: string, performedBy: string, metadata?: object) {
    return prisma.transaction.create({
      data: {
        paymentId,
        action,
        performedBy,
        metadata: metadata || undefined
      }
    });
  }

  async createAuditLog(userId: string, action: string, entity: string, entityId?: string, metadata?: object) {
    return prisma.auditLog.create({
      data: { userId, action, entity, entityId, metadata: metadata || undefined }
    });
  }
}
