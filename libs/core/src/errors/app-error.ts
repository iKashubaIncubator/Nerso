import type { ErrorCode, FieldError } from '@app/contracts';

/**
 * The error application code throws. It knows nothing about HTTP or RPC: the filter at each
 * transport edge translates it. `cause` is only logged, never sent.
 */
export class AppError extends Error {
  override readonly name = 'AppError';

  constructor(
    readonly code: ErrorCode,
    message: string,
    options: { errors?: FieldError[]; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });
    this.errors = options.errors ?? [];
  }

  readonly errors: FieldError[];
}
