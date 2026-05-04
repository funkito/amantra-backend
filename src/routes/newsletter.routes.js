import { Router } from 'express';
import { newsletterController } from '../controllers/newsletter.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const newsletterRouter = Router();

newsletterRouter.post('/subscribe', asyncHandler(newsletterController.subscribe));
newsletterRouter.get(
  '/',
  asyncHandler(authenticateMiddleware),
  requireRole('admin', 'editor'),
  asyncHandler(newsletterController.list)
);
