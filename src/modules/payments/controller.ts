import type { Request, Response } from 'express';
import { asyncHandler } from '@utils/asyncHandler';
import { sendResponse } from '@utils/response';
import { PaymentService } from './service';

export class PaymentController {
  constructor(private readonly service: PaymentService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const payment = await this.service.createPayment(req.body, req.user!.id);
    return sendResponse(res, 201, payment);
  });

  approve = asyncHandler(async (req: Request, res: Response) => {
    const payment = await this.service.approvePayment(req.params.id, req.user!.id);
    return sendResponse(res, 200, payment);
  });

  reject = asyncHandler(async (req: Request, res: Response) => {
    const payment = await this.service.rejectPayment(req.params.id, req.user!.id);
    return sendResponse(res, 200, payment);
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const payment = await this.service.getPayment(req.params.id);
    return sendResponse(res, 200, payment);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const { status, page, pageSize } = req.query as { status?: string; page: string; pageSize: string };
    const result = await this.service.listPayments({
      status: status as any,
      page: Number(page),
      pageSize: Number(pageSize)
    });

    return sendResponse(res, 200, result.items, {
      total: result.total,
      page: result.page,
      pageSize: result.pageSize
    });
  });
}
