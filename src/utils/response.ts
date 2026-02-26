import type { Response } from 'express';

export const sendResponse = (
  res: Response,
  statusCode: number,
  data: unknown,
  meta?: Record<string, unknown>
): Response => {
  return res.status(statusCode).json({
    success: statusCode < 400,
    data,
    meta
  });
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  code: string
): Response => {
  return res.status(statusCode).json({
    success: false,
    error: { message, code }
  });
};
