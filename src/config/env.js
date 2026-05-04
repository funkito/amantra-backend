/**
 * Environment parsing with Zod to fail fast on invalid runtime configuration.
 */
import { z } from 'zod';

const booleanLikeSchema = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  TRUST_PROXY: booleanLikeSchema.default(false),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must contain at least 16 characters'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
  JWT_ISSUER: z.string().min(1).default('amantra-backend'),
  JWT_AUDIENCE: z.string().min(1).default('amantra-admin'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:4000')
    .transform((value) =>
      value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
    ),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).max(3600000).default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(10).max(10000).default(120),
  UPLOAD_DIR: z.string().min(1).default('./storage/uploads'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().min(1).max(25).default(5),
  BOLD_API_BASE_URL: z.string().url().default('https://api.bold.co'),
  BOLD_LINKS_BASE_URL: z.string().url().default('https://integrations.api.bold.co'),
  BOLD_LINKS_CREATE_URL: z.string().url().default('https://integrations.api.bold.co/online/link/v1'),
  BOLD_WEBHOOK_SECRET: z.string().min(1).optional(),
  BOLD_SECRET_KEY: z.string().min(1).optional(),
  BOLD_IDENTITY_KEY: z.string().min(1).optional(),
  BOLD_RETURN_URL: z.string().url().optional(),
  BOLD_WEBHOOK_URL: z.string().url().optional(),
  BOLD_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(15000),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment configuration', parsedEnv.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration for Amantra backend');
}

export const env = parsedEnv.data;
