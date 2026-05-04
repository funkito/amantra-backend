import { Router } from 'express';
import { blogController } from '../controllers/blog.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const blogRouter = Router();

blogRouter.use(asyncHandler(authenticateMiddleware));
blogRouter.use(requireRole('admin', 'editor'));

blogRouter.get('/', asyncHandler(blogController.list));
blogRouter.get('/:blogId', asyncHandler(blogController.detail));
blogRouter.post('/', asyncHandler(blogController.create));
blogRouter.patch('/:blogId', asyncHandler(blogController.update));
blogRouter.delete('/:blogId', asyncHandler(blogController.remove));
