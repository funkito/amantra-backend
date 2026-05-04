import { prisma } from '../config/prisma.js';

const socialShareSelect = {
  id: true,
  platform: true,
  linkUsed: true,
  sharedAt: true,
  product: {
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
    },
  },
  adminUser: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
};

export const socialShareRepository = {
  create(data, tx = prisma) {
    return tx.socialShare.create({
      data,
      select: socialShareSelect,
    });
  },

  async list({ where, skip, take }, tx = prisma) {
    const [items, total] = await Promise.all([
      tx.socialShare.findMany({
        where,
        orderBy: [{ sharedAt: 'desc' }],
        skip,
        take,
        select: socialShareSelect,
      }),
      tx.socialShare.count({ where }),
    ]);

    return { items, total };
  },
};
