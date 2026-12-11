import { z } from 'zod';

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

/**
 * Environment schema. The app refuses to start when a value is missing or invalid,
 * so misconfiguration shows up at boot instead of at the first request.
 */
export const envSchema = z
  .object({
    // Required, so a production deploy can't silently run with development behaviour.
    NODE_ENV: z.enum(['development', 'test', 'production']),
    PORT: z.coerce.number().int().positive().default(4001),
    API_PREFIX: z.string().min(1).default('api/v1'),

    // Database: either DATABASE_URL, or the individual parts below.
    DATABASE_URL: z.string().optional(),
    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().int().positive().default(5432),
    DB_USER: z.string().optional(),
    DB_PASSWORD: z.string().optional(),
    DB_NAME: z.string().min(1).default('app_db'),
    DB_SCHEMA: z.string().min(1).default('public'),
    DB_SSL: booleanString,

    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    PASSWORD_RESET_EXPIRES_MINUTES: z.coerce.number().int().positive().default(30),
    FRONTEND_URL: z.url().default('http://localhost:5173'),

    CORS_ORIGINS: z.string().default('http://localhost:5173'),
    SWAGGER_ENABLED: booleanString,
    // Number of reverse proxies in front of the app (0 = none). Needed for correct client IPs.
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60_000),
    THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && env.JWT_SECRET.length < 32) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET must be at least 32 characters in production',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/** Used by ConfigModule.forRoot({ validate }). Empty strings count as "not set". */
export function validateEnv(raw: Record<string, unknown>): Env {
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== ''));
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  return result.data;
}
