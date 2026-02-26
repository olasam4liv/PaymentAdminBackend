import type { Request, Response, NextFunction } from 'express';
import { v4 as uuid } from 'uuid';

export const correlationId = (req: Request, res: Response, next: NextFunction): void => {
  const incomingId = req.header('x-correlation-id');
  const id = incomingId || uuid();
  res.setHeader('x-correlation-id', id);
  res.locals.correlationId = id;
  req.correlationId = id;
  next();
};
