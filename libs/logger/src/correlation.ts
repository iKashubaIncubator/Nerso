import { AsyncLocalStorage } from 'node:async_hooks';

const storage = new AsyncLocalStorage<string>();

/** Everything `fn` starts, async work included, sees this id in `getCorrelationId()` and in logs. */
export const runWithCorrelationId = <T>(id: string, fn: () => T): T =>
  storage.run(id, fn);

export const getCorrelationId = (): string | undefined => storage.getStore();
