import { createHash, randomBytes } from 'node:crypto';

/** A URL-safe random token (256 bits). Send it to the user; store only its hash. */
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
