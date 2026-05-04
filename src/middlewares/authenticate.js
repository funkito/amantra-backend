import { AppError } from '../lib/app-error.js';
import { verifyAccessToken } from '../lib/jwt.js';
import { userRepository } from '../repositories/user.repository.js';

/**
 * Extracts and validates JWT bearer token, then attaches the authenticated user to req.user.
 */
export async function authenticateMiddleware(req, _res, next) {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is required', 401));
  }

  const token = authorizationHeader.slice('Bearer '.length).trim();

  try {
    const payload = verifyAccessToken(token);
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId)) {
      throw new AppError('Invalid token subject', 401);
    }

    const user = await userRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new AppError('Authenticated user is not available', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    return next(error instanceof AppError ? error : new AppError('Invalid or expired token', 401));
  }
}
