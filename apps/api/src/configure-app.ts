import {
  CORRELATION_ID_HEADER,
  correlationIdMiddleware,
  HttpExceptionFilter,
  SchemaValidationPipe,
} from '@app/core';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Global HTTP setup. `main.ts` and e2e tests share it, so tests see what clients see. */
export const configureApp = <T extends INestApplication>(app: T): T => {
  app.use(correlationIdMiddleware);
  app.enableCors({
    origin: app.get(ConfigService).getOrThrow<string[]>('CORS_ORIGINS'),
    exposedHeaders: [CORRELATION_ID_HEADER],
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new SchemaValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  return app;
};
