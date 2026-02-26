import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '@utils/errors';
import { sendError } from '@utils/response';
import { logger } from '@config/logger';
import { env } from '@config/env';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof ZodError) {
    return sendError(res, 400, 'Validation error', 'VALIDATION_ERROR');
  }

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.code);
  }

  logger.error({ err }, 'Unhandled error');
  const message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return sendError(res, 500, message, 'INTERNAL_ERROR');
};
