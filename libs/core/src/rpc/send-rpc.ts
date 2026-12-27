import { ErrorCode, type RpcErrorPayload } from '@app/contracts';
import { getCorrelationId } from '@app/logger';
import type { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout, TimeoutError } from 'rxjs';
import { AppError } from '../errors/app-error.js';
import { withCorrelationId } from './rpc-correlation.js';

export type SendRpcOptions = {
  timeoutMs: number;
  /** Codes to fail with when the service itself did not answer. */
  timeoutCode: ErrorCode;
  unavailableCode: ErrorCode;
};

/** Request/response call to a microservice. Every failure is an AppError. */
export const sendRpc = <TResponse>(
  client: ClientProxy,
  pattern: string,
  payload: object,
  options: SendRpcOptions,
): Promise<TResponse> =>
  firstValueFrom(
    client
      .send<TResponse>(pattern, withCorrelationId(payload, getCorrelationId()))
      .pipe(
        timeout(options.timeoutMs),
        catchError((error: unknown) => {
          throw toAppError(error, options);
        }),
      ),
  );

const toAppError = (error: unknown, options: SendRpcOptions): AppError => {
  if (error instanceof TimeoutError) {
    return new AppError(options.timeoutCode, 'Service did not respond in time');
  }
  // Errors sent by the service arrive as plain objects; an Error comes from the connection.
  if (error instanceof Error) {
    return new AppError(options.unavailableCode, 'Service is unavailable', {
      cause: error,
    });
  }
  if (isRpcErrorPayload(error)) {
    return new AppError(error.code, error.message, { errors: error.errors });
  }
  return new AppError(ErrorCode.InternalError, 'Internal server error', {
    cause: error,
  });
};

const KNOWN_CODES = new Set<unknown>(Object.values(ErrorCode));

const isRpcErrorPayload = (error: unknown): error is RpcErrorPayload =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  KNOWN_CODES.has(error.code) &&
  'message' in error &&
  typeof error.message === 'string' &&
  'errors' in error &&
  Array.isArray(error.errors);
