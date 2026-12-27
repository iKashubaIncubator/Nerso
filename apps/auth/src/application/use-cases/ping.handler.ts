import type { AuthPingResponse } from '@app/contracts';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { AuthRepository } from '../../infrastructure/auth.repository.js';

export class PingQuery {}

/** Smoke test for a deployment: proves the service is up and reaches the shared database. */
@QueryHandler(PingQuery)
export class PingHandler implements IQueryHandler<PingQuery, AuthPingResponse> {
  constructor(private readonly repository: AuthRepository) {}

  async execute(): Promise<AuthPingResponse> {
    const up = await this.repository.isDatabaseUp();
    return { service: 'auth', database: up ? 'up' : 'down' };
  }
}
