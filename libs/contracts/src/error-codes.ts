/**
 * Every error code the backend can return, in one place. Clients branch on these values,
 * so renaming one is a breaking change. HTTP statuses are assigned in `error-statuses.ts`.
 */
export const ErrorCode = {
  // Generic
  BadRequest: 'BAD_REQUEST',
  ValidationError: 'VALIDATION_ERROR',
  Unauthorized: 'UNAUTHORIZED',
  Forbidden: 'FORBIDDEN',
  NotFound: 'NOT_FOUND',
  Conflict: 'CONFLICT',
  PayloadTooLarge: 'PAYLOAD_TOO_LARGE',
  UnsupportedMediaType: 'UNSUPPORTED_MEDIA_TYPE',
  TooManyRequests: 'TOO_MANY_REQUESTS',
  InternalError: 'INTERNAL_ERROR',
  ServiceUnavailable: 'SERVICE_UNAVAILABLE',
  NotImplemented: 'NOT_IMPLEMENTED',

  // Users
  UserNotFound: 'USER_NOT_FOUND',
  EmailAlreadyInUse: 'EMAIL_ALREADY_IN_USE',

  // Files service
  FilesServiceTimeout: 'FILES_SERVICE_TIMEOUT',
  FilesServiceUnavailable: 'FILES_SERVICE_UNAVAILABLE',

  // Auth service
  AuthServiceTimeout: 'AUTH_SERVICE_TIMEOUT',
  AuthServiceUnavailable: 'AUTH_SERVICE_UNAVAILABLE',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
