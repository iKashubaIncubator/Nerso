import type { GetDownloadUrlResponse } from '@app/contracts';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { FileStorage } from '../../infrastructure/file-storage.js';

export class GetDownloadUrlQuery {
  constructor(readonly key: string) {}
}

@QueryHandler(GetDownloadUrlQuery)
export class GetDownloadUrlHandler implements IQueryHandler<
  GetDownloadUrlQuery,
  GetDownloadUrlResponse
> {
  constructor(private readonly storage: FileStorage) {}

  async execute({ key }: GetDownloadUrlQuery): Promise<GetDownloadUrlResponse> {
    const { url, expiresAt } = await this.storage.createDownloadUrl(key);
    return { key, downloadUrl: url, expiresAt: expiresAt.toISOString() };
  }
}
