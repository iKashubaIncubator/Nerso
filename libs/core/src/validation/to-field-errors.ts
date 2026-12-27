import type { FieldError, FieldErrorParams } from '@app/contracts';

type PathSegment = PropertyKey | { readonly key: PropertyKey };

/** The part of a Zod issue we read. Standard Schema itself only promises `message` and `path`. */
export type ValidationIssue = {
  readonly message: string;
  readonly path?: readonly PathSegment[];
  readonly code?: string;
  readonly minimum?: unknown;
  readonly maximum?: unknown;
  readonly format?: unknown;
};

/** @param root parameter name (`id` for `@Param('id')`), which the issue path does not include. */
export const toFieldErrors = (
  issues: readonly ValidationIssue[],
  root?: string,
): FieldError[] =>
  issues.map((issue) => {
    const params = toParams(issue);
    return {
      field: toFieldPath([...(root ? [root] : []), ...(issue.path ?? [])]),
      code: (issue.code ?? 'invalid').toUpperCase(),
      message: issue.message,
      ...(params && { params }),
    };
  });

const toFieldPath = (path: readonly PathSegment[]): string =>
  path.reduce<string>((result, segment) => {
    const key = typeof segment === 'object' ? segment.key : segment;
    if (typeof key === 'number') return `${result}[${key}]`;
    return result ? `${result}.${String(key)}` : String(key);
  }, '');

// An allow-list: other issue fields may expose internals or, in custom issues, entered values.
const toParams = (issue: ValidationIssue): FieldErrorParams | undefined => {
  const params: FieldErrorParams = {};
  if (issue.minimum !== undefined) params.minimum = toLimit(issue.minimum);
  if (issue.maximum !== undefined) params.maximum = toLimit(issue.maximum);
  if (typeof issue.format === 'string') params.format = issue.format;
  return Object.keys(params).length ? params : undefined;
};

// bigint limits cannot be serialised to JSON
const toLimit = (limit: unknown): number | string =>
  typeof limit === 'number' ? limit : String(limit);
