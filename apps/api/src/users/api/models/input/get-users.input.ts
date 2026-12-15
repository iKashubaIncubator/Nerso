import { paginationQuerySchema } from '@app/common';
import { z } from 'zod';

export const getUsersQuerySchema = paginationQuerySchema.extend({
  sortBy: z.enum(['createdAt', 'name', 'email']).default('createdAt'),
  searchTerm: z.string().trim().min(1).optional(),
});

export type GetUsersQueryModel = z.infer<typeof getUsersQuerySchema>;
