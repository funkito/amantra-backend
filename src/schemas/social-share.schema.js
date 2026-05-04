import { z } from 'zod';

export const createSocialShareSchema = z.object({
  productId: z.coerce.number().int().positive(),
  platform: z.string().trim().min(1).max(50),
  linkUsed: z.url().max(500).optional(),
});

export const listSocialSharesQuerySchema = z.object({
  productId: z.coerce.number().int().positive().optional(),
  platform: z.string().trim().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
