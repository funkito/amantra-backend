/**
 * HTTP layer for system endpoints.
 */
import { systemService } from '../services/system.service.js';

export const systemController = {
  health(_req, res) {
    const payload = systemService.getHealthPayload();
    return res.status(200).json(payload);
  },

  async ready(_req, res) {
    const payload = await systemService.getReadinessPayload();
    return res.status(200).json(payload);
  },
};
