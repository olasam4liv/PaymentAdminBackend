import { createApp } from './app';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { prisma } from '@infra/prisma';
import { redisClient } from '@infra/redis';
import { initTelemetry, shutdownTelemetry } from '@infra/telemetry';

const startServer = async () => {
  await initTelemetry();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`Server listening on ${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down');
    server.close(async () => {
      await prisma.$disconnect();
      await redisClient.quit();
      await shutdownTelemetry();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
