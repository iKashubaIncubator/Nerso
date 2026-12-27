import { envConfigModule } from '@app/config';
import { DatabaseModule } from '@app/database';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthController } from './api/auth.controller.js';
import { PingHandler } from './application/use-cases/ping.handler.js';
import { SignInHandler } from './application/use-cases/sign-in.handler.js';
import { VerifyTokenHandler } from './application/use-cases/verify-token.handler.js';
import { envSchema } from './config/env.js';
import { AuthRepository } from './infrastructure/auth.repository.js';

const handlers = [PingHandler, SignInHandler, VerifyTokenHandler];

@Module({
  imports: [envConfigModule(envSchema), CqrsModule, DatabaseModule],
  controllers: [AuthController],
  providers: [...handlers, AuthRepository],
})
export class AuthModule {}
