import { ErrorCode } from './error-codes.js';

/** HTTP status of each error code. A code without a status does not compile. */
export const ERROR_HTTP_STATUS: Record<ErrorCode, number> = {
  [ErrorCode.BadRequest]: 400,
  [ErrorCode.ValidationError]: 400,
  [ErrorCode.Unauthorized]: 401,
  [ErrorCode.Forbidden]: 403,
  [ErrorCode.NotFound]: 404,
  [ErrorCode.Conflict]: 409,
  [ErrorCode.PayloadTooLarge]: 413,
  [ErrorCode.UnsupportedMediaType]: 415,
  [ErrorCode.TooManyRequests]: 429,
  [ErrorCode.InternalError]: 500,
  [ErrorCode.ServiceUnavailable]: 503,
  [ErrorCode.NotImplemented]: 501,

  [ErrorCode.UserNotFound]: 404,
  [ErrorCode.EmailAlreadyInUse]: 409,

  [ErrorCode.FilesServiceTimeout]: 504,
  [ErrorCode.FilesServiceUnavailable]: 503,

  [ErrorCode.AuthServiceTimeout]: 504,
  [ErrorCode.AuthServiceUnavailable]: 503,
};
