import { z } from 'zod';

export const createBoldPaymentLinkSchema = z.object({
  orderId: z.coerce.number().int().positive(),
  description: z.string().trim().min(1).max(255),
  customerEmail: z.email().optional(),
  customerName: z.string().trim().max(191).optional(),
  returnUrl: z.url().max(500).optional(),
  webhookUrl: z.url().max(500).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const boldWebhookSchema = z
  .object({
    event: z.string().trim().min(1).default('unknown'),
    event_id: z.string().trim().max(255).optional(),
    subject: z.string().trim().max(255).optional(),
    data: z.record(z.string(), z.any()).optional(),
  })
  .passthrough();
