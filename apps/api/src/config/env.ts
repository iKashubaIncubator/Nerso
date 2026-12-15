import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.string().min(1),
  FILES_HOST: z.string().default('127.0.0.1'),
  FILES_PORT: z.coerce.number().int().default(4001),
});

export type Env = z.infer<typeof envSchema>;
