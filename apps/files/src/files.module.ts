import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { FilesController } from './api/files.controller.js';
import { CreateUploadUrlHandler } from './application/use-cases/create-upload-url.handler.js';
import { GetDownloadUrlHandler } from './application/use-cases/get-download-url.handler.js';
import { envSchema } from './config/env.js';
import { FileStorage } from './infrastructure/file-storage.js';
import { MockFileStorage } from './infrastructure/mock-file-storage.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    CqrsModule,
  ],
  controllers: [FilesController],
  providers: [
    CreateUploadUrlHandler,
    GetDownloadUrlHandler,
    // Swap MockFileStorage for S3FileStorage here when AWS is wired in.
    { provide: FileStorage, useClass: MockFileStorage },
  ],
})
export class FilesModule {}
