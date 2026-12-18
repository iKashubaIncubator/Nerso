# Nerso

Nest monorepo: `apps/api` (HTTP + Prisma/Postgres), `apps/files` (TCP microservice, mock storage). See [ARCHITECTURE.md](ARCHITECTURE.md).

```bash
cp .env.example .env
npm install
npm run db:up            # Postgres on localhost:5433
npm run prisma:migrate   # apply migrations + generate client
npm run prisma:seed      # demo users
npm run start:dev:files  # terminal 1: Files microservice (TCP 4001)
npm run start:dev:api    # terminal 2: API (PORT, default 3000)
```

Or everything in Docker (api + files + Postgres): `docker compose up --build`, then `npm run prisma:migrate` once to create the tables.

Endpoints: `GET/POST /api/v1/users`, `GET/DELETE /api/v1/users/:id`, `POST /api/v1/files/upload-url`, `GET /api/v1/files/download-url?key=`.
