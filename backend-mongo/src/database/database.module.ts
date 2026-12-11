import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { buildMongoUri } from '../config/database.config.js';
import { type Env } from '../config/env.validation.js';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const dbName = config.get('MONGO_DB_NAME', { infer: true });
        return {
          uri: buildMongoUri({
            MONGO_URI: config.get('MONGO_URI', { infer: true }),
            MONGO_HOST: config.get('MONGO_HOST', { infer: true }),
            MONGO_PORT: config.get('MONGO_PORT', { infer: true }),
            MONGO_USER: config.get('MONGO_USER', { infer: true }),
            MONGO_PASSWORD: config.get('MONGO_PASSWORD', { infer: true }),
            MONGO_DB_NAME: dbName,
            MONGO_AUTH_SOURCE: config.get('MONGO_AUTH_SOURCE', { infer: true }),
          }),
          // dbName also applies when MONGO_URI has no database path (e.g. Atlas).
          dbName,
          serverSelectionTimeoutMS: 5_000,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
