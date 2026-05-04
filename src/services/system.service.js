/**
 * System service. Keeps controller thin and orchestrates repository calls.
 */
import { systemRepository } from '../repositories/system.repository.js';
import { env } from '../config/env.js';

export const systemService = {
  getHealthPayload() {
    return {
      ok: true,
      service: 'amantra-backend',
      environment: env.NODE_ENV,
      layer: 'capa-2',
      timestamp: new Date().toISOString(),
    };
  },

  async getReadinessPayload() {
    const database = await systemRepository.pingDatabase();

    return {
      ok: database.ok,
      service: 'amantra-backend',
      dependencies: {
        database,
      },
      timestamp: new Date().toISOString(),
    };
  },
};
