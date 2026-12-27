import { runWithCorrelationId } from '@app/logger';
import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import { finalize, Observable } from 'rxjs';
import { readCorrelationId } from './rpc-correlation.js';

/** Runs the pipes and the handler of a message under the caller's correlation id. */
@Injectable()
export class RpcCorrelationInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RPC');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const correlationId = readCorrelationId(context.switchToRpc().getData());
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    const startedAt = performance.now();

    return new Observable((subscriber) =>
      runWithCorrelationId(correlationId, () =>
        next
          .handle()
          .pipe(
            finalize(() =>
              runWithCorrelationId(correlationId, () =>
                this.logger.log(
                  `${handler} ${Math.round(performance.now() - startedAt)}ms`,
                ),
              ),
            ),
          )
          .subscribe(subscriber),
      ),
    );
  }
}
