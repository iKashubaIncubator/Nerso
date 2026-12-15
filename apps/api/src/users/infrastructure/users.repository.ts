import { PrismaService } from '@app/database';
import { Injectable } from '@nestjs/common';
import { User } from '../domain/user.entity.js';

// Write side: returns domain objects, never DTOs. All queries are parameterised by Prisma.
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? User.restore(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? User.restore(row) : null;
  }

  async create(data: { email: string; name: string }): Promise<string> {
    const { id } = await this.prisma.user.create({
      data,
      select: { id: true },
    });
    return id;
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.user.deleteMany({ where: { id } });
    return count === 1;
  }
}
