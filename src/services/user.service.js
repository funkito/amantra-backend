import { AppError } from '../lib/app-error.js';
import { hashPassword } from '../lib/password.js';
import { userRepository } from '../repositories/user.repository.js';

export const userService = {
  listUsers() {
    return userRepository.list();
  },

  async createUser(payload) {
    const existing = await userRepository.findByEmail(payload.email);

    if (existing) {
      throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await hashPassword(payload.password);

    return userRepository.create({
      name: payload.name,
      email: payload.email,
      passwordHash,
      role: payload.role,
      isActive: payload.isActive,
    });
  },

  async updateUser(userId, payload) {
    const currentUser = await userRepository.findById(userId);

    if (!currentUser) {
      throw new AppError('User not found', 404);
    }

    const data = {
      ...(payload.name ? { name: payload.name } : {}),
      ...(payload.role ? { role: payload.role } : {}),
      ...(typeof payload.isActive === 'boolean' ? { isActive: payload.isActive } : {}),
      ...(payload.password ? { passwordHash: await hashPassword(payload.password) } : {}),
    };

    return userRepository.update(userId, data);
  },
};
