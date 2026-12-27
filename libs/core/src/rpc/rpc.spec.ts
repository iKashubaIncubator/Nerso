import { ErrorCode } from '@app/contracts';
import { getCorrelationId, runWithCorrelationId } from '@app/logger';
import { Controller, type INestMicroservice, Logger } from '@nestjs/common';
import {
  type ClientProxy,
  ClientProxyFactory,
  MessagePattern,
  type MicroserviceOptions,
  Payload,
  Transport,
} from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { z } from 'zod';
import { configureMicroservice } from './configure-microservice.js';
import { sendRpc } from './send-rpc.js';

const schema = z.object({ name: z.string().max(3) });

@Controller()
class EchoController {
  @MessagePattern('echo')
  async echo(@Payload({ schema }) payload: z.infer<typeof schema>) {
    await Promise.resolve();
    return { payload, correlationId: getCorrelationId() };
  }

  @MessagePattern('crash')
  crash() {
    throw new Error('secret detail');
  }

  @MessagePattern('hang')
  hang() {
    return new Promise(() => {});
  }
}

// Over real TCP: what matters is what survives serialisation.
describe('RPC', () => {
  let service: INestMicroservice;
  let client: ClientProxy;
  const connect = (port: number) =>
    ClientProxyFactory.create({
      transport: Transport.TCP,
      options: { host: '127.0.0.1', port },
    });
  const send = (pattern: string, payload: object = {}, target = client) =>
    sendRpc(target, pattern, payload, {
      timeoutMs: 300,
      timeoutCode: ErrorCode.FilesServiceTimeout,
      unavailableCode: ErrorCode.FilesServiceUnavailable,
    });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [EchoController],
    }).compile();
    service = configureMicroservice(
      moduleRef.createNestMicroservice<MicroserviceOptions>({
        transport: Transport.TCP,
        options: { host: '127.0.0.1', port: 0 },
      }),
    );
    await service.listen();
    const { port } = service.unwrap<Server>().address() as AddressInfo;
    client = connect(port);
  });

  afterAll(async () => {
    await client.close();
    await service.close();
  });

  it('runs the handler under the caller correlation id and hides it from the payload', async () => {
    const result = await runWithCorrelationId('abc', () =>
      send('echo', { name: 'x' }),
    );
    expect(result).toEqual({ payload: { name: 'x' }, correlationId: 'abc' });
  });

  it('carries validation errors back to the caller', () =>
    expect(send('echo', { name: 'long' })).rejects.toMatchObject({
      code: ErrorCode.ValidationError,
      errors: [{ field: 'name', code: 'TOO_BIG', params: { maximum: 3 } }],
    }));

  it('hides unknown errors and logs them with the correlation id', async () => {
    let loggedId: string | undefined;
    const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {
      loggedId = getCorrelationId();
    });
    await expect(
      runWithCorrelationId('abc', () => send('crash')),
    ).rejects.toMatchObject({
      code: ErrorCode.InternalError,
      message: 'Internal server error',
    });
    expect(loggedId).toBe('abc');
    log.mockRestore();
  });

  it('reports a timeout', () =>
    expect(send('hang')).rejects.toMatchObject({
      code: ErrorCode.FilesServiceTimeout,
    }));

  it('reports a refused connection', async () => {
    const dead = connect(1); // nothing listens on port 1
    await expect(send('echo', {}, dead)).rejects.toMatchObject({
      code: ErrorCode.FilesServiceUnavailable,
    });
    await dead.close();
  });
});
