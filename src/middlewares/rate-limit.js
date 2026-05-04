import { AppError } from '../lib/app-error.js';

function getClientKey(req) {
  const forwardedFor = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : '';
  const ip = forwardedFor.split(',')[0]?.trim() || req.ip || 'unknown';
  return `${ip}:${req.method}:${req.baseUrl || ''}${req.path || ''}`;
}

export function createRateLimitMiddleware({ windowMs, maxRequests }) {
  const store = new Map();

  return function rateLimitMiddleware(req, res, next) {
    if (req.path === '/health' || req.path === '/ready') {
      return next();
    }

    const key = getClientKey(req);
    const now = Date.now();
    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      store.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });

      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
      return next();
    }

    existing.count += 1;

    const remaining = Math.max(0, maxRequests - existing.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (existing.count > maxRequests) {
      const retryAfterSeconds = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return next(new AppError('Too many requests, please retry later', 429));
    }

    return next();
  };
}
