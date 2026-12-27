import type { INestApplication } from '@nestjs/common';
import request, { type Response } from 'supertest';
import { createApp } from './create-app.js';

// Postgres text cannot hold U+0000, so such input used to fail in the database with a 500.
// Needs the database from `npm run db:up`.
describe('Null bytes in input (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());

  it.each<[string, () => PromiseLike<Response>]>([
    ['searchTerm', () => http().get('/api/v1/users?searchTerm=a%00b')],
    [
      'name',
      () =>
        http()
          .post('/api/v1/users')
          .send({ email: `null-${Date.now()}@example.com`, name: 'a\u0000b' }),
    ],
    [
      'fileName',
      () =>
        http()
          .post('/api/v1/files/upload-url')
          .send({ fileName: 'a\u0000.png', contentType: 'image/png' }),
    ],
    ['key', () => http().get('/api/v1/files/download-url?key=a%00b')],
  ])('rejects %s with a validation error', async (field, send) => {
    const res = await send();
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      errors: [{ field, code: 'INVALID_FORMAT' }],
    });
  });
});
