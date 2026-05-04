import { createOrderSchema, listOrdersQuerySchema, updateOrderStatusSchema } from '../schemas/order.schema.js';
import { orderService } from '../services/order.service.js';

export const orderController = {
  async create(req, res) {
    const payload = createOrderSchema.parse(req.body);
    const order = await orderService.createOrder(payload, req.user);

    return res.status(201).json({
      ok: true,
      data: order,
    });
  },

  async list(req, res) {
    const query = listOrdersQuerySchema.parse(req.query);
    const result = await orderService.listOrders(query, req.user);

    return res.status(200).json({
      ok: true,
      data: result.items,
      meta: result.pagination,
    });
  },

  async detail(req, res) {
    const orderId = Number(req.params.orderId);
    const order = await orderService.getOrderById(orderId, req.user);

    return res.status(200).json({
      ok: true,
      data: order,
    });
  },

  async updateStatus(req, res) {
    const orderId = Number(req.params.orderId);
    const payload = updateOrderStatusSchema.parse(req.body);
    const order = await orderService.updateOrderStatus(orderId, payload);

    return res.status(200).json({
      ok: true,
      data: order,
    });
  },
};
