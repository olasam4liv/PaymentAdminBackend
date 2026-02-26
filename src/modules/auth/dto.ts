import { z } from 'zod';

export const registerBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'AUDITOR']).optional()
});

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const registerSchema = z.object({
  body: registerBodySchema
});

export const loginSchema = z.object({
  body: loginBodySchema
});
