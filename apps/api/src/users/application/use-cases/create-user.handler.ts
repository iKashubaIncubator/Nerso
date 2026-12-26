import { ErrorCode } from '@app/contracts';
import { AppError } from '@app/core';
import { Prisma } from '@app/database';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../domain/user.entity.js';
import { UsersRepository } from '../../infrastructure/users.repository.js';

export class CreateUserCommand {
  constructor(
    readonly email: string,
    readonly name: string,
  ) {}
}

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<
  CreateUserCommand,
  string
> {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute({ email, name }: CreateUserCommand): Promise<string> {
    const data = User.create({ email, name });

    if (await this.usersRepository.findByEmail(data.email)) {
      throw emailInUse();
    }

    try {
      return await this.usersRepository.create(data);
    } catch (error) {
      // Two concurrent requests can both pass the check above: the unique index decides.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw emailInUse();
      }
      throw error;
    }
  }
}

const emailInUse = () =>
  new AppError(ErrorCode.EmailAlreadyInUse, 'Email is already in use');
