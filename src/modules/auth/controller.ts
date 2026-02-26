import type { Request, Response } from 'express';
import { asyncHandler } from '@utils/asyncHandler';
import { sendResponse } from '@utils/response';
import { AppError } from '@utils/errors';
import { AuthService } from './service';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    const user = await this.service.register(email, password, role);
    return sendResponse(res, 201, user);
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await this.service.login(email, password);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth/refresh'
    });
    return sendResponse(res, 200, { user: result.user, accessToken: result.accessToken });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken as string | undefined;
    if (!token) {
      throw new AppError('Missing refresh token', 401, 'UNAUTHORIZED');
    }
    const result = await this.service.refresh(token);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth/refresh'
    });
    return sendResponse(res, 200, { accessToken: result.accessToken });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken as string | undefined;
    if (token) {
      await this.service.logout(token);
    }
    res.clearCookie('refreshToken', { path: '/auth/refresh' });
    return sendResponse(res, 200, { message: 'Logged out' });
  });
}
