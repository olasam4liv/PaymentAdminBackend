import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { env } from '@config/env';
import { corsOptions } from '@config/cors';
import { rateLimiter } from '@config/rateLimit';
import { swaggerSpec } from '@config/swagger';
import { correlationId } from '@middleware/correlationId';
import { requestLogger } from '@middleware/requestLogger';
import { sanitize } from '@middleware/sanitize';
import { errorHandler } from '@middleware/errorHandler';
import { sendResponse } from '@utils/response';
import { prisma } from '@infra/prisma';
import { redisClient } from '@infra/redis';
import { metricsRegistry } from '@infra/metrics';
import authRoutes from '@modules/auth/routes';
import userRoutes from '@modules/users/routes';
import paymentRoutes from '@modules/payments/routes';
import transactionRoutes from '@modules/transactions/routes';

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  // Correlation ID must be set before request logging to unify traceability.
  app.use(correlationId);
  app.use(requestLogger);
  app.use(sanitize);
  app.use(rateLimiter);

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.get('/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      await redisClient.ping();
      return sendResponse(res, 200, { status: 'ok' });
    } catch {
      return sendResponse(res, 503, { status: 'degraded' });
    }
  });

  app.get('/metrics', async (_req, res) => {
    res.setHeader('Content-Type', metricsRegistry.contentType);
    res.end(await metricsRegistry.metrics());
  });

  app.use('/auth', authRoutes);
  app.use('/users', userRoutes);
  app.use('/payments', paymentRoutes);
  app.use('/transactions', transactionRoutes);

  app.use((_req, res) => sendResponse(res, 404, { message: 'Not found' }));

  app.use(errorHandler);

  app.set('port', env.PORT);
  return app;
};
