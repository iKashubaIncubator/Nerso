import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

// Needs the database from `npm run db:up` and a migrated schema.
describe('Users (e2e)', () => {
  let app: INestApplication;
  const email = `e2e-${Date.now()}@example.com`;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(() => app.close());

  it('creates, reads, rejects a duplicate and deletes a user', async () => {
    const created = await request(app.getHttpServer())
      .post('/users')
      .send({ email, name: 'E2E' })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/users/${created.body.id}`)
      .expect(200);
    await request(app.getHttpServer())
      .post('/users')
      .send({ email, name: 'E2E' })
      .expect(409);
    await request(app.getHttpServer())
      .delete(`/users/${created.body.id}`)
      .expect(204);
    await request(app.getHttpServer())
      .get(`/users/${created.body.id}`)
      .expect(404);
  });

  it('rejects an invalid body', () =>
    request(app.getHttpServer())
      .post('/users')
      .send({ email: 'nope' })
      .expect(400));
});
