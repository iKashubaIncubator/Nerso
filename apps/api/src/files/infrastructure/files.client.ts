import {
  FILES_SERVICE,
  FilesPattern,
  type CreateUploadUrlRequest,
  type CreateUploadUrlResponse,
  type GetDownloadUrlResponse,
} from '@app/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

// The only place in the API that knows the Files microservice exists.
@Injectable()
export class FilesClient {
  constructor(@Inject(FILES_SERVICE) private readonly client: ClientProxy) {}

  createUploadUrl(payload: CreateUploadUrlRequest) {
    return firstValueFrom(
      this.client
        .send<CreateUploadUrlResponse>(FilesPattern.CreateUploadUrl, payload)
        .pipe(timeout(5000)),
    );
  }

  getDownloadUrl(key: string) {
    return firstValueFrom(
      this.client
        .send<GetDownloadUrlResponse>(FilesPattern.GetDownloadUrl, { key })
        .pipe(timeout(5000)),
    );
  }
}
