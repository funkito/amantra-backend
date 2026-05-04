import { prisma } from '../config/prisma.js';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export const userRepository = {
  findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  },

  findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  async list() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: publicUserSelect,
    });
  },

  create(data) {
    return prisma.user.create({
      data,
      select: publicUserSelect,
    });
  },

  update(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect,
    });
  },
};
