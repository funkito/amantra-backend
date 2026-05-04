import { prisma } from '../config/prisma.js';

export const newsletterRepository = {
  upsertSubscriber({ email, name, source, metadata }) {
    return prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {
        isActive: true,
        ...(name !== undefined ? { name } : {}),
        ...(source !== undefined ? { source } : {}),
        ...(metadata !== undefined ? { metadata } : {}),
      },
      create: {
        email,
        ...(name !== undefined ? { name } : {}),
        ...(source !== undefined ? { source } : {}),
        ...(metadata !== undefined ? { metadata } : {}),
      },
    });
  },

  async list({ where, skip, take }) {
    const [items, total] = await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
      }),
      prisma.newsletterSubscriber.count({ where }),
    ]);

    return { items, total };
  },
};
