import { prisma } from '../config/prisma.js';

export const paymentRepository = {
  findOrderById(orderId, tx = prisma) {
    return tx.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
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
      },
    });
  },

  findOrderByPaymentReference(paymentReference, tx = prisma) {
    return tx.order.findUnique({
      where: { paymentReference },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                slug: true,
              },
            },
          },
        },
      },
    });
  },

  updateOrder(orderId, data, tx = prisma) {
    return tx.order.update({
      where: { id: orderId },
      data,
    });
  },

  async createWebhookEvent(data, tx = prisma) {
    return tx.webhookEvent.create({
      data,
    });
  },

  async updateWebhookEvent(id, data, tx = prisma) {
    return tx.webhookEvent.update({
      where: { id },
      data,
    });
  },

  findWebhookEventByIdempotencyKey(idempotencyKey, tx = prisma) {
    return tx.webhookEvent.findUnique({
      where: { idempotencyKey },
    });
  },
};
