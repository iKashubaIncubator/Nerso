import { Injectable } from '@nestjs/common';
import { FileStorage, type SignedUrl } from './file-storage.js';

const TTL_MS = 15 * 60 * 1000;

/** Placeholder until S3 is wired in: returns fake URLs, stores nothing. */
@Injectable()
export class MockFileStorage extends FileStorage {
  async createUploadUrl(key: string, _contentType: string): Promise<SignedUrl> {
    return this.sign('upload', key);
  }

  async createDownloadUrl(key: string): Promise<SignedUrl> {
    return this.sign('download', key);
  }

  private sign(kind: 'upload' | 'download', key: string): SignedUrl {
    const expiresAt = new Date(Date.now() + TTL_MS);
    return {
      url: `https://mock-bucket.s3.amazonaws.com/${key}?mock-${kind}=1&expires=${expiresAt.getTime()}`,
      expiresAt,
    };
  }
}
