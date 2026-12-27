import { PrismaService } from '@app/database';
import { Injectable } from '@nestjs/common';

/**
 * Write/read side of the auth data. It shares the API's database; add the auth tables to
 * `prisma/schema.prisma` and query them here (credentials, sessions, refresh tokens, ...).
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async isDatabaseUp(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
