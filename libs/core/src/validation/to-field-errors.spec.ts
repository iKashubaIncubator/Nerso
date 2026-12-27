import { z } from 'zod';
import { toFieldErrors } from './to-field-errors.js';

const errorsOf = (schema: z.ZodType, value: unknown, root?: string) =>
  toFieldErrors(schema.safeParse(value).error!.issues, root);

describe('toFieldErrors', () => {
  it('builds the full path through arrays', () => {
    const schema = z.object({ items: z.array(z.object({ name: z.string() })) });
    expect(errorsOf(schema, { items: [{ name: 1 }] })).toEqual([
      {
        field: 'items[0].name',
        code: 'INVALID_TYPE',
        message: expect.any(String),
      },
    ]);
  });

  it('uses the parameter name as the root of the path', () => {
    expect(errorsOf(z.uuid(), 'nope', 'id')).toMatchObject([
      { field: 'id', code: 'INVALID_FORMAT', params: { format: 'uuid' } },
    ]);
  });

  it('exposes only limits in params', () => {
    const schema = z.object({
      a: z.string().max(3),
      b: z.string().regex(/^x/),
      c: z.string().refine(() => false, { params: { internal: 'secret' } }),
    });
    const errors = errorsOf(schema, { a: 'long', b: 'y', c: 'z' });
    expect(errors.map((error) => error.params)).toEqual([
      { maximum: 3 },
      { format: 'regex' },
      undefined,
    ]);
  });

  it('keeps bigint limits serialisable', () => {
    expect(errorsOf(z.bigint().max(3n), 5n)[0].params).toEqual({
      maximum: '3',
    });
  });
});
