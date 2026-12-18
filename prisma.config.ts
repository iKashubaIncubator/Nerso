import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Empty fallback so `prisma generate` works without a database (Docker build, CI).
    url: process.env.DATABASE_URL ?? '',
  },
});
