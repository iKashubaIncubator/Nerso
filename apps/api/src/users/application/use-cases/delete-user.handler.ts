import { ErrorCode } from '@app/contracts';
import { AppError } from '@app/core';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infrastructure/users.repository.js';

export class DeleteUserCommand {
  constructor(readonly id: string) {}
}

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<
  DeleteUserCommand,
  void
> {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute({ id }: DeleteUserCommand): Promise<void> {
    if (!(await this.usersRepository.delete(id))) {
      throw new AppError(ErrorCode.UserNotFound, 'User not found');
    }
  }
}
