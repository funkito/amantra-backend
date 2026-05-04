import { z } from 'zod';

const emailSchema = z.email().transform((value) => value.trim().toLowerCase());

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must contain at least 8 characters'),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(191),
  email: emailSchema,
  password: z.string().min(8).max(255),
  role: z.enum(['admin', 'editor', 'customer']).default('customer'),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(191).optional(),
  role: z.enum(['admin', 'editor', 'customer']).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(255).optional(),
}).refine((payload) => Object.keys(payload).length > 0, {
  message: 'At least one field must be provided',
});
