import { DatabaseModule } from '@app/database';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateUserHandler } from './application/use-cases/create-user.handler.js';
import { DeleteUserHandler } from './application/use-cases/delete-user.handler.js';
import { UsersQueryRepository } from './infrastructure/users.query-repository.js';
import { UsersRepository } from './infrastructure/users.repository.js';
import { UsersController } from './api/users.controller.js';

const handlers = [CreateUserHandler, DeleteUserHandler];

@Module({
  imports: [CqrsModule, DatabaseModule],
  controllers: [UsersController],
  providers: [...handlers, UsersRepository, UsersQueryRepository],
})
export class UsersModule {}
