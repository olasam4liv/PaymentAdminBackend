import type { Request, Response, NextFunction } from 'express';

const sanitizeValue = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    Object.entries(value as Record<string, unknown>).forEach(([key, val]) => {
      result[key] = sanitizeValue(val);
    });
    return result;
  }
  return value;
};

export const sanitize = (req: Request, _res: Response, next: NextFunction): void => {
  req.body = sanitizeValue(req.body) as typeof req.body;
  req.query = sanitizeValue(req.query) as typeof req.query;
  req.params = sanitizeValue(req.params) as typeof req.params;
  next();
};
