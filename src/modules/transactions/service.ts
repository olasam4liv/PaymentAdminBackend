import { TransactionRepository } from './repository';

export class TransactionService {
  constructor(private readonly repo: TransactionRepository) {}

  async listTransactions() {
    return this.repo.listTransactions();
  }

  async listAuditLogs() {
    return this.repo.listAuditLogs();
  }
}
