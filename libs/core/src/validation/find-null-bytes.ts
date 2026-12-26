import type { ValidationIssue } from './to-field-errors.js';

/**
 * Postgres cannot store U+0000 in text, so a string holding it would fail in the database
 * with a 500. No input of ours needs it: every string that contains one is an issue.
 */
export const findNullBytes = (
  value: unknown,
  path: readonly PropertyKey[] = [],
): ValidationIssue[] => {
  if (typeof value === 'string') {
    return value.includes('\u0000')
      ? [
          {
            path,
            code: 'invalid_format',
            format: 'no_null_bytes',
            message: 'Must not contain null bytes',
          },
        ]
      : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      findNullBytes(item, [...path, index]),
    );
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, item]) =>
      findNullBytes(item, [...path, key]),
    );
  }
  return [];
};
