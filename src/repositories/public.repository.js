import { prisma } from '../config/prisma.js';

const publicProductSelect = {
  id: true,
  title: true,
  description: true,
  price: true,
  stock: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
  images: {
    orderBy: [{ isPrimary: 'desc' }, { orderIndex: 'asc' }, { id: 'asc' }],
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

const publicBlogSelect = {
  id: true,
  title: true,
  slug: true,
  content: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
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
          price: true,
        },
      },
    },
  },
};

export const publicRepository = {
  async listPublishedProducts({ where, skip, take }) {
    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where: {
          status: 'published',
          ...where,
        },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        select: publicProductSelect,
      }),
      prisma.product.count({
        where: {
          status: 'published',
          ...where,
        },
      }),
    ]);

    return { items, total };
  },

  findPublishedProductBySlug(slug) {
    return prisma.product.findFirst({
      where: {
        slug,
        status: 'published',
      },
      select: publicProductSelect,
    });
  },

  findRelatedProducts({ productId, tagSlugs, limit }) {
    return prisma.product.findMany({
      where: {
        id: {
          not: productId,
        },
        status: 'published',
        ...(tagSlugs.length
          ? {
              productTags: {
                some: {
                  tag: {
                    slug: {
                      in: tagSlugs,
                    },
                  },
                },
              },
            }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }],
      take: limit,
      select: publicProductSelect,
    });
  },

  listProductTags() {
    return prisma.tag.findMany({
      where: {
        productTags: {
          some: {
            product: {
              status: 'published',
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });
  },

  async listPublishedBlogPosts({ where, skip, take }) {
    const [items, total] = await Promise.all([
      prisma.blogPost.findMany({
        where: {
          status: 'published',
          ...where,
        },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        select: publicBlogSelect,
      }),
      prisma.blogPost.count({
        where: {
          status: 'published',
          ...where,
        },
      }),
    ]);

    return { items, total };
  },

  findPublishedBlogPostBySlug(slug) {
    return prisma.blogPost.findFirst({
      where: {
        slug,
        status: 'published',
      },
      select: publicBlogSelect,
    });
  },

  findRelatedBlogPosts({ blogId, tagSlugs, limit }) {
    return prisma.blogPost.findMany({
      where: {
        id: {
          not: blogId,
        },
        status: 'published',
        ...(tagSlugs.length
          ? {
              blogTags: {
                some: {
                  tag: {
                    slug: {
                      in: tagSlugs,
                    },
                  },
                },
              },
            }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }],
      take: limit,
      select: publicBlogSelect,
    });
  },

  listBlogTags() {
    return prisma.tag.findMany({
      where: {
        blogTags: {
          some: {
            blogPost: {
              status: 'published',
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });
  },
};
