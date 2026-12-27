import { ErrorCode } from '@app/contracts';
import { AppError, type WithPagination } from '@app/core';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { z } from 'zod';
import { CreateUserCommand } from '../application/use-cases/create-user.handler.js';
import { DeleteUserCommand } from '../application/use-cases/delete-user.handler.js';
import { UsersQueryRepository } from '../infrastructure/users.query-repository.js';
import {
  createUserInputSchema,
  type CreateUserInputModel,
} from './models/input/create-user.input.js';
import {
  getUsersQuerySchema,
  type GetUsersQueryModel,
} from './models/input/get-users.input.js';
import type { UserOutputModel } from './models/output/user.output.js';

const idSchema = z.uuid();

// HTTP only: validate input, send a command or read from the query repository.
@Controller('users')
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly usersQueryRepository: UsersQueryRepository,
  ) {}

  @Get()
  getUsers(
    @Query({ schema: getUsersQuerySchema }) query: GetUsersQueryModel,
  ): Promise<WithPagination<UserOutputModel>> {
    return this.usersQueryRepository.findMany(query);
  }

  @Get(':id')
  async getUser(
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<UserOutputModel> {
    const user = await this.usersQueryRepository.findById(id);
    if (!user) throw new AppError(ErrorCode.UserNotFound, 'User not found');
    return user;
  }

  @Post()
  async createUser(
    @Body({ schema: createUserInputSchema }) body: CreateUserInputModel,
  ): Promise<UserOutputModel> {
    const id = await this.commandBus.execute<CreateUserCommand, string>(
      new CreateUserCommand(body.email, body.name),
    );
    return (await this.usersQueryRepository.findById(id))!;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<void> {
    await this.commandBus.execute(new DeleteUserCommand(id));
  }
}
