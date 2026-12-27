import { ErrorCode } from '@app/contracts';
import {
  type ArgumentMetadata,
  Injectable,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { AppError } from '../errors/app-error.js';
import { findNullBytes } from './find-null-bytes.js';
import { toFieldErrors, type ValidationIssue } from './to-field-errors.js';

/**
 * Nest's schema pipe, but failing with an AppError. `exceptionFactory` is not enough here:
 * it does not receive the parameter name, which becomes the `field` of `@Param('id')`.
 */
@Injectable()
export class SchemaValidationPipe extends StandardSchemaValidationPipe {
  override async transform<T = unknown>(
    value: T,
    metadata: ArgumentMetadata,
  ): Promise<T> {
    const { schema, data } = metadata;
    if (!schema || !this.toValidate(metadata)) return value;

    this.stripProtoKeys(value);
    const result = await this.validate(value, schema);
    if (result.issues) throw validationError(result.issues, data);

    const nullBytes = findNullBytes(result.value);
    if (nullBytes.length) throw validationError(nullBytes, data);
    return result.value as T;
  }
}

const validationError = (issues: readonly ValidationIssue[], root?: string) =>
  new AppError(ErrorCode.ValidationError, 'Validation failed', {
    errors: toFieldErrors(issues, root),
  });
