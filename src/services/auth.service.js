import { AppError } from '../lib/app-error.js';
import { signAccessToken } from '../lib/jwt.js';
import { verifyPassword } from '../lib/password.js';
import { userRepository } from '../repositories/user.repository.js';

export const authService = {
  async login(payload) {
    const user = await userRepository.findByEmail(payload.email);

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new AppError('This account is inactive', 403);
    }

    const passwordMatches = await verifyPassword(payload.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = signAccessToken({
      sub: String(user.id),
      role: user.role,
      email: user.email,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  },
};
