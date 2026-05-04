import { prisma } from '../config/prisma.js';

export const productPublicSelect = {
  id: true,
  title: true,
  description: true,
  price: true,
  stock: true,
  status: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
  images: {
    orderBy: [{ orderIndex: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      url: true,
      isPrimary: true,
      orderIndex: true,
    },
  },
  productTags: {
    select: {
      tag: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  },
};

export const productRepository = {
  async findById(id, tx = prisma) {
    return tx.product.findUnique({
      where: { id },
      select: productPublicSelect,
    });
  },

  async findBySlug(slug, tx = prisma) {
    return tx.product.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
      },
    });
  },

  async list({ where, skip, take }, tx = prisma) {
    const [items, total] = await Promise.all([
      tx.product.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        select: productPublicSelect,
      }),
      tx.product.count({ where }),
    ]);

    return { items, total };
  },
};
