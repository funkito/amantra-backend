import { prisma } from '../config/prisma.js';

export const orderPublicSelect = {
  id: true,
  total: true,
  status: true,
  paymentProvider: true,
  paymentMethod: true,
  paymentReference: true,
  paymentLink: true,
  boldTransactionId: true,
  paymentPayload: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  items: {
    orderBy: [{ id: 'asc' }],
    select: {
      id: true,
      quantity: true,
      priceAtPurchase: true,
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

export const orderRepository = {
  findById(id, tx = prisma) {
    return tx.order.findUnique({
      where: { id },
      select: orderPublicSelect,
    });
  },

  async list({ where, skip, take }, tx = prisma) {
    const [items, total] = await Promise.all([
      tx.order.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        select: orderPublicSelect,
      }),
      tx.order.count({ where }),
    ]);

    return { items, total };
  },
};
