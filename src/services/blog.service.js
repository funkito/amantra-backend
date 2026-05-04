import { prisma } from '../config/prisma.js';
import { AppError } from '../lib/app-error.js';
import { normalizeWhitespace, slugify } from '../lib/slug.js';
import { blogRepository } from '../repositories/blog.repository.js';

function buildBlogResponse(post) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    content: post.content,
    status: post.status,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    tags: post.blogTags.map((item) => item.tag),
    relatedProducts: post.blogProducts.map((item) => item.product),
  };
}

function normalizeTagNames(tags = []) {
  return Array.from(
    new Map(
      tags.map((tag) => {
        const name = normalizeWhitespace(tag);
        const slug = slugify(name);
        return [slug, { name, slug }];
      })
    ).values()
  ).filter((tag) => tag.slug);
}

async function buildUniqueBlogSlug(title, desiredSlug, excludeId, tx) {
  const baseSlug = slugify(desiredSlug || title);

  if (!baseSlug) {
    throw new AppError('Blog title does not produce a valid slug', 400);
  }

  let candidate = baseSlug;
  let sequence = 2;

  while (true) {
    const existing = await blogRepository.findBySlug(candidate, tx);

    if (!existing || existing.id === excludeId) {
      return candidate;
    }

    candidate = `${baseSlug}-${sequence}`;
    sequence += 1;
  }
}

async function upsertTags(tx, tagNames) {
  const tags = normalizeTagNames(tagNames);

  if (tags.length === 0) {
    return [];
  }

  const createdTags = [];

  for (const tag of tags) {
    const storedTag = await tx.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    createdTags.push(storedTag);
  }

  return createdTags;
}

async function ensureProductsExist(tx, productIds) {
  if (!productIds || productIds.length === 0) {
    return [];
  }

  const uniqueIds = Array.from(new Set(productIds));
  const products = await tx.product.findMany({
    where: {
      id: {
        in: uniqueIds,
      },
    },
    select: {
      id: true,
    },
  });

  if (products.length !== uniqueIds.length) {
    throw new AppError('One or more related products do not exist', 400);
  }

  return uniqueIds;
}

export const blogService = {
  async listBlogPosts(query) {
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.query
        ? {
            OR: [
              { title: { contains: query.query } },
              { slug: { contains: query.query } },
            ],
          }
        : {}),
    };

    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const result = await blogRepository.list({ where, skip, take: limit });

    return {
      items: result.items.map(buildBlogResponse),
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },

  async getBlogPostById(blogId) {
    const post = await blogRepository.findById(blogId);

    if (!post) {
      throw new AppError('Blog post not found', 404);
    }

    return buildBlogResponse(post);
  },

  async createBlogPost(payload, actor) {
    return prisma.$transaction(async (tx) => {
      const title = normalizeWhitespace(payload.title);
      const slug = await buildUniqueBlogSlug(title, payload.slug, undefined, tx);
      const tags = await upsertTags(tx, payload.tags);
      const relatedProductIds = await ensureProductsExist(tx, payload.relatedProductIds);

      const created = await tx.blogPost.create({
        data: {
          title,
          slug,
          content: payload.content,
          status: payload.status,
          authorId: actor.id,
          blogTags: tags.length
            ? {
                create: tags.map((tag) => ({
                  tagId: tag.id,
                })),
              }
            : undefined,
          blogProducts: relatedProductIds.length
            ? {
                create: relatedProductIds.map((productId) => ({
                  productId,
                })),
              }
            : undefined,
        },
      });

      const reloaded = await blogRepository.findById(created.id, tx);
      return buildBlogResponse(reloaded);
    });
  },

  async updateBlogPost(blogId, payload) {
    return prisma.$transaction(async (tx) => {
      const current = await blogRepository.findById(blogId, tx);

      if (!current) {
        throw new AppError('Blog post not found', 404);
      }

      const nextTitle = payload.title ? normalizeWhitespace(payload.title) : current.title;
      const nextSlug = payload.slug || payload.title ? await buildUniqueBlogSlug(nextTitle, payload.slug, blogId, tx) : current.slug;
      const nextTags = payload.tags ? await upsertTags(tx, payload.tags) : null;
      const nextRelatedProductIds = payload.relatedProductIds ? await ensureProductsExist(tx, payload.relatedProductIds) : null;

      await tx.blogPost.update({
        where: { id: blogId },
        data: {
          ...(payload.title ? { title: nextTitle } : {}),
          ...(nextSlug !== current.slug ? { slug: nextSlug } : {}),
          ...(payload.content ? { content: payload.content } : {}),
          ...(payload.status ? { status: payload.status } : {}),
        },
      });

      if (nextTags) {
        await tx.blogTag.deleteMany({
          where: { blogId },
        });

        if (nextTags.length > 0) {
          await tx.blogTag.createMany({
            data: nextTags.map((tag) => ({
              blogId,
              tagId: tag.id,
            })),
          });
        }
      }

      if (nextRelatedProductIds) {
        await tx.blogProduct.deleteMany({
          where: { blogId },
        });

        if (nextRelatedProductIds.length > 0) {
          await tx.blogProduct.createMany({
            data: nextRelatedProductIds.map((productId) => ({
              blogId,
              productId,
            })),
          });
        }
      }

      const reloaded = await blogRepository.findById(blogId, tx);
      return buildBlogResponse(reloaded);
    });
  },

  async deleteBlogPost(blogId) {
    return prisma.$transaction(async (tx) => {
      const current = await blogRepository.findById(blogId, tx);

      if (!current) {
        throw new AppError('Blog post not found', 404);
      }

      await tx.blogTag.deleteMany({
        where: { blogId },
      });

      await tx.blogProduct.deleteMany({
        where: { blogId },
      });

      await tx.blogPost.delete({
        where: { id: blogId },
      });
    });
  },
};
