import { existsSync } from 'node:fs';

import { defineConfig } from 'prisma/config';

import { databaseUrlFromProcessEnv } from './src/config/database.config.js';

// The Prisma CLI does not read .env by itself. Load the same files the app uses;
// values already set in the shell win, and .env.local wins over .env.
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrlFromProcessEnv(),
  },
});
