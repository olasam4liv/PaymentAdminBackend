import { Router } from 'express';
import { authenticate } from '@middleware/authenticate';
import { auditLogger } from '@middleware/auditLogger';
import { authorize } from '@middleware/rbac';
import { Permissions } from '@modules/roles/permissions';
import { UserRepository } from './repository';
import { UserService } from './service';
import { UserController } from './controller';

const router = Router();
const repo = new UserRepository();
const service = new UserService(repo);
const controller = new UserController(service);

router.use(authenticate);
router.use(auditLogger);
/**
 * @openapi
 * /users:
 *   get:
 *     summary: List users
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
 *                         $ref: '#/components/schemas/User'
 */
router.get('/', authorize([Permissions.USER_READ]), controller.list);
/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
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
 *                       $ref: '#/components/schemas/User'
 */
router.get('/:id', authorize([Permissions.USER_READ]), controller.get);

export default router;
