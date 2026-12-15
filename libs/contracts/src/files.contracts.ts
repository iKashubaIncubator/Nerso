/** Injection token for the ClientProxy that talks to the Files microservice. */
export const FILES_SERVICE = 'FILES_SERVICE';

/** Message patterns the Files microservice answers. Both sides import these. */
export const FilesPattern = {
  CreateUploadUrl: 'files.create-upload-url',
  GetDownloadUrl: 'files.get-download-url',
} as const;

export type CreateUploadUrlRequest = {
  fileName: string;
  contentType: string;
};

export type CreateUploadUrlResponse = {
  key: string;
  uploadUrl: string;
  expiresAt: string;
};

export type GetDownloadUrlRequest = {
  key: string;
};

export type GetDownloadUrlResponse = {
  key: string;
  downloadUrl: string;
  expiresAt: string;
};
