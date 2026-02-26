import client from 'prom-client';

client.collectDefaultMetrics();

export const metricsRegistry = client.register;
