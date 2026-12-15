import {
  FilesPattern,
  type CreateUploadUrlResponse,
  type GetDownloadUrlResponse,
} from '@app/contracts';
import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { z } from 'zod';
import { CreateUploadUrlCommand } from '../application/use-cases/create-upload-url.handler.js';
import { GetDownloadUrlQuery } from '../application/use-cases/get-download-url.handler.js';

const createUploadUrlSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(100),
});
const getDownloadUrlSchema = z.object({ key: z.string().min(1) });

// Transport layer only (the microservice counterpart of an HTTP controller).
@Controller()
export class FilesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern(FilesPattern.CreateUploadUrl)
  createUploadUrl(
    @Payload({ schema: createUploadUrlSchema })
    payload: z.infer<typeof createUploadUrlSchema>,
  ): Promise<CreateUploadUrlResponse> {
    return this.commandBus.execute(
      new CreateUploadUrlCommand(payload.fileName, payload.contentType),
    );
  }

  @MessagePattern(FilesPattern.GetDownloadUrl)
  getDownloadUrl(
    @Payload({ schema: getDownloadUrlSchema })
    payload: z.infer<typeof getDownloadUrlSchema>,
  ): Promise<GetDownloadUrlResponse> {
    return this.queryBus.execute(new GetDownloadUrlQuery(payload.key));
  }
}
