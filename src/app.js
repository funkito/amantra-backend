/**
 * Express application bootstrap.
 * This file wires middlewares, routes and centralized error handling.
 */
import express from 'express';
import path from 'node:path';
import { apiRouter } from './routes/index.js';
import { env } from './config/env.js';
import { createCorsMiddleware } from './middlewares/cors.js';
import { errorHandlerMiddleware } from './middlewares/error-handler.js';
import { notFoundMiddleware } from './middlewares/not-found.js';
import { createRateLimitMiddleware } from './middlewares/rate-limit.js';
import { requestLoggerMiddleware } from './middlewares/request-logger.js';
import { securityHeadersMiddleware } from './middlewares/security-headers.js';
import { absoluteUploadDir } from './lib/uploads.js';

export function createApp() {
  const app = express();
  const captureRawBody = (req, _res, buffer) => {
    if (buffer?.length) {
      req.rawBody = buffer.toString('utf8');
    }
  };

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(securityHeadersMiddleware);
  app.use(createCorsMiddleware(env.CORS_ORIGINS));
  app.use(
    createRateLimitMiddleware({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      maxRequests: env.RATE_LIMIT_MAX,
    })
  );
  app.use(express.json({ limit: '2mb', verify: captureRawBody }));
  app.use(express.urlencoded({ extended: true, verify: captureRawBody }));
  app.use(requestLoggerMiddleware);
  app.use('/uploads', express.static(path.resolve(absoluteUploadDir)));

  app.use('/api', apiRouter);
  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
}
