import { randomUUID } from 'node:crypto';

// Travels inside the payload, so it works the same over TCP, RabbitMQ and Kafka.
// Handlers never see it: `z.object()` strips unknown keys.
const FIELD = 'correlationId';

export const withCorrelationId = (payload: object, correlationId?: string) => ({
  ...payload,
  [FIELD]: correlationId ?? randomUUID(),
});

export const readCorrelationId = (data: unknown): string => {
  const id =
    typeof data === 'object' && data !== null && FIELD in data
      ? data[FIELD]
      : undefined;
  return typeof id === 'string' && id.length <= 128 ? id : randomUUID();
};
