import { prisma } from '@infra/prisma';

export class TransactionRepository {
  async listTransactions() {
    return prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async listAuditLogs() {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }
}
