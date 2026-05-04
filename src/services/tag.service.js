import { AppError } from '../lib/app-error.js';
import { prisma } from '../config/prisma.js';
import { normalizeWhitespace, slugify } from '../lib/slug.js';
import { tagRepository } from '../repositories/tag.repository.js';

function normalizeTagInput(name) {
  const normalizedName = normalizeWhitespace(name);
  const normalizedSlug = slugify(normalizedName);

  if (!normalizedSlug) {
    throw new AppError('Tag name does not contain valid characters', 400);
  }

  return {
    name: normalizedName,
    slug: normalizedSlug,
  };
}

export const tagService = {
  async searchTags(query, limit) {
    const normalizedQuery = normalizeWhitespace(query || '');
    return tagRepository.search(normalizedQuery, limit);
  },

  async upsertTag(name) {
    const normalized = normalizeTagInput(name);
    return tagRepository.upsertBySlug(normalized);
  },

  async upsertManyTags(names) {
    const normalizedValues = Array.from(
      new Map(names.map((name) => {
        const normalized = normalizeTagInput(name);
        return [normalized.slug, normalized];
      })).values()
    );

    return tagRepository.upsertMany(normalizedValues);
  },

  async updateTag(tagId, name) {
    const normalized = normalizeTagInput(name);

    return prisma.$transaction(async (tx) => {
      const current = await tagRepository.findById(tagId, tx);

      if (!current) {
        throw new AppError('Tag not found', 404);
      }

      const existing = await tagRepository.findBySlug(normalized.slug, tx);

      if (existing && existing.id !== tagId) {
        const [productLinks, blogLinks] = await Promise.all([
          tx.productTag.findMany({
            where: { tagId },
            select: { productId: true },
          }),
          tx.blogTag.findMany({
            where: { tagId },
            select: { blogId: true },
          }),
        ]);

        if (productLinks.length > 0) {
          await tx.productTag.createMany({
            data: productLinks.map((link) => ({
              productId: link.productId,
              tagId: existing.id,
            })),
            skipDuplicates: true,
          });
        }

        if (blogLinks.length > 0) {
          await tx.blogTag.createMany({
            data: blogLinks.map((link) => ({
              blogId: link.blogId,
              tagId: existing.id,
            })),
            skipDuplicates: true,
          });
        }

        await tx.productTag.deleteMany({ where: { tagId } });
        await tx.blogTag.deleteMany({ where: { tagId } });
        await tx.tag.delete({ where: { id: tagId } });

        return tagRepository.findById(existing.id, tx);
      }

      return tx.tag.update({
        where: { id: tagId },
        data: normalized,
        include: {
          _count: {
            select: {
              productTags: true,
              blogTags: true,
            },
          },
        },
      });
    });
  },

  async deleteTag(tagId) {
    return prisma.$transaction(async (tx) => {
      const current = await tagRepository.findById(tagId, tx);

      if (!current) {
        throw new AppError('Tag not found', 404);
      }

      await tx.productTag.deleteMany({ where: { tagId } });
      await tx.blogTag.deleteMany({ where: { tagId } });
      await tx.tag.delete({ where: { id: tagId } });
    });
  },
};
