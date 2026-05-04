/**
 * Repository layer for infrastructure checks.
 */
import { prisma } from '../config/prisma.js';

export const systemRepository = {
  async pingDatabase() {
    await prisma.$queryRawUnsafe('SELECT 1 AS ok');

    return {
      ok: true,
      provider: 'mariadb',
    };
  },
};
