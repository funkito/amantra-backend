import { z } from 'zod';

export const subscribeNewsletterSchema = z.object({
  email: z.email().max(191),
  name: z.string().trim().max(191).optional(),
  source: z.string().trim().max(100).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const listNewsletterSubscribersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  active: z
    .union([z.enum(['true', 'false']), z.boolean()])
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }

      return value === true || value === 'true';
    }),
  query: z.string().trim().max(191).optional(),
});
