#!/usr/bin/env node
/**
 * One-time setup after cloning:
 *   1. installs dependencies in the root and in each app (each has its own lock file)
 *   2. creates each app's .env from .env.example when it does not exist yet
 *
 * Usage: npm run setup              (all apps)
 *        npm run setup -- frontend backend-postgres   (only the apps named)
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const allApps = ['frontend', 'backend-mongo', 'backend-postgres'];
const requested = process.argv.slice(2);
const apps = requested.length ? requested : allApps;

const unknown = apps.filter((app) => !allApps.includes(app));
if (unknown.length) {
  console.error(`Unknown app(s): ${unknown.join(', ')}. Choose from: ${allApps.join(', ')}`);
  process.exit(1);
}

function npmInstall(cwd, label) {
  console.log(`\n> Installing dependencies: ${label}`);
  const result = spawnSync('npm', ['install'], {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    console.error(`npm install failed in ${label}`);
    process.exit(result.status ?? 1);
  }
}

npmInstall(root, 'root');

for (const app of apps) {
  const appDir = join(root, app);
  npmInstall(appDir, app);

  const example = join(appDir, '.env.example');
  const target = join(appDir, '.env');
  if (existsSync(example) && !existsSync(target)) {
    copyFileSync(example, target);
    console.log(`  created ${app}/.env from .env.example: fill in your values`);
  }
}

console.log(`
Setup complete. Next steps:
  1. Fill in the database credentials in backend-mongo/.env and/or backend-postgres/.env
  2. Postgres only: npm run db:migrate && npm run db:seed
  3. Start the frontend with a backend:
       npm run dev:mongo      (frontend + backend-mongo)
       npm run dev:postgres   (frontend + backend-postgres)
`);
