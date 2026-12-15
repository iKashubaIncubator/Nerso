export type SignedUrl = { url: string; expiresAt: Date };

/**
 * Port for object storage. Handlers depend on this abstract class (it doubles as the
 * DI token), so the AWS implementation can replace the mock without touching them.
 */
export abstract class FileStorage {
  abstract createUploadUrl(
    key: string,
    contentType: string,
  ): Promise<SignedUrl>;
  abstract createDownloadUrl(key: string): Promise<SignedUrl>;
}
