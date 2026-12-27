import type { INestMicroservice } from '@nestjs/common';
import { SchemaValidationPipe } from '../validation/schema-validation.pipe.js';
import { RpcCorrelationInterceptor } from './rpc-correlation.interceptor.js';
import { RpcExceptionFilter } from './rpc-exception.filter.js';

/** Global setup of every microservice; `main.ts` and tests share it. */
export const configureMicroservice = <T extends INestMicroservice>(
  app: T,
): T => {
  app.useGlobalInterceptors(new RpcCorrelationInterceptor());
  app.useGlobalPipes(new SchemaValidationPipe());
  app.useGlobalFilters(new RpcExceptionFilter());
  return app;
};
