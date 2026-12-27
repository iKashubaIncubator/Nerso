import { ConfigModule, type ConfigModuleOptions } from '@nestjs/config';

/** Global ConfigModule that refuses to boot when the environment does not match the schema. */
export const envConfigModule = (
  validationSchema: NonNullable<ConfigModuleOptions['validationSchema']>,
) => ConfigModule.forRoot({ isGlobal: true, validationSchema });
