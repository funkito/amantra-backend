import { z } from 'zod';

export const uploadImagesBodySchema = z.object({
  folder: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9/_-]+$/, 'Folder contains unsupported characters')
    .default('general'),
});
