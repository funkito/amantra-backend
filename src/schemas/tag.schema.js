import { z } from 'zod';

const tagNameSchema = z
  .string()
  .trim()
  .min(1, 'Tag name is required')
  .max(100, 'Tag name must be 100 characters or fewer');

export const searchTagsQuerySchema = z.object({
  query: z.string().trim().max(100).default(''),
  limit: z.coerce.number().int().min(1).max(200).default(10),
});

export const upsertTagSchema = z.object({
  name: tagNameSchema,
});

export const upsertManyTagsSchema = z.object({
  tags: z.array(tagNameSchema).min(1).max(50),
});

export const updateTagSchema = z.object({
  name: tagNameSchema,
});
