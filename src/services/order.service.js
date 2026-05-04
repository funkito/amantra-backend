import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../lib/app-error.js';
import { orderRepository } from '../repositories/order.repository.js';

function buildOrderResponse(order) {
  return {
    id: order.id,
    total: Number(order.total),
    status: order.status,
    paymentProvider: order.paymentProvider,
    paymentMethod: order.paymentMethod,
    paymentReference: order.paymentReference,
    paymentLink: order.paymentLink,
    boldTransactionId: order.boldTransactionId,
    paymentPayload: order.paymentPayload,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    user: order.user,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      priceAtPurchase: Number(item.priceAtPurchase),
      product: item.product,
    })),
  };
}

async function loadProductsForOrder(tx, items) {
  const productIds = Array.from(new Set(items.map((item) => item.productId)));
  const products = await tx.product.findMany({
    where: {
      id: {
        in: productIds,
      },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      stock: true,
      status: true,
    },
  });

  if (products.length !== productIds.length) {
    throw new AppError('One or more products do not exist', 400);
  }

  const productMap = new Map(products.map((product) => [product.id, product]));

  return items.map((item) => {
    const product = productMap.get(item.productId);

    if (!product) {
      throw new AppError('One or more products do not exist', 400);
    }

    if (product.status !== 'published') {
      throw new AppError(`Product "${product.title}" is not available for sale`, 400);
    }

    if (product.stock < item.quantity) {
      throw new AppError(`Not enough stock for "${product.title}"`, 400);
    }

    return {
      product,
      quantity: item.quantity,
    };
  });
}

export const orderService = {
  async createOrder(payload, actor) {
    return prisma.$transaction(async (tx) => {
      const preparedItems = await loadProductsForOrder(tx, payload.items);

      const total = preparedItems.reduce(
        (sum, item) => sum + Number(item.product.price) * item.quantity,
        0
      );

      const createdOrder = await tx.order.create({
        data: {
          userId: actor.id,
          total: new Prisma.Decimal(total.toFixed(2)),
          status: 'pending',
          paymentMethod: payload.paymentMethod || null,
          paymentLink: payload.paymentLink || null,
          boldTransactionId: payload.boldTransactionId || null,
          items: {
            create: preparedItems.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              priceAtPurchase: new Prisma.Decimal(Number(item.product.price).toFixed(2)),
            })),
          },
        },
      });

      for (const item of preparedItems) {
        await tx.product.update({
          where: { id: item.product.id },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      const reloaded = await orderRepository.findById(createdOrder.id, tx);
      return buildOrderResponse(reloaded);
    });
  },

  async listOrders(query, actor) {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(actor.role === 'customer' ? { userId: actor.id } : {}),
      ...(actor.role !== 'customer' && query.userId ? { userId: query.userId } : {}),
    };

    const result = await orderRepository.list({ where, skip, take: limit });

    return {
      items: result.items.map(buildOrderResponse),
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  },

  async getOrderById(orderId, actor) {
    const order = await orderRepository.findById(orderId);

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (actor.role === 'customer' && order.user.id !== actor.id) {
      throw new AppError('You do not have permission to view this order', 403);
    }

    return buildOrderResponse(order);
  },

  async updateOrderStatus(orderId, payload) {
    return prisma.$transaction(async (tx) => {
      const current = await orderRepository.findById(orderId, tx);

      if (!current) {
        throw new AppError('Order not found', 404);
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status: payload.status,
          ...(payload.paymentMethod ? { paymentMethod: payload.paymentMethod } : {}),
          ...(typeof payload.paymentLink === 'string' ? { paymentLink: payload.paymentLink || null } : {}),
          ...(typeof payload.boldTransactionId === 'string' ? { boldTransactionId: payload.boldTransactionId || null } : {}),
        },
      });

      if (current.status !== 'cancelled' && payload.status === 'cancelled') {
        for (const item of current.items) {
          await tx.product.update({
            where: { id: item.product.id },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }
      }

      const reloaded = await orderRepository.findById(updated.id, tx);
      return buildOrderResponse(reloaded);
    });
  },
};
