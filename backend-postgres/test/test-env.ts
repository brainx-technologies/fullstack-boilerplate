import { existsSync } from 'node:fs';

/**
 * Points the e2e tests at a separate database so they never touch development data:
 * - TEST_DATABASE_URL, if set, is used as is;
 * - otherwise, with the DB_* parts, the database name gets a `_test` suffix.
 */
export function useTestDatabase(): void {
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  if (existsSync('.env')) process.loadEnvFile('.env');

  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  } else if (process.env.DATABASE_URL) {
    throw new Error(
      'DATABASE_URL is set: also set TEST_DATABASE_URL so e2e tests use a separate database',
    );
  } else {
    const name = process.env.DB_NAME || 'app_db';
    if (!name.endsWith('_test')) process.env.DB_NAME = `${name}_test`;
  }

  process.env.NODE_ENV = 'test';
  process.env.SWAGGER_ENABLED = 'false';
  process.env.JWT_SECRET ||= 'e2e-secret-e2e-secret-e2e-secret-123';
}
