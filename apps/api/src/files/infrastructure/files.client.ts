import {
  ErrorCode,
  FILES_SERVICE,
  FilesPattern,
  type CreateUploadUrlRequest,
  type CreateUploadUrlResponse,
  type GetDownloadUrlRequest,
  type GetDownloadUrlResponse,
} from '@app/contracts';
import { sendRpc } from '@app/core';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// The only place in the API that knows the Files microservice exists.
@Injectable()
export class FilesClient {
  constructor(@Inject(FILES_SERVICE) private readonly client: ClientProxy) {}

  createUploadUrl(payload: CreateUploadUrlRequest) {
    return this.send<CreateUploadUrlResponse>(
      FilesPattern.CreateUploadUrl,
      payload,
    );
  }

  getDownloadUrl(key: string) {
    const payload: GetDownloadUrlRequest = { key };
    return this.send<GetDownloadUrlResponse>(
      FilesPattern.GetDownloadUrl,
      payload,
    );
  }

  private send<TResponse>(pattern: string, payload: object) {
    return sendRpc<TResponse>(this.client, pattern, payload, {
      timeoutMs: 5000,
      timeoutCode: ErrorCode.FilesServiceTimeout,
      unavailableCode: ErrorCode.FilesServiceUnavailable,
    });
  }
}
