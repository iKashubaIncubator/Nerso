import { ConsoleLogger } from '@nestjs/common';
import { getCorrelationId } from './correlation.js';

/** One JSON object per line, with the service name and the current correlation id. */
export class JsonLogger extends ConsoleLogger {
  constructor(private readonly service: string) {
    super({ json: true });
  }

  protected override getJsonLogObject(
    ...args: Parameters<ConsoleLogger['getJsonLogObject']>
  ) {
    return {
      ...super.getJsonLogObject(...args),
      service: this.service,
      correlationId: getCorrelationId(),
    };
  }
}
