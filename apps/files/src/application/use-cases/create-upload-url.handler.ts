import type { CreateUploadUrlResponse } from '@app/contracts';
import { randomUUID } from 'node:crypto';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { FileStorage } from '../../infrastructure/file-storage.js';

export class CreateUploadUrlCommand {
  constructor(
    readonly fileName: string,
    readonly contentType: string,
  ) {}
}

@CommandHandler(CreateUploadUrlCommand)
export class CreateUploadUrlHandler implements ICommandHandler<
  CreateUploadUrlCommand,
  CreateUploadUrlResponse
> {
  constructor(private readonly storage: FileStorage) {}

  async execute({
    fileName,
    contentType,
  }: CreateUploadUrlCommand): Promise<CreateUploadUrlResponse> {
    // Never trust the client's file name as an object key: prefix a random id, drop path chars.
    const safeName = fileName.replace(/[^\w.-]/g, '_');
    const key = `${randomUUID()}/${safeName}`;
    const { url, expiresAt } = await this.storage.createUploadUrl(
      key,
      contentType,
    );
    return { key, uploadUrl: url, expiresAt: expiresAt.toISOString() };
  }
}
