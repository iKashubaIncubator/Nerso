import {
  AuthPattern,
  type AuthPingResponse,
  type SignInResponse,
  type VerifyTokenResponse,
} from '@app/contracts';
import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { z } from 'zod';
import { PingQuery } from '../application/use-cases/ping.handler.js';
import { SignInCommand } from '../application/use-cases/sign-in.handler.js';
import { VerifyTokenQuery } from '../application/use-cases/verify-token.handler.js';

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(128),
});
const verifyTokenSchema = z.object({ accessToken: z.string().min(1) });

// Transport layer only (the microservice counterpart of an HTTP controller).
@Controller()
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern(AuthPattern.Ping)
  ping(): Promise<AuthPingResponse> {
    return this.queryBus.execute(new PingQuery());
  }

  @MessagePattern(AuthPattern.SignIn)
  signIn(
    @Payload({ schema: signInSchema }) payload: z.infer<typeof signInSchema>,
  ): Promise<SignInResponse> {
    return this.commandBus.execute(
      new SignInCommand(payload.email, payload.password),
    );
  }

  @MessagePattern(AuthPattern.VerifyToken)
  verifyToken(
    @Payload({ schema: verifyTokenSchema })
    payload: z.infer<typeof verifyTokenSchema>,
  ): Promise<VerifyTokenResponse> {
    return this.queryBus.execute(new VerifyTokenQuery(payload.accessToken));
  }
}
