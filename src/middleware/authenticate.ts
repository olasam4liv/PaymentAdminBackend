import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@config/env';
import { AppError } from '@utils/errors';

export interface AuthPayload {
  sub: string;
  role: string;
}

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.header('authorization');
  if (!authHeader) {
    throw new AppError('Missing authorization header', 401, 'UNAUTHORIZED');
  }

  const token = authHeader.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    throw new AppError('Invalid token', 401, 'UNAUTHORIZED');
  }
};
