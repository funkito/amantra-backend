import { loginSchema } from '../schemas/auth.schema.js';
import { authService } from '../services/auth.service.js';

export const authController = {
  async login(req, res) {
    const payload = loginSchema.parse(req.body);
    const result = await authService.login(payload);

    return res.status(200).json({
      ok: true,
      data: result,
    });
  },

  me(req, res) {
    return res.status(200).json({
      ok: true,
      data: req.user,
    });
  },
};
