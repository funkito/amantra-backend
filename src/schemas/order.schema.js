import { z } from 'zod';

const orderStatusSchema = z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);

export const createOrderItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(999),
});

export const createOrderSchema = z.object({
  paymentMethod: z.string().trim().max(50).default('pending'),
  paymentLink: z.string().trim().max(500).optional(),
  boldTransactionId: z.string().trim().max(255).optional(),
  items: z.array(createOrderItemSchema).min(1).max(100),
});

export const listOrdersQuerySchema = z.object({
  status: orderStatusSchema.optional(),
  userId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  paymentMethod: z.string().trim().max(50).optional(),
  paymentLink: z.string().trim().max(500).optional(),
  boldTransactionId: z.string().trim().max(255).optional(),
});
