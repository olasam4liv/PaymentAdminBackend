import type { Request, Response, NextFunction } from 'express';
import { prisma } from '@infra/prisma';

export const auditLogger = (req: Request, res: Response, next: NextFunction): void => {
  const user = req.user;
  if (!user) {
    return next();
  }

  const isWrite = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  if (!isWrite) {
    return next();
  }

  res.on('finish', async () => {
    try {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: `${req.method} ${req.originalUrl}`,
          entity: 'HTTP',
          entityId: req.params.id
        }
      });
    } catch {
      // Avoid blocking request lifecycle on audit failures.
    }
  });

  next();
};
