/**
 * Hash a password using Bun's built-in password hashing (uses Argon2)
 */
export async function hashPassword(password: string): Promise<string> {
  return await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456, // 19 MiB
    timeCost: 2,
  });
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return await Bun.password.verify(password, hash);
}

/**
 * Generate a cryptographically secure random session ID
 */
export function generateSessionId(): string {
  return crypto.randomUUID();
}
