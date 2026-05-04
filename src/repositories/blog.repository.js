import { prisma } from '../config/prisma.js';

export const blogPublicSelect = {
  id: true,
  title: true,
  slug: true,
  content: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  blogTags: {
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
  blogProducts: {
    select: {
      product: {
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
        },
      },
    },
  },
};

export const blogRepository = {
  async findById(id, tx = prisma) {
    return tx.blogPost.findUnique({
      where: { id },
      select: blogPublicSelect,
    });
  },

  async findBySlug(slug, tx = prisma) {
    return tx.blogPost.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
      },
    });
  },

  async list({ where, skip, take }, tx = prisma) {
    const [items, total] = await Promise.all([
      tx.blogPost.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        select: blogPublicSelect,
      }),
      tx.blogPost.count({ where }),
    ]);

    return { items, total };
  },
};
