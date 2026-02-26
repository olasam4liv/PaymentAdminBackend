import type { Request, Response, NextFunction } from 'express';
import { AppError } from '@utils/errors';
import { getRolePermissions } from '@modules/roles/permissions';

export const authorize = (requiredPermissions: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const permissions = getRolePermissions(req.user.role);
    const allowed = requiredPermissions.every((permission) => permissions.includes(permission));
    if (!allowed) {
      throw new AppError('Forbidden', 403, 'FORBIDDEN');
    }

    next();
  };
