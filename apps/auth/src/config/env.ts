import { z } from 'zod';

export const envSchema = z.object({
  AUTH_HOST: z.string().default('127.0.0.1'),
  AUTH_PORT: z.coerce.number().int().default(4002),
  // The same Postgres as the API: one database for the whole project.
  DATABASE_URL: z.string().min(1),
});
