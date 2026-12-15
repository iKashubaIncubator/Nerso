import { z } from 'zod';

export const envSchema = z.object({
  FILES_HOST: z.string().default('127.0.0.1'),
  FILES_PORT: z.coerce.number().int().default(4001),
  // Later: AWS_REGION, S3_BUCKET, ... (credentials come from the AWS default provider chain / IAM role)
});
