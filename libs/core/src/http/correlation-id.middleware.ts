import { runWithCorrelationId } from '@app/logger';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

export const CORRELATION_ID_HEADER = 'X-Correlation-Id';

const logger = new Logger('HTTP');

/** Must be registered first, so that every later step, body parsing included, has the id. */
export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const correlationId = randomUUID();
  const startedAt = performance.now();
  const path = req.originalUrl.split('?')[0]; // the query string may hold personal data

  res.setHeader(CORRELATION_ID_HEADER, correlationId);
  res.on('finish', () =>
    runWithCorrelationId(correlationId, () =>
      logger.log(
        `${req.method} ${path} ${res.statusCode} ${Math.round(performance.now() - startedAt)}ms`,
      ),
    ),
  );
  runWithCorrelationId(correlationId, next);
}
