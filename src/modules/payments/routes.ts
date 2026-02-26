import { Router } from 'express';
import { authenticate } from '@middleware/authenticate';
import { auditLogger } from '@middleware/auditLogger';
import { authorize } from '@middleware/rbac';
import { validate } from '@middleware/validate';
import { Permissions } from '@modules/roles/permissions';
import { PaymentRepository } from './repository';
import { PaymentService } from './service';
import { PaymentController } from './controller';
import { createPaymentSchema, listPaymentsSchema } from './dto';

const router = Router();
const repo = new PaymentRepository();
const service = new PaymentService(repo);
const controller = new PaymentController(service);

router.use(authenticate);
router.use(auditLogger);
/**
 * @openapi
 * /payments:
 *   post:
 *     summary: Create payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentCreateRequest'
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Payment'
 */
router.post('/', authorize([Permissions.PAYMENT_CREATE]), validate(createPaymentSchema), controller.create);
/**
 * @openapi
 * /payments/{id}/approve:
 *   patch:
 *     summary: Approve payment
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
 *         description: Approved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Payment'
 */
router.patch('/:id/approve', authorize([Permissions.PAYMENT_APPROVE]), controller.approve);
/**
 * @openapi
 * /payments/{id}/reject:
 *   patch:
 *     summary: Reject payment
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
 *         description: Rejected
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Payment'
 */
router.patch('/:id/reject', authorize([Permissions.PAYMENT_REJECT]), controller.reject);
/**
 * @openapi
 * /payments/{id}:
 *   get:
 *     summary: Get payment by ID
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
 *                       $ref: '#/components/schemas/Payment'
 */
router.get('/:id', authorize([Permissions.PAYMENT_READ]), controller.get);
/**
 * @openapi
 * /payments:
 *   get:
 *     summary: List payments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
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
 *                       $ref: '#/components/schemas/PaymentListResponse'
 */
router.get('/', authorize([Permissions.PAYMENT_READ]), validate(listPaymentsSchema), controller.list);

export default router;
