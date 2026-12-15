import { z } from 'zod';

export const paginationQuerySchema = z.object({
  pageNumber: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  sortDirection: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export type WithPagination<T> = {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: T[];
};

export const getSkip = ({ pageNumber, pageSize }: PaginationQuery) =>
  (pageNumber - 1) * pageSize;

export const toPaginated = <T>(
  { pageNumber, pageSize }: PaginationQuery,
  items: T[],
  totalCount: number,
): WithPagination<T> => ({
  pagesCount: Math.ceil(totalCount / pageSize),
  page: pageNumber,
  pageSize,
  totalCount,
  items,
});
