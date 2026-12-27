import type { INestApplication } from '@nestjs/common';
import { PrismaHealthIndicator } from '@nestjs/terminus';
import request from 'supertest';
import { createApp } from './create-app.js';

// Needs the database from `npm run db:up` (readiness pings it).
describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());
  afterEach(() => vi.restoreAllMocks());

  it('GET /health reports the process is up', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /ready reports the database is up', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/ready')
      .expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.info.database.status).toBe('up');
  });

  it('GET /ready keeps the Terminus report when the database is down', async () => {
    vi.spyOn(
      app.get(PrismaHealthIndicator, { strict: false }),
      'pingCheck',
    ).mockResolvedValue({ database: { status: 'down' } } as never);

    const res = await request(app.getHttpServer())
      .get('/api/v1/ready')
      .expect(503);
    expect(res.body).toEqual({
      status: 'error',
      info: {},
      error: { database: { status: 'down' } },
      details: { database: { status: 'down' } },
    });
  });
});
