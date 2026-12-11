import { type Env } from './env.validation.js';

export type MongoEnv = Pick<
  Env,
  | 'MONGO_URI'
  | 'MONGO_HOST'
  | 'MONGO_PORT'
  | 'MONGO_USER'
  | 'MONGO_PASSWORD'
  | 'MONGO_DB_NAME'
  | 'MONGO_AUTH_SOURCE'
>;

/**
 * Builds the MongoDB connection string. MONGO_URI wins when it is set
 * (for example a MongoDB Atlas mongodb+srv:// URI); otherwise the URI is
 * assembled from MONGO_HOST, MONGO_PORT, MONGO_USER and MONGO_PASSWORD.
 */
export function buildMongoUri(env: MongoEnv): string {
  if (env.MONGO_URI) {
    return env.MONGO_URI;
  }

  const credentials =
    env.MONGO_USER && env.MONGO_PASSWORD
      ? `${encodeURIComponent(env.MONGO_USER)}:${encodeURIComponent(env.MONGO_PASSWORD)}@`
      : '';
  const authSource = credentials ? `?authSource=${encodeURIComponent(env.MONGO_AUTH_SOURCE)}` : '';

  return `mongodb://${credentials}${env.MONGO_HOST}:${env.MONGO_PORT}/${env.MONGO_DB_NAME}${authSource}`;
}
