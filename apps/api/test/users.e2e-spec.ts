import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp } from './create-app.js';

// Needs the database from `npm run db:up` and a migrated schema.
describe('Users (e2e)', () => {
  let app: INestApplication;
  const email = `e2e-${Date.now()}@example.com`;

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());

  it('creates, reads, rejects a duplicate and deletes a user', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({ email, name: 'E2E' })
      .expect(201);
    const userUrl = `/api/v1/users/${created.body.id}`;

    await request(app.getHttpServer()).get(userUrl).expect(200);

    const duplicate = await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({ email, name: 'E2E' })
      .expect(409);
    expect(duplicate.body).toMatchObject({
      code: 'EMAIL_ALREADY_IN_USE',
      errors: [],
    });

    await request(app.getHttpServer()).delete(userUrl).expect(204);

    for (const missing of [
      await request(app.getHttpServer()).get(userUrl).expect(404),
      await request(app.getHttpServer()).delete(userUrl).expect(404),
    ]) {
      expect(missing.body).toMatchObject({
        code: 'USER_NOT_FOUND',
        errors: [],
      });
    }
  });
});
