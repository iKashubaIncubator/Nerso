import { FILES_SERVICE } from '@app/contracts';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { FilesController } from './api/files.controller.js';
import { FilesClient } from './infrastructure/files.client.js';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: FILES_SERVICE,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: config.getOrThrow<string>('FILES_HOST'),
            port: config.getOrThrow<number>('FILES_PORT'),
          },
        }),
      },
    ]),
  ],
  controllers: [FilesController],
  providers: [FilesClient],
})
export class FilesGatewayModule {}
