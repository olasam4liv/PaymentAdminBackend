import type { Request, Response } from 'express';
import { asyncHandler } from '@utils/asyncHandler';
import { sendResponse } from '@utils/response';
import { TransactionService } from './service';

export class TransactionController {
  constructor(private readonly service: TransactionService) {}

  list = asyncHandler(async (_req: Request, res: Response) => {
    const items = await this.service.listTransactions();
    return sendResponse(res, 200, items);
  });

  auditLogs = asyncHandler(async (_req: Request, res: Response) => {
    const items = await this.service.listAuditLogs();
    return sendResponse(res, 200, items);
  });
}
