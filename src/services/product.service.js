import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../lib/app-error.js';
import { normalizeWhitespace, slugify } from '../lib/slug.js';
import { productRepository } from '../repositories/product.repository.js';

function buildProductResponse(product) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: Number(product.price),
    stock: product.stock,
    status: product.status,
    slug: product.slug,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      isPrimary: image.isPrimary,
      orderIndex: image.orderIndex,
    })),
    tags: product.productTags.map((item) => item.tag),
  };
}

function normalizeImages(images = []) {
  const normalized = images.map((image, index) => ({
    url: image.url.trim(),
    isPrimary: Boolean(image.isPrimary),
    orderIndex: Number.isInteger(image.orderIndex) ? image.orderIndex : index,
  }));

  if (normalized.length === 0) {
    return [];
  }

  if (!normalized.some((image) => image.isPrimary)) {
    normalized[0].isPrimary = true;
  }

  return normalized.map((image, index) => ({
    ...image,
    isPrimary: normalized.filter((candidate) => candidate.isPrimary).findIndex((candidate) => candidate.url === image.url && candidate.orderIndex === image.orderIndex) === 0
      ? image.isPrimary
      : false,
    orderIndex: index,
  }));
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

async function buildUniqueProductSlug(title, desiredSlug, excludeId, tx) {
  const baseSlug = slugify(desiredSlug || title);

  if (!baseSlug) {
    throw new AppError('Product title does not produce a valid slug', 400);
  }

  let candidate = baseSlug;
  let sequence = 2;

  while (true) {
    const existing = await productRepository.findBySlug(candidate, tx);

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

export const productService = {
  async listProducts(query) {
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.query
        ? {
            OR: [
              { title: { contains: query.query } },
              { description: { contains: query.query } },
              { slug: { contains: query.query } },
            ],
          }
        : {}),
    };

    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const result = await productRepository.list({ where, skip, take: limit });

    return {
      items: result.items.map(buildProductResponse),
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },

  async getProductById(productId) {
    const product = await productRepository.findById(productId);

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return buildProductResponse(product);
  },

  async createProduct(payload) {
    return prisma.$transaction(async (tx) => {
      const title = normalizeWhitespace(payload.title);
      const description = normalizeWhitespace(payload.description);
      const slug = await buildUniqueProductSlug(title, payload.slug, undefined, tx);
      const images = normalizeImages(payload.images);
      const tags = await upsertTags(tx, payload.tags);

      const product = await tx.product.create({
        data: {
          title,
          description,
          price: new Prisma.Decimal(payload.price),
          stock: payload.stock,
          status: payload.status,
          slug,
          images: images.length
            ? {
                create: images,
              }
            : undefined,
          productTags: tags.length
            ? {
                create: tags.map((tag) => ({
                  tagId: tag.id,
                })),
              }
            : undefined,
        },
      });

      const reloaded = await productRepository.findById(product.id, tx);
      return buildProductResponse(reloaded);
    });
  },

  async updateProduct(productId, payload) {
    return prisma.$transaction(async (tx) => {
      const current = await productRepository.findById(productId, tx);

      if (!current) {
        throw new AppError('Product not found', 404);
      }

      const nextTitle = payload.title ? normalizeWhitespace(payload.title) : current.title;
      const nextDescription = payload.description ? normalizeWhitespace(payload.description) : current.description;
      const nextSlug = payload.slug || payload.title ? await buildUniqueProductSlug(nextTitle, payload.slug, productId, tx) : current.slug;

      const nextImages = payload.images ? normalizeImages(payload.images) : null;
      const nextTags = payload.tags ? await upsertTags(tx, payload.tags) : null;

      await tx.product.update({
        where: { id: productId },
        data: {
          ...(payload.title ? { title: nextTitle } : {}),
          ...(payload.description ? { description: nextDescription } : {}),
          ...(typeof payload.price === 'number' ? { price: new Prisma.Decimal(payload.price) } : {}),
          ...(typeof payload.stock === 'number' ? { stock: payload.stock } : {}),
          ...(payload.status ? { status: payload.status } : {}),
          ...(nextSlug !== current.slug ? { slug: nextSlug } : {}),
        },
      });

      if (nextImages) {
        await tx.productImage.deleteMany({
          where: { productId },
        });

        if (nextImages.length > 0) {
          await tx.productImage.createMany({
            data: nextImages.map((image) => ({
              productId,
              url: image.url,
              isPrimary: image.isPrimary,
              orderIndex: image.orderIndex,
            })),
          });
        }
      }

      if (nextTags) {
        await tx.productTag.deleteMany({
          where: { productId },
        });

        if (nextTags.length > 0) {
          await tx.productTag.createMany({
            data: nextTags.map((tag) => ({
              productId,
              tagId: tag.id,
            })),
          });
        }
      }

      const reloaded = await productRepository.findById(productId, tx);
      return buildProductResponse(reloaded);
    });
  },

  async deleteProduct(productId) {
    return prisma.$transaction(async (tx) => {
      const current = await productRepository.findById(productId, tx);

      if (!current) {
        throw new AppError('Product not found', 404);
      }

      await tx.product.update({
        where: { id: productId },
        data: {
          status: 'unpublished',
        },
      });
    });
  },
};
