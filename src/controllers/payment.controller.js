import { boldWebhookSchema, createBoldPaymentLinkSchema } from '../schemas/payment.schema.js';
import { paymentService } from '../services/payment.service.js';

export const paymentController = {
  async createBoldPaymentLink(req, res) {
    const payload = createBoldPaymentLinkSchema.parse(req.body);
    const result = await paymentService.createBoldPaymentLink(payload);

    return res.status(200).json({
      ok: true,
      data: result,
    });
  },

  async handleBoldWebhook(req, res) {
    const payload = boldWebhookSchema.parse(req.body);
    const signatureHeader =
      typeof req.headers['x-bold-signature'] === 'string'
        ? req.headers['x-bold-signature']
        : typeof req.headers['x-webhook-signature'] === 'string'
          ? req.headers['x-webhook-signature']
          : '';

    const result = await paymentService.processBoldWebhook(payload, signatureHeader, req.rawBody || '');

    return res.status(200).json({
      ok: true,
      data: result,
    });
  },
};
