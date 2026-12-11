import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';

import { buildDatabaseUrl } from '../config/database.config.js';
import { type Env } from '../config/env.validation.js';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService<Env, true>) {
    const connectionString = buildDatabaseUrl({
      DATABASE_URL: config.get('DATABASE_URL', { infer: true }),
      DB_HOST: config.get('DB_HOST', { infer: true }),
      DB_PORT: config.get('DB_PORT', { infer: true }),
      DB_USER: config.get('DB_USER', { infer: true }),
      DB_PASSWORD: config.get('DB_PASSWORD', { infer: true }),
      DB_NAME: config.get('DB_NAME', { infer: true }),
      DB_SCHEMA: config.get('DB_SCHEMA', { infer: true }),
      DB_SSL: config.get('DB_SSL', { infer: true }),
    });
    const schema = new URL(connectionString).searchParams.get('schema') ?? undefined;
    super({ adapter: new PrismaPg({ connectionString }, { schema }) });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
