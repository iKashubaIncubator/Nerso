import {
  ForbiddenException,
  HttpException,
  type INestApplication,
  UnauthorizedException,
} from '@nestjs/common';
import request, { type Response } from 'supertest';
import { UsersQueryRepository } from '../src/users/infrastructure/users.query-repository.js';
import { createApp } from './create-app.js';

// Nothing listens on port 1, so the Files service is down in this file.
vi.hoisted(() => {
  process.env.FILES_HOST = '127.0.0.1';
  process.env.FILES_PORT = '1';
});

// Needs the database from `npm run db:up`: the app connects to it at startup.
describe('Error format (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());
  afterEach(() => vi.restoreAllMocks());

  const http = () => request(app.getHttpServer());

  // toEqual on the whole body: an extra field (stack, input) must fail the test.
  const expectError = (res: Response, code: string, errors: unknown[] = []) => {
    expect(res.body).toEqual({
      code,
      message: expect.any(String),
      errors,
      correlationId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
    expect(res.headers['x-correlation-id']).toBe(res.body.correlationId);
  };

  it('describes every invalid body field without echoing values', async () => {
    const res = await http()
      .post('/api/v1/users')
      .send({ email: 'my-secret-input', name: 'x'.repeat(101) })
      .expect(400);
    expectError(res, 'VALIDATION_ERROR', [
      {
        field: 'email',
        code: 'INVALID_FORMAT',
        message: expect.any(String),
        params: { format: 'email' },
      },
      {
        field: 'name',
        code: 'TOO_BIG',
        message: expect.any(String),
        params: { maximum: 100 },
      },
    ]);
    expect(res.text).not.toContain('my-secret-input');
  });

  it('names an invalid path parameter', async () => {
    const res = await http().get('/api/v1/users/nope').expect(400);
    expectError(res, 'VALIDATION_ERROR', [
      {
        field: 'id',
        code: 'INVALID_FORMAT',
        message: expect.any(String),
        params: { format: 'uuid' },
      },
    ]);
  });

  it('names an invalid query parameter', async () => {
    const res = await http().get('/api/v1/files/download-url').expect(400);
    expectError(res, 'VALIDATION_ERROR', [
      { field: 'key', code: 'INVALID_TYPE', message: expect.any(String) },
    ]);
  });

  it('covers malformed JSON', async () => {
    const res = await http()
      .post('/api/v1/users')
      .set('Content-Type', 'application/json')
      .send('{"email": my-secret-input')
      .expect(400);
    expectError(res, 'BAD_REQUEST');
    expect(res.text).not.toContain('my-secret-input');
  });

  it('covers a body over the size limit', async () => {
    const res = await http()
      .post('/api/v1/users')
      .send({ name: 'x'.repeat(200_000) })
      .expect(413);
    expectError(res, 'PAYLOAD_TOO_LARGE');
  });

  it('covers an unknown route', async () => {
    const res = await http().get('/api/v1/nope').expect(404);
    expectError(res, 'NOT_FOUND');
  });

  it.each([
    [401, 'UNAUTHORIZED', new UnauthorizedException()],
    [403, 'FORBIDDEN', new ForbiddenException()],
    [429, 'TOO_MANY_REQUESTS', new HttpException('Slow down', 429)],
  ])('covers %i thrown by the framework', async (status, code, exception) => {
    vi.spyOn(app.get(UsersQueryRepository), 'findMany').mockRejectedValue(
      exception,
    );
    expectError(await http().get('/api/v1/users').expect(status), code);
  });

  it('hides the details of an unknown error', async () => {
    vi.spyOn(app.get(UsersQueryRepository), 'findMany').mockRejectedValue(
      new Error('secret detail'),
    );
    const res = await http().get('/api/v1/users').expect(500);
    expectError(res, 'INTERNAL_ERROR');
    expect(res.text).not.toContain('secret detail');
  });

  it('reports that the Files service is down', async () => {
    const res = await http()
      .post('/api/v1/files/upload-url')
      .send({ fileName: 'a.png', contentType: 'image/png' })
      .expect(503);
    expectError(res, 'FILES_SERVICE_UNAVAILABLE');
  });
});
