import { prisma } from '../config/prisma.js';

export const tagRepository = {
  async search(query, limit) {
    const where = query
      ? {
          OR: [
            {
              name: {
                contains: query,
              },
            },
            {
              slug: {
                contains: query,
              },
            },
          ],
        }
      : undefined;

    return prisma.tag.findMany({
      where,
      orderBy: [{ name: 'asc' }],
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            productTags: true,
            blogTags: true,
          },
        },
      },
    });
  },

  async upsertBySlug({ slug, name }) {
    return prisma.tag.upsert({
      where: { slug },
      update: {
        name,
      },
      create: {
        name,
        slug,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            productTags: true,
            blogTags: true,
          },
        },
      },
    });
  },

  async upsertMany(values) {
    return prisma.$transaction(values.map((value) => this.upsertBySlug(value)));
  },

  findById(id, tx = prisma) {
    return tx.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            productTags: true,
            blogTags: true,
          },
        },
      },
    });
  },

  findBySlug(slug, tx = prisma) {
    return tx.tag.findUnique({
      where: { slug },
      include: {
        _count: {
          select: {
            productTags: true,
            blogTags: true,
          },
        },
      },
    });
  },
};
