import { configureMicroservice } from '@app/core';
import { JsonLogger } from '@app/logger';
import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { FilesModule } from './files.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    FilesModule,
    {
      logger: new JsonLogger('files'),
      transport: Transport.TCP,
      options: {
        host: process.env.FILES_HOST ?? '127.0.0.1',
        port: Number(process.env.FILES_PORT ?? 4001),
      },
    },
  );
  configureMicroservice(app);
  app.enableShutdownHooks();
  await app.listen();
}
await bootstrap();
