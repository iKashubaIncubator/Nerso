import type { ErrorCode } from './error-codes.js';

/** Limits the client can use to build its own message. Never the entered value. */
export type FieldErrorParams = {
  minimum?: number | string;
  maximum?: number | string;
  format?: string;
};

export type FieldError = {
  /** Full path, e.g. `items[0].name`; the parameter name for path and query parameters. */
  field: string;
  /** Zod issue code in UPPER_SNAKE_CASE, e.g. `TOO_BIG`. */
  code: string;
  message: string;
  params?: FieldErrorParams;
};

/** What a microservice answers with instead of a result. */
export type RpcErrorPayload = {
  code: ErrorCode;
  message: string;
  errors: FieldError[];
};

/** Body of every HTTP error. `message` texts may change; the other fields are the contract. */
export type ErrorResponse = RpcErrorPayload & { correlationId: string };
