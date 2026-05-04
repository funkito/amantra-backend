import { z } from 'zod';

const blogStatusSchema = z.enum(['draft', 'published']);
const tagNameSchema = z.string().trim().min(1).max(100);

const jsonPrimitiveSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const jsonValueSchema = z.lazy(() =>
  z.union([jsonPrimitiveSchema, z.array(jsonValueSchema), z.record(z.string(), jsonValueSchema)])
);

export const blogContentSchema = z
  .object({
    excerpt: z.string().trim().max(1200).default(''),
    coverImage: z.string().trim().max(500).default(''),
    blocks: z.array(jsonValueSchema).optional(),
    document: z.record(z.string(), jsonValueSchema).optional(),
    tags: z.array(tagNameSchema).max(50).default([]),
  })
  .catchall(jsonValueSchema);

export const listBlogPostsQuerySchema = z.object({
  status: blogStatusSchema.optional(),
  query: z.string().trim().max(255).default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const createBlogPostSchema = z.object({
  title: z.string().trim().min(2).max(255),
  slug: z.string().trim().min(1).max(255).optional(),
  status: blogStatusSchema.default('draft'),
  content: blogContentSchema,
  tags: z.array(tagNameSchema).max(50).default([]),
  relatedProductIds: z.array(z.coerce.number().int().positive()).max(50).default([]),
});

export const updateBlogPostSchema = z
  .object({
    title: z.string().trim().min(2).max(255).optional(),
    slug: z.string().trim().min(1).max(255).optional(),
    status: blogStatusSchema.optional(),
    content: blogContentSchema.optional(),
    tags: z.array(tagNameSchema).max(50).optional(),
    relatedProductIds: z.array(z.coerce.number().int().positive()).max(50).optional(),
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: 'At least one field must be provided',
  });
