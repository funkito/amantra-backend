import { Prisma } from '@prisma/client';
import multer from 'multer';
import { AppError } from '../lib/app-error.js';
import { env } from '../config/env.js';

/**
 * Centralized error response mapper.
 */
export function errorHandlerMiddleware(error, _req, res, _next) {
  void _next;
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      ok: false,
      error: {
        message: error.message,
        details: error.details,
      },
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return res.status(400).json({
      ok: false,
      error: {
        message: 'Database request failed',
        code: error.code,
        details: env.NODE_ENV === 'development' ? error.meta : undefined,
      },
    });
  }

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      ok: false,
      error: {
        message: 'File upload validation failed',
        details: env.NODE_ENV === 'development' ? error.message : undefined,
      },
    });
  }

  console.error(error);

  return res.status(500).json({
    ok: false,
    error: {
      message: 'Internal server error',
      details: env.NODE_ENV === 'development' ? String(error?.message ?? error) : undefined,
    },
  });
}
