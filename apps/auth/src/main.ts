import { configureMicroservice } from '@app/core';
import { JsonLogger } from '@app/logger';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { AuthModule } from './auth.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      logger: new JsonLogger('auth'),
      transport: Transport.TCP,
      options: {
        host: process.env.AUTH_HOST ?? '127.0.0.1',
        port: Number(process.env.AUTH_PORT ?? 4002),
      },
    },
  );
  configureMicroservice(app);
  app.enableShutdownHooks();
  await app.listen();
}
await bootstrap();
