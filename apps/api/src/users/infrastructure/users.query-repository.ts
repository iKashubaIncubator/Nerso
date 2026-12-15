import { getSkip, toPaginated, type WithPagination } from '@app/common';
import { Prisma, PrismaService, type UserRow } from '@app/database';
import { Injectable } from '@nestjs/common';
import type { GetUsersQueryModel } from '../api/models/input/get-users.input.js';
import type { UserOutputModel } from '../api/models/output/user.output.js';

// Read side: goes straight to the DB and returns output models, skipping the domain.
@Injectable()
export class UsersQueryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    query: GetUsersQueryModel,
  ): Promise<WithPagination<UserOutputModel>> {
    const where: Prisma.UserWhereInput = query.searchTerm
      ? {
          OR: [
            { name: { contains: query.searchTerm, mode: 'insensitive' } },
            { email: { contains: query.searchTerm, mode: 'insensitive' } },
          ],
        }
      : {};

    const [rows, totalCount] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortDirection },
        skip: getSkip(query),
        take: query.pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return toPaginated(query, rows.map(toOutput), totalCount);
  }

  async findById(id: string): Promise<UserOutputModel | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toOutput(row) : null;
  }
}

const toOutput = (row: UserRow): UserOutputModel => ({
  id: row.id,
  email: row.email,
  name: row.name,
  createdAt: row.createdAt.toISOString(),
});
