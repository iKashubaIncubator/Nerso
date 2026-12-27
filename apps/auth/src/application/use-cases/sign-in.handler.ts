import { ErrorCode, type SignInResponse } from '@app/contracts';
import { AppError } from '@app/core';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

export class SignInCommand {
  constructor(
    readonly email: string,
    readonly password: string,
  ) {}
}

/**
 * PLACEHOLDER. Not implemented on purpose: a stub that "signs in" anyone would be an open
 * door. When implementing, follow the `nestjs-auth` skill (async, timing-safe password
 * check; the same error for an unknown email and a wrong password).
 */
@CommandHandler(SignInCommand)
export class SignInHandler implements ICommandHandler<
  SignInCommand,
  SignInResponse
> {
  execute(_command: SignInCommand): Promise<SignInResponse> {
    return Promise.reject(
      new AppError(ErrorCode.NotImplemented, 'Sign-in is not implemented yet'),
    );
  }
}
