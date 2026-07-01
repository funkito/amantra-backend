import { AppError } from '../lib/app-error.js';
import { publicRepository } from '../repositories/public.repository.js';

function extractExcerpt(content) {
  if (!content || typeof content !== 'object') {
    return '';
  }

  if (typeof content.excerpt === 'string') {
    return content.excerpt;
  }

  if (Array.isArray(content.blocks)) {
    const paragraph = content.blocks.find(
      (block) => block?.type === 'paragraph' && typeof block?.data?.text === 'string'
    );

    if (paragraph) {
      return paragraph.data.text;
    }
  }

  return '';
}

function extractCoverImage(content) {
  if (!content || typeof content !== 'object') {
    return null;
  }

  return typeof content.coverImage === 'string' ? content.coverImage : null;
}

function mapPublicProduct(product) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: Number(product.price),
    stock: product.stock,
    slug: product.slug,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    images: product.images,
    tags: product.productTags.map((item) => item.tag),
  };
}

function sanitizePublicBlogContent(content) {
  if (!content || typeof content !== 'object' || content.accessType !== 'PAID_WORKSHOP') {
    return content;
  }

  const {
    body: _body,
    blocks: _blocks,
    videoUrl: _videoUrl,
    ...publicContent
  } = content;

  return {
    ...publicContent,
    body: '',
    blocks: [],
  };
}

function mapPublicBlogPost(post) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    content: sanitizePublicBlogContent(post.content),
    excerpt: extractExcerpt(post.content),
    coverImage: extractCoverImage(post.content),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    tags: post.blogTags.map((item) => item.tag),
    relatedProducts: post.blogProducts.map((item) => ({
      id: item.product.id,
      title: item.product.title,
      slug: item.product.slug,
      price: Number(item.product.price),
    })),
  };
}

export const publicService = {
  async listProducts(query) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const where = {
      ...(query.query
        ? {
            OR: [
              { title: { contains: query.query } },
              { description: { contains: query.query } },
              { slug: { contains: query.query } },
              {
                productTags: {
                  some: {
                    tag: {
                      name: { contains: query.query },
                    },
                  },
                },
              },
            ],
          }
        : {}),
      ...(query.tags.length
        ? {
            productTags: {
              some: {
                tag: {
                  slug: {
                    in: query.tags,
                  },
                },
              },
            },
          }
        : {}),
    };

    const [result, availableTags] = await Promise.all([
      publicRepository.listPublishedProducts({ where, skip, take: limit }),
      publicRepository.listProductTags(),
    ]);

    return {
      items: result.items.map(mapPublicProduct),
      availableTags,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },

  async getProductBySlug(slug) {
    const product = await publicRepository.findPublishedProductBySlug(slug);

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const tagSlugs = product.productTags.map((item) => item.tag.slug);
    const [relatedProducts, relatedPosts] = await Promise.all([
      publicRepository.findRelatedProducts({ productId: product.id, tagSlugs, limit: 4 }),
      publicRepository.findRelatedBlogPosts({ blogId: 0, tagSlugs, limit: 3 }),
    ]);

    return {
      ...mapPublicProduct(product),
      relatedProducts: relatedProducts.map(mapPublicProduct),
      relatedPosts: relatedPosts.map(mapPublicBlogPost),
    };
  },

  async listBlogPosts(query) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const where = {
      ...(query.query
        ? {
            OR: [
              { title: { contains: query.query } },
              { slug: { contains: query.query } },
              {
                blogTags: {
                  some: {
                    tag: {
                      name: { contains: query.query },
                    },
                  },
                },
              },
            ],
          }
        : {}),
      ...(query.tags.length
        ? {
            blogTags: {
              some: {
                tag: {
                  slug: {
                    in: query.tags,
                  },
                },
              },
            },
          }
        : {}),
    };

    const [result, availableTags] = await Promise.all([
      publicRepository.listPublishedBlogPosts({ where, skip, take: limit }),
      publicRepository.listBlogTags(),
    ]);

    return {
      items: result.items.map(mapPublicBlogPost),
      availableTags,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },

  async getBlogPostBySlug(slug) {
    const post = await publicRepository.findPublishedBlogPostBySlug(slug);

    if (!post) {
      throw new AppError('Blog post not found', 404);
    }

    const tagSlugs = post.blogTags.map((item) => item.tag.slug);
    const [relatedProducts, relatedPosts] = await Promise.all([
      publicRepository.findRelatedProducts({ productId: 0, tagSlugs, limit: 4 }),
      publicRepository.findRelatedBlogPosts({ blogId: post.id, tagSlugs, limit: 3 }),
    ]);

    return {
      ...mapPublicBlogPost(post),
      relatedProducts: relatedProducts.map(mapPublicProduct),
      relatedPosts: relatedPosts.map(mapPublicBlogPost),
    };
  },
};
