import { envSchema } from './env.js';

const parse = (CORS_ORIGINS?: string) =>
  envSchema.safeParse({ DATABASE_URL: 'postgresql://x', CORS_ORIGINS });

describe('CORS_ORIGINS', () => {
  it('is a comma-separated list, empty by default', () => {
    expect(parse().data?.CORS_ORIGINS).toEqual([]);
    expect(
      parse('https://a.example.com, http://localhost:3001').data?.CORS_ORIGINS,
    ).toEqual(['https://a.example.com', 'http://localhost:3001']);
  });

  it.each([
    '*',
    'a.example.com',
    'https://a.example.com/',
    'ftp://a.example.com',
  ])('refuses to boot with %s, which no browser origin would match', (origin) =>
    expect(parse(origin).success).toBe(false),
  );
});
