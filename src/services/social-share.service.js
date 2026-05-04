import { prisma } from '../config/prisma.js';
import { AppError } from '../lib/app-error.js';
import { socialShareRepository } from '../repositories/social-share.repository.js';

function mapSocialShare(share) {
  return {
    id: share.id,
    platform: share.platform,
    linkUsed: share.linkUsed,
    sharedAt: share.sharedAt,
    product: share.product,
    adminUser: share.adminUser,
  };
}

export const socialShareService = {
  async createShare(payload, actor) {
    const product = await prisma.product.findUnique({
      where: { id: payload.productId },
      select: {
        id: true,
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const share = await socialShareRepository.create({
      productId: payload.productId,
      adminUserId: actor.id,
      platform: payload.platform,
      ...(payload.linkUsed ? { linkUsed: payload.linkUsed } : {}),
    });

    return mapSocialShare(share);
  },

  async listShares(query) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;
    const where = {
      ...(query.productId ? { productId: query.productId } : {}),
      ...(query.platform ? { platform: query.platform } : {}),
    };

    const result = await socialShareRepository.list({ where, skip, take: limit });

    return {
      items: result.items.map(mapSocialShare),
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },
};
