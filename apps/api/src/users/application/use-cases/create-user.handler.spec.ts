import { ErrorCode } from '@app/contracts';
import { Prisma } from '@app/database';
import { User } from '../../domain/user.entity.js';
import type { UsersRepository } from '../../infrastructure/users.repository.js';
import { CreateUserCommand, CreateUserHandler } from './create-user.handler.js';

describe('CreateUserHandler', () => {
  const setup = () => {
    const repo = {
      findByEmail: vi.fn(),
      create: vi.fn().mockResolvedValue('new-id'),
    };
    return {
      repo,
      handler: new CreateUserHandler(repo as unknown as UsersRepository),
    };
  };

  it('normalises input and returns the new id', async () => {
    const { repo, handler } = setup();
    repo.findByEmail.mockResolvedValue(null);

    await expect(
      handler.execute(new CreateUserCommand(' Dave@Example.com ', ' Dave ')),
    ).resolves.toBe('new-id');
    expect(repo.create).toHaveBeenCalledWith({
      email: 'dave@example.com',
      name: 'Dave',
    });
  });

  it('rejects an email that is already taken', async () => {
    const { repo, handler } = setup();
    repo.findByEmail.mockResolvedValue(
      User.restore({
        id: '1',
        email: 'a@b.co',
        name: 'A',
        createdAt: new Date(),
      }),
    );

    await expect(
      handler.execute(new CreateUserCommand('a@b.co', 'A')),
    ).rejects.toMatchObject({ code: ErrorCode.EmailAlreadyInUse });
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('maps a unique-constraint race to a conflict', async () => {
    const { repo, handler } = setup();
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: 'x',
      }),
    );

    await expect(
      handler.execute(new CreateUserCommand('a@b.co', 'A')),
    ).rejects.toMatchObject({ code: ErrorCode.EmailAlreadyInUse });
  });
});
