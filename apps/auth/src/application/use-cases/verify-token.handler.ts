import { ErrorCode, type VerifyTokenResponse } from '@app/contracts';
import { AppError } from '@app/core';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

export class VerifyTokenQuery {
  constructor(readonly accessToken: string) {}
}

/** PLACEHOLDER. Meant to be called by the API's global auth guard to resolve a token to a user. */
@QueryHandler(VerifyTokenQuery)
export class VerifyTokenHandler implements IQueryHandler<
  VerifyTokenQuery,
  VerifyTokenResponse
> {
  execute(_query: VerifyTokenQuery): Promise<VerifyTokenResponse> {
    return Promise.reject(
      new AppError(
        ErrorCode.NotImplemented,
        'Token verification is not implemented yet',
      ),
    );
  }
}
