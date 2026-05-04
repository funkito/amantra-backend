import { AppError } from '../lib/app-error.js';

function buildAllowedOrigin(origin, allowedOrigins) {
  if (!origin) {
    return null;
  }

  if (allowedOrigins.includes('*')) {
    return '*';
  }

  if (allowedOrigins.includes(origin)) {
    return origin;
  }

  return null;
}

export function createCorsMiddleware(allowedOrigins) {
  return function corsMiddleware(req, res, next) {
    const requestOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const allowedOrigin = buildAllowedOrigin(requestOrigin, allowedOrigins);

    if (requestOrigin && !allowedOrigin) {
      return next(new AppError('Origin not allowed by CORS policy', 403));
    }

    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type,X-Requested-With');
    res.setHeader('Access-Control-Expose-Headers', 'X-RateLimit-Limit,X-RateLimit-Remaining,Retry-After');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    return next();
  };
}
