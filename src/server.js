/**
 * Process entrypoint.
 * Starts the HTTP server and performs graceful Prisma shutdown.
 */
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  console.log(`Amantra backend running on http://localhost:${env.PORT}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down Amantra backend...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
