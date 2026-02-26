import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { env } from '@config/env';
import { logger } from '@config/logger';

let sdk: NodeSDK | undefined;

export const initTelemetry = async (): Promise<void> => {
  if (!env.OTEL_EXPORTER_OTLP_ENDPOINT) {
    logger.info('OpenTelemetry exporter endpoint not configured; telemetry disabled.');
    return;
  }

  sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter({
      url: env.OTEL_EXPORTER_OTLP_ENDPOINT
    }),
    instrumentations: [getNodeAutoInstrumentations()]
  });

  await sdk.start();
};

export const shutdownTelemetry = async (): Promise<void> => {
  if (sdk) {
    await sdk.shutdown();
  }
};
