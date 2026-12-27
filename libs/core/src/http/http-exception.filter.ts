import {
  ERROR_HTTP_STATUS,
  ErrorCode,
  type ErrorResponse,
  type RpcErrorPayload,
} from '@app/contracts';
import { getCorrelationId } from '@app/logger';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { AppError } from '../errors/app-error.js';

type FrameworkError = Omit<RpcErrorPayload, 'errors'>;

// Errors raised by Nest, guards and Express, by status. Their own messages are not forwarded:
// they can quote the input ("Unexpected token 'x', ...", "Cannot GET /...").
const FRAMEWORK_ERRORS: Record<number, FrameworkError> = {
  400: { code: ErrorCode.BadRequest, message: 'Bad request' },
  401: { code: ErrorCode.Unauthorized, message: 'Unauthorized' },
  403: { code: ErrorCode.Forbidden, message: 'Forbidden' },
  404: { code: ErrorCode.NotFound, message: 'Not found' },
  409: { code: ErrorCode.Conflict, message: 'Conflict' },
  413: { code: ErrorCode.PayloadTooLarge, message: 'Payload too large' },
  415: {
    code: ErrorCode.UnsupportedMediaType,
    message: 'Unsupported media type',
  },
  429: { code: ErrorCode.TooManyRequests, message: 'Too many requests' },
  503: { code: ErrorCode.ServiceUnavailable, message: 'Service unavailable' },
};
const INTERNAL_ERROR: FrameworkError = {
  code: ErrorCode.InternalError,
  message: 'Internal server error',
};

/** The only place that turns errors into HTTP responses. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const { status, code, message, errors } = this.resolve(exception);

    if (status >= 500) this.logger.error(exception);
    if (res.headersSent) {
      res.end();
      return;
    }

    const body: ErrorResponse = {
      code,
      message,
      errors,
      correlationId: getCorrelationId() ?? '',
    };
    res.status(status).json(body);
  }

  private resolve(exception: unknown): RpcErrorPayload & { status: number } {
    if (exception instanceof AppError) {
      const { code, message, errors } = exception;
      return { status: ERROR_HTTP_STATUS[code], code, message, errors };
    }

    const status = getFrameworkStatus(exception);
    const fallback = status < 500 ? FRAMEWORK_ERRORS[400] : INTERNAL_ERROR;
    return {
      status,
      ...(FRAMEWORK_ERRORS[status] ?? fallback),
      errors: [],
    };
  }
}

const getFrameworkStatus = (exception: unknown): number => {
  if (exception instanceof HttpException) return exception.getStatus();
  // `http-errors` thrown by Express middleware such as the body parser. `expose` tells them
  // apart from SDK errors, whose statusCode describes someone else's response.
  if (
    exception instanceof Error &&
    'expose' in exception &&
    exception.expose === true &&
    'statusCode' in exception &&
    typeof exception.statusCode === 'number'
  ) {
    return exception.statusCode;
  }
  return 500;
};
