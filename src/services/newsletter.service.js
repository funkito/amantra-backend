import { newsletterRepository } from '../repositories/newsletter.repository.js';

function mapSubscriber(subscriber) {
  return {
    id: subscriber.id,
    email: subscriber.email,
    name: subscriber.name,
    source: subscriber.source,
    isActive: subscriber.isActive,
    metadata: subscriber.metadata,
    createdAt: subscriber.createdAt,
    updatedAt: subscriber.updatedAt,
  };
}

export const newsletterService = {
  async subscribe(payload) {
    const subscriber = await newsletterRepository.upsertSubscriber({
      email: payload.email.trim().toLowerCase(),
      ...(payload.name !== undefined ? { name: payload.name.trim() || null } : {}),
      ...(payload.source !== undefined ? { source: payload.source.trim() || null } : {}),
      ...(payload.metadata !== undefined ? { metadata: payload.metadata } : {}),
    });

    return mapSubscriber(subscriber);
  },

  async listSubscribers(query) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;
    const where = {
      ...(query.active !== undefined ? { isActive: query.active } : {}),
      ...(query.query
        ? {
            OR: [
              { email: { contains: query.query } },
              { name: { contains: query.query } },
              { source: { contains: query.query } },
            ],
          }
        : {}),
    };

    const result = await newsletterRepository.list({ where, skip, take: limit });

    return {
      items: result.items.map(mapSubscriber),
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },
};
