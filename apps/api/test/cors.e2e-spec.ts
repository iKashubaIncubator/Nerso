import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp } from './create-app.js';

vi.hoisted(() => {
  process.env.CORS_ORIGINS = 'https://app.example.com,http://localhost:3001';
});

// Needs the database from `npm run db:up`: the app connects to it at startup.
describe('CORS (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());

  const preflight = (origin: string) =>
    request(app.getHttpServer())
      .options('/api/v1/users')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

  it.each(['https://app.example.com', 'http://localhost:3001'])(
    'answers a preflight from %s',
    async (origin) => {
      const res = await preflight(origin).expect(204);
      expect(res.headers['access-control-allow-origin']).toBe(origin);
      expect(res.headers['access-control-allow-methods']).toContain('POST');
      expect(res.headers['access-control-allow-headers']).toBe('content-type');
    },
  );

  it('does not allow an unknown origin', async () => {
    const res = await preflight('https://evil.example.com');
    expect(res.headers).not.toHaveProperty('access-control-allow-origin');
  });

  it('lets the page read the error and its correlation id', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/users/nope')
      .set('Origin', 'https://app.example.com')
      .expect(400);
    expect(res.headers['access-control-allow-origin']).toBe(
      'https://app.example.com',
    );
    expect(res.headers['access-control-expose-headers']).toBe(
      'X-Correlation-Id',
    );
    expect(res.headers['x-correlation-id']).toBe(res.body.correlationId);
  });
});
