import { Router } from 'express';
import { mediaController } from '../controllers/media.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';
import { uploadImagesMiddleware } from '../middlewares/upload-images.js';

export const mediaRouter = Router();

mediaRouter.use(asyncHandler(authenticateMiddleware));
mediaRouter.use(requireRole('admin', 'editor'));

mediaRouter.post('/images', uploadImagesMiddleware, asyncHandler(mediaController.uploadImages));
