import { Router } from 'express';
import { publicController } from '../controllers/public.controller.js';
import { asyncHandler } from '../lib/async-handler.js';

export const publicRouter = Router();

publicRouter.get('/products', asyncHandler(publicController.listProducts));
publicRouter.get('/products/:slug', asyncHandler(publicController.detailProduct));
publicRouter.get('/blog-posts', asyncHandler(publicController.listBlogPosts));
publicRouter.get('/blog-posts/:slug', asyncHandler(publicController.detailBlogPost));
