import { ErrorCode, type RpcErrorPayload } from '@app/contracts';
import { runWithCorrelationId } from '@app/logger';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  Logger,
} from '@nestjs/common';
import { type Observable, throwError } from 'rxjs';
import { AppError } from '../errors/app-error.js';
import { readCorrelationId } from './rpc-correlation.js';

/** Sends errors to the calling service as `RpcErrorPayload`; `sendRpc` turns them back into AppError. */
@Catch()
export class RpcExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(RpcExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): Observable<never> {
    if (exception instanceof AppError) {
      const { code, message, errors } = exception;
      return fail({ code, message, errors });
    }

    // Filters run outside the interceptor's context, so restore the id for the log line.
    runWithCorrelationId(readCorrelationId(host.switchToRpc().getData()), () =>
      this.logger.error(exception),
    );
    return fail({
      code: ErrorCode.InternalError,
      message: 'Internal server error',
      errors: [],
    });
  }
}

const fail = (payload: RpcErrorPayload) => throwError(() => payload);
