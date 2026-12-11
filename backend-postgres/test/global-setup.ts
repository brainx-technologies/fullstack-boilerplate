import { execSync } from 'node:child_process';

import { useTestDatabase } from './test-env.js';

/** Creates the test database if needed and applies all migrations to it. */
export default function setup(): void {
  useTestDatabase();
  // Test-only helper running the project's own Prisma CLI.
  // eslint-disable-next-line sonarjs/no-os-command-from-path
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
}
