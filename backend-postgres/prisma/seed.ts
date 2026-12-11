/**
 * Creates (or updates) an admin user from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD.
 * Run with `npm run db:seed`. Safe to run more than once.
 */
import { existsSync } from 'node:fs';

import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';

import { databaseUrlFromProcessEnv } from '../src/config/database.config.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
if (existsSync('.env')) process.loadEnvFile('.env');

const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.SEED_ADMIN_PASSWORD;

if (!email || !password || password.length < 8) {
  process.stderr.write(
    'Skipping seed: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars) in .env\n',
  );
  process.exit(0);
}

const connectionString = databaseUrlFromProcessEnv();
const schema = new URL(connectionString).searchParams.get('schema') ?? undefined;
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }, { schema }) });

try {
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: 'admin', isActive: true },
    create: { email, name: 'Admin', passwordHash, role: 'admin' },
  });
  process.stdout.write(`Admin user ready: ${admin.email}\n`);
} finally {
  await prisma.$disconnect();
}
