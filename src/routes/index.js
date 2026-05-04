/**
 * Main API router.
 * Additional domain routers will be mounted here in future layers.
 */
import { Router } from 'express';
import { blogRouter } from './blog.routes.js';
import { systemController } from '../controllers/system.controller.js';
import { authRouter } from './auth.routes.js';
import { mediaRouter } from './media.routes.js';
import { newsletterRouter } from './newsletter.routes.js';
import { orderRouter } from './order.routes.js';
import { paymentRouter } from './payment.routes.js';
import { productRouter } from './product.routes.js';
import { publicRouter } from './public.routes.js';
import { socialShareRouter } from './social-share.routes.js';
import { tagRouter } from './tag.routes.js';
import { userRouter } from './user.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', systemController.health);
apiRouter.get('/ready', systemController.ready);
apiRouter.use('/auth', authRouter);
apiRouter.use('/blog-posts', blogRouter);
apiRouter.use('/media', mediaRouter);
apiRouter.use('/newsletter', newsletterRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/public', publicRouter);
apiRouter.use('/social-shares', socialShareRouter);
apiRouter.use('/tags', tagRouter);
apiRouter.use('/users', userRouter);
