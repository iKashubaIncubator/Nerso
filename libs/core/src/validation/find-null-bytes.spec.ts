import { findNullBytes } from './find-null-bytes.js';
import { toFieldErrors } from './to-field-errors.js';

describe('findNullBytes', () => {
  it('finds nested strings and reports their paths', () => {
    const value = { title: 'ok', items: [{ name: 'ok' }, { name: 'a\u0000' }] };
    expect(toFieldErrors(findNullBytes(value))).toEqual([
      {
        field: 'items[1].name',
        code: 'INVALID_FORMAT',
        message: expect.any(String),
        params: { format: 'no_null_bytes' },
      },
    ]);
  });

  it('accepts other values, control characters included', () => {
    expect(
      findNullBytes({ a: 'line\nbreak', b: null, c: 0, d: new Date() }),
    ).toEqual([]);
  });
});
