import { z } from 'zod';

// Compared with the browser's Origin header as is: scheme + host + port, no path or slash.
const originSchema = z
  .string()
  .refine(
    (value) => /^https?:/.test(value) && URL.parse(value)?.origin === value,
    {
      error: 'Expected an origin such as https://app.example.com',
    },
  );

export const envSchema = z.object({
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.string().min(1),
  /** Comma-separated origins allowed to call the API from a browser. Empty: none. */
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((list) =>
      list
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(originSchema)),
  FILES_HOST: z.string().default('127.0.0.1'),
  FILES_PORT: z.coerce.number().int().default(4001),
  AUTH_HOST: z.string().default('127.0.0.1'),
  AUTH_PORT: z.coerce.number().int().default(4002),
});

export type Env = z.infer<typeof envSchema>;
