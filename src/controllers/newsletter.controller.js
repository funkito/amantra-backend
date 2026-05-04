import { listNewsletterSubscribersQuerySchema, subscribeNewsletterSchema } from '../schemas/newsletter.schema.js';
import { newsletterService } from '../services/newsletter.service.js';

export const newsletterController = {
  async subscribe(req, res) {
    const payload = subscribeNewsletterSchema.parse(req.body);
    const subscriber = await newsletterService.subscribe(payload);

    return res.status(201).json({
      ok: true,
      data: subscriber,
    });
  },

  async list(req, res) {
    const query = listNewsletterSubscribersQuerySchema.parse(req.query);
    const result = await newsletterService.listSubscribers(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      meta: result.pagination,
    });
  },
};
