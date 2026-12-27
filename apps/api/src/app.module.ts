import { envConfigModule } from '@app/config';
import { Module } from '@nestjs/common';
import { envSchema } from './config/env.js';
import { AuthGatewayModule } from './auth/auth-gateway.module.js';
import { FilesGatewayModule } from './files/files-gateway.module.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    envConfigModule(envSchema),
    UsersModule,
    FilesGatewayModule,
    AuthGatewayModule,
    HealthModule,
  ],
})
export class AppModule {}
