import { ErrorCode } from '@app/contracts';
import type { AuthRepository } from '../../infrastructure/auth.repository.js';
import { PingHandler } from './ping.handler.js';
import { SignInCommand, SignInHandler } from './sign-in.handler.js';
import {
  VerifyTokenHandler,
  VerifyTokenQuery,
} from './verify-token.handler.js';

describe('PingHandler', () => {
  const repositoryWith = (up: boolean) =>
    ({ isDatabaseUp: vi.fn().mockResolvedValue(up) }) as unknown as AuthRepository;

  it('reports the database as up', async () => {
    const result = await new PingHandler(repositoryWith(true)).execute();
    expect(result).toEqual({ service: 'auth', database: 'up' });
  });

  it('reports the database as down', async () => {
    const result = await new PingHandler(repositoryWith(false)).execute();
    expect(result).toEqual({ service: 'auth', database: 'down' });
  });
});

describe('placeholders', () => {
  it('sign-in is not implemented, so it can never let anyone in', async () => {
    await expect(
      new SignInHandler().execute(new SignInCommand('a@b.co', 'secret')),
    ).rejects.toMatchObject({ code: ErrorCode.NotImplemented });
  });

  it('token verification is not implemented', async () => {
    await expect(
      new VerifyTokenHandler().execute(new VerifyTokenQuery('token')),
    ).rejects.toMatchObject({ code: ErrorCode.NotImplemented });
  });
});
