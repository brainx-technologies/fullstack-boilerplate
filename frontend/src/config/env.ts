/**
 * Typed, validated access to Vite env vars.
 * Kept dependency free so it does not pull a schema library into the entry chunk.
 */

function read(name: keyof ImportMetaEnv, fallback: string): string {
  const value: unknown = import.meta.env[name];
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string') {
    throw new Error(`Invalid frontend environment: ${name} must be a string`);
  }
  return value.trim();
}

export const env = {
  VITE_APP_NAME: read('VITE_APP_NAME', 'App'),
  VITE_API_BASE_URL: read('VITE_API_BASE_URL', '/api/v1'),
} as const;
