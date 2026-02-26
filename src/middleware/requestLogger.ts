import pinoHttp from 'pino-http';
import { logger } from '@config/logger';

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => (req as any).correlationId
});
