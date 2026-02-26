import type { Request, Response } from 'express';
import { asyncHandler } from '@utils/asyncHandler';
import { sendResponse } from '@utils/response';
import { UserService } from './service';

export class UserController {
  constructor(private readonly service: UserService) {}

  list = asyncHandler(async (_req: Request, res: Response) => {
    const users = await this.service.listUsers();
    return sendResponse(res, 200, users);
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.getUser(req.params.id);
    return sendResponse(res, 200, user);
  });
}
