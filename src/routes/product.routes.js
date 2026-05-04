import { Router } from 'express';
import { productController } from '../controllers/product.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const productRouter = Router();

productRouter.use(asyncHandler(authenticateMiddleware));
productRouter.use(requireRole('admin', 'editor'));

productRouter.get('/', asyncHandler(productController.list));
productRouter.get('/:productId', asyncHandler(productController.detail));
productRouter.post('/', asyncHandler(productController.create));
productRouter.patch('/:productId', asyncHandler(productController.update));
productRouter.delete('/:productId', asyncHandler(productController.remove));
