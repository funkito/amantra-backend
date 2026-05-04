import { Router } from 'express';
import { socialShareController } from '../controllers/social-share.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const socialShareRouter = Router();

socialShareRouter.post(
  '/',
  asyncHandler(authenticateMiddleware),
  requireRole('admin', 'editor'),
  asyncHandler(socialShareController.create)
);

socialShareRouter.get(
  '/',
  asyncHandler(authenticateMiddleware),
  requireRole('admin', 'editor'),
  asyncHandler(socialShareController.list)
);
