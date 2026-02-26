import { z } from 'zod';

export const createPaymentBodySchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3),
  description: z.string().max(500).optional()
});

export const listPaymentsQuerySchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20)
});

export const createPaymentSchema = z.object({
  body: createPaymentBodySchema
});

export const listPaymentsSchema = z.object({
  query: listPaymentsQuerySchema
});
