import { z } from 'zod';

const productStatusSchema = z.enum(['draft', 'published', 'unpublished']);

const productImageSchema = z.object({
  url: z.string().trim().min(1).max(500),
  isPrimary: z.boolean().default(false),
  orderIndex: z.coerce.number().int().min(0).max(999).default(0),
});

const productTagNameSchema = z.string().trim().min(1).max(100);

export const listProductsQuerySchema = z.object({
  status: productStatusSchema.optional(),
  query: z.string().trim().max(255).default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const createProductSchema = z.object({
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().min(1).max(20000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0).default(0),
  status: productStatusSchema.default('draft'),
  slug: z.string().trim().min(1).max(255).optional(),
  images: z.array(productImageSchema).max(20).default([]),
  tags: z.array(productTagNameSchema).max(50).default([]),
});

export const updateProductSchema = createProductSchema.partial().refine((payload) => Object.keys(payload).length > 0, {
  message: 'At least one field must be provided',
});
