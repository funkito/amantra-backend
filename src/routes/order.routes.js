import { Router } from 'express';
import { orderController } from '../controllers/order.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const orderRouter = Router();

orderRouter.use(asyncHandler(authenticateMiddleware));

orderRouter.get('/', asyncHandler(orderController.list));
orderRouter.get('/:orderId', asyncHandler(orderController.detail));
orderRouter.post('/', requireRole('admin', 'editor', 'customer'), asyncHandler(orderController.create));
orderRouter.patch('/:orderId/status', requireRole('admin', 'editor'), asyncHandler(orderController.updateStatus));
