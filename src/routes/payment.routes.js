import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const paymentRouter = Router();

paymentRouter.post(
  '/bold/link',
  asyncHandler(authenticateMiddleware),
  requireRole('admin', 'editor'),
  asyncHandler(paymentController.createBoldPaymentLink)
);

paymentRouter.post('/bold/webhook', asyncHandler(paymentController.handleBoldWebhook));
