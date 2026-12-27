import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthClient } from '../infrastructure/auth.client.js';
import {
  signInInputSchema,
  type SignInInputModel,
} from './models/input/sign-in.input.js';

// PLACEHOLDER endpoints: they prove the API reaches the Auth service. Real logic comes later.
@Controller('auth')
export class AuthController {
  constructor(private readonly authClient: AuthClient) {}

  /** Deployment smoke test: Auth service reachable, and it reaches the shared database. */
  @Get('ping')
  ping() {
    return this.authClient.ping();
  }

  /** Answers 501 until sign-in is implemented. */
  @Post('sign-in')
  @HttpCode(200)
  signIn(@Body({ schema: signInInputSchema }) body: SignInInputModel) {
    return this.authClient.signIn(body);
  }
}
