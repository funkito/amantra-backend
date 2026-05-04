import { Router } from 'express';
import { tagController } from '../controllers/tag.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const tagRouter = Router();

tagRouter.use(asyncHandler(authenticateMiddleware));
tagRouter.use(requireRole('admin', 'editor'));

tagRouter.get('/', asyncHandler(tagController.search));
tagRouter.post('/upsert', asyncHandler(tagController.upsert));
tagRouter.post('/bulk-upsert', asyncHandler(tagController.upsertMany));
tagRouter.patch('/:tagId', asyncHandler(tagController.update));
tagRouter.delete('/:tagId', asyncHandler(tagController.remove));
