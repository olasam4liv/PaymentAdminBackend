import type { PaymentStatus } from '@modules/payments/types';
import { AppError } from '@utils/errors';
import { redisClient } from '@infra/redis';
import { PaymentRepository } from './repository';

export class PaymentService {
  constructor(private readonly repo: PaymentRepository) {}

  async createPayment(input: { amount: number; currency: string; description?: string }, userId: string) {
    const payment = await this.repo.createPayment({ ...input, createdById: userId });
    await this.repo.createTransaction(payment.id, 'PAYMENT_CREATED', userId, { amount: payment.amount });
    await this.repo.createAuditLog(userId, 'PAYMENT_CREATED', 'Payment', payment.id);
    await redisClient.incr('payments:cache:version');
    return payment;
  }

  async approvePayment(id: string, userId: string) {
    const payment = await this.requirePayment(id);
    if (payment.status !== 'PENDING') {
      throw new AppError('Payment is not pending', 400, 'INVALID_STATUS');
    }
    const updated = await this.repo.updateStatus(id, 'APPROVED');
    await this.repo.createTransaction(id, 'PAYMENT_APPROVED', userId);
    await this.repo.createAuditLog(userId, 'PAYMENT_APPROVED', 'Payment', id);
    await redisClient.incr('payments:cache:version');
    return updated;
  }

  async rejectPayment(id: string, userId: string) {
    const payment = await this.requirePayment(id);
    if (payment.status !== 'PENDING') {
      throw new AppError('Payment is not pending', 400, 'INVALID_STATUS');
    }
    const updated = await this.repo.updateStatus(id, 'REJECTED');
    await this.repo.createTransaction(id, 'PAYMENT_REJECTED', userId);
    await this.repo.createAuditLog(userId, 'PAYMENT_REJECTED', 'Payment', id);
    await redisClient.incr('payments:cache:version');
    return updated;
  }

  async getPayment(id: string) {
    return this.requirePayment(id);
  }

  async listPayments(params: { status?: PaymentStatus; page: number; pageSize: number }) {
    const skip = (params.page - 1) * params.pageSize;
    const version = (await redisClient.get('payments:cache:version')) || '1';
    const cacheKey = `payments:list:${version}:${params.status || 'ALL'}:${params.page}:${params.pageSize}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as { items: unknown[]; total: number; page: number; pageSize: number };
    }

    const [items, total] = await Promise.all([
      this.repo.list({ status: params.status, skip, take: params.pageSize }),
      this.repo.count(params.status)
    ]);

    const payload = { items, total, page: params.page, pageSize: params.pageSize };
    await redisClient.setex(cacheKey, 30, JSON.stringify(payload));
    return payload;

    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  private async requirePayment(id: string) {
    const payment = await this.repo.findById(id);
    if (!payment) {
      throw new AppError('Payment not found', 404, 'NOT_FOUND');
    }
    return payment;
  }
}
