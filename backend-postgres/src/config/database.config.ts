export interface PostgresEnv {
  DATABASE_URL?: string;
  DB_HOST: string;
  DB_PORT: number;
  DB_USER?: string;
  DB_PASSWORD?: string;
  DB_NAME: string;
  DB_SCHEMA: string;
  DB_SSL: boolean;
}

/**
 * Builds the PostgreSQL connection string. DATABASE_URL wins when it is set
 * (for example a hosted database such as RDS, Neon or Supabase); otherwise the URL
 * is assembled from DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME.
 *
 * Used by the app (PrismaService) and by the Prisma CLI (prisma.config.ts), so
 * migrations and the running app always talk to the same database.
 */
export function buildDatabaseUrl(env: PostgresEnv): string {
  if (env.DATABASE_URL) {
    return env.DATABASE_URL;
  }

  const user = env.DB_USER ? encodeURIComponent(env.DB_USER) : '';
  const password = env.DB_PASSWORD ? `:${encodeURIComponent(env.DB_PASSWORD)}` : '';
  const credentials = user ? `${user}${password}@` : '';

  const params = new URLSearchParams({ schema: env.DB_SCHEMA });
  if (env.DB_SSL) {
    params.set('sslmode', 'require');
  }

  return `postgresql://${credentials}${env.DB_HOST}:${env.DB_PORT}/${encodeURIComponent(env.DB_NAME)}?${params.toString()}`;
}

/** Reads the database settings straight from process.env (for scripts outside Nest). */
export function databaseUrlFromProcessEnv(): string {
  const env = process.env;
  return buildDatabaseUrl({
    DATABASE_URL: env.DATABASE_URL || undefined,
    DB_HOST: env.DB_HOST || 'localhost',
    DB_PORT: Number(env.DB_PORT || 5432),
    DB_USER: env.DB_USER || undefined,
    DB_PASSWORD: env.DB_PASSWORD || undefined,
    DB_NAME: env.DB_NAME || 'app_db',
    DB_SCHEMA: env.DB_SCHEMA || 'public',
    DB_SSL: env.DB_SSL === 'true',
  });
}
