import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authenticateMiddleware } from '../middlewares/authenticate.js';
import { requireRole } from '../middlewares/require-role.js';

export const userRouter = Router();

userRouter.use(asyncHandler(authenticateMiddleware));
userRouter.use(requireRole('admin'));

userRouter.get('/', asyncHandler(userController.list));
userRouter.post('/', asyncHandler(userController.create));
userRouter.patch('/:userId', asyncHandler(userController.update));
