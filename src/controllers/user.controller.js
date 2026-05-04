import { createUserSchema, updateUserSchema } from '../schemas/auth.schema.js';
import { userService } from '../services/user.service.js';

export const userController = {
  async list(req, res) {
    const users = await userService.listUsers();

    return res.status(200).json({
      ok: true,
      data: users,
    });
  },

  async create(req, res) {
    const payload = createUserSchema.parse(req.body);
    const user = await userService.createUser(payload);

    return res.status(201).json({
      ok: true,
      data: user,
    });
  },

  async update(req, res) {
    const payload = updateUserSchema.parse(req.body);
    const userId = Number(req.params.userId);
    const user = await userService.updateUser(userId, payload);

    return res.status(200).json({
      ok: true,
      data: user,
    });
  },
};
