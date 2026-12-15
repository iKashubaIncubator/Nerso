import { MockFileStorage } from '../../infrastructure/mock-file-storage.js';
import {
  CreateUploadUrlCommand,
  CreateUploadUrlHandler,
} from './create-upload-url.handler.js';

describe('CreateUploadUrlHandler', () => {
  it('returns a mock signed URL and sanitises the file name', async () => {
    const handler = new CreateUploadUrlHandler(new MockFileStorage());

    const result = await handler.execute(
      new CreateUploadUrlCommand('../my file.png', 'image/png'),
    );

    expect(result.key).toMatch(/^[0-9a-f-]{36}\/\.\._my_file\.png$/);
    expect(result.uploadUrl).toContain(result.key);
    expect(new Date(result.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });
});
