import {
  AUTH_SERVICE,
  AuthPattern,
  ErrorCode,
  type AuthPingResponse,
  type SignInRequest,
  type SignInResponse,
  type VerifyTokenRequest,
  type VerifyTokenResponse,
} from '@app/contracts';
import { sendRpc } from '@app/core';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// The only place in the API that knows the Auth microservice exists.
@Injectable()
export class AuthClient {
  constructor(@Inject(AUTH_SERVICE) private readonly client: ClientProxy) {}

  ping() {
    return this.send<AuthPingResponse>(AuthPattern.Ping, {});
  }

  signIn(payload: SignInRequest) {
    return this.send<SignInResponse>(AuthPattern.SignIn, payload);
  }

  verifyToken(accessToken: string) {
    const payload: VerifyTokenRequest = { accessToken };
    return this.send<VerifyTokenResponse>(AuthPattern.VerifyToken, payload);
  }

  private send<TResponse>(pattern: string, payload: object) {
    return sendRpc<TResponse>(this.client, pattern, payload, {
      timeoutMs: 5000,
      timeoutCode: ErrorCode.AuthServiceTimeout,
      unavailableCode: ErrorCode.AuthServiceUnavailable,
    });
  }
}
