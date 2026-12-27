import { AUTH_SERVICE } from '@app/contracts';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './api/auth.controller.js';
import { AuthClient } from './infrastructure/auth.client.js';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: config.getOrThrow<string>('AUTH_HOST'),
            port: config.getOrThrow<number>('AUTH_PORT'),
          },
        }),
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthClient],
  // The future global guard will verify tokens through this client.
  exports: [AuthClient],
})
export class AuthGatewayModule {}
