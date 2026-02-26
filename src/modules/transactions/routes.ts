import { Router } from 'express';
import { authenticate } from '@middleware/authenticate';
import { auditLogger } from '@middleware/auditLogger';
import { authorize } from '@middleware/rbac';
import { Permissions } from '@modules/roles/permissions';
import { TransactionRepository } from './repository';
import { TransactionService } from './service';
import { TransactionController } from './controller';

const router = Router();
const repo = new TransactionRepository();
const service = new TransactionService(repo);
const controller = new TransactionController(service);

router.use(authenticate);
router.use(auditLogger);
/**
 * @openapi
 * /transactions:
 *   get:
 *     summary: List transactions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Transaction'
 */
router.get('/', authorize([Permissions.TRANSACTION_READ]), controller.list);
/**
 * @openapi
 * /transactions/audit-logs:
 *   get:
 *     summary: List audit logs
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AuditLog'
 */
router.get('/audit-logs', authorize([Permissions.AUDIT_READ]), controller.auditLogs);

export default router;
