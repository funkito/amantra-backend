import { createSocialShareSchema, listSocialSharesQuerySchema } from '../schemas/social-share.schema.js';
import { socialShareService } from '../services/social-share.service.js';

export const socialShareController = {
  async create(req, res) {
    const payload = createSocialShareSchema.parse(req.body);
    const share = await socialShareService.createShare(payload, req.user);

    return res.status(201).json({
      ok: true,
      data: share,
    });
  },

  async list(req, res) {
    const query = listSocialSharesQuerySchema.parse(req.query);
    const result = await socialShareService.listShares(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      meta: result.pagination,
    });
  },
};
