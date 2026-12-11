import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/**
 * A valid bcrypt hash of a random value. Comparing against it when no user exists keeps
 * login time the same for unknown emails and wrong passwords.
 */
const TIMING_DUMMY_HASH = bcrypt.hashSync('timing-equalizer', SALT_ROUNDS);

/** Same cost as verifyPassword; always false. Use when the account was not found. */
export async function verifyAgainstDummy(plain: string): Promise<false> {
  await bcrypt.compare(plain, TIMING_DUMMY_HASH);
  return false;
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
