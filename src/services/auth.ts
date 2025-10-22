import defaultDb from "../db";
import type { Database } from "bun:sqlite";
import type { User, Session } from "../db/schema";
import { hashPassword, verifyPassword, generateSessionId } from "../lib/crypto";

const SESSION_DURATION_DAYS = 7;

/**
 * Register a new user
 */
export async function registerUser(
  email: string,
  password: string,
  db: Database = defaultDb,
): Promise<{ success: boolean; error?: string; userId?: number }> {
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "invalid email format" };
  }

  // Validate password strength
  if (password.length < 8) {
    return { success: false, error: "password must be at least 8 characters" };
  }

  // Check if user already exists
  const existingUser = db
    .query<User, string>("select * from users where email = ?")
    .get(email);

  if (existingUser) {
    return { success: false, error: "email already registered" };
  }

  try {
    // Hash password and create user
    const passwordHash = await hashPassword(password);

    const result = db
      .query("insert into users (email, password_hash) values (?, ?)")
      .run(email, passwordHash);

    return { success: true, userId: Number(result.lastInsertRowid) };
  } catch (error) {
    console.error("registration error:", error);
    return { success: false, error: "registration failed" };
  }
}

/**
 * Authenticate a user and create a session
 */
export async function loginUser(
  email: string,
  password: string,
  db: Database = defaultDb,
): Promise<{
  success: boolean;
  error?: string;
  sessionId?: string;
  user?: User;
}> {
  // Find user by email
  const user = db
    .query<User, string>("select * from users where email = ?")
    .get(email);

  if (!user) {
    return { success: false, error: "invalid credentials" };
  }

  // Verify password
  const isValid = await verifyPassword(password, user.password_hash);
  if (!isValid) {
    return { success: false, error: "invalid credentials" };
  }

  try {
    // Create session
    const sessionId = generateSessionId();
    const expiresAt = new Date(
      Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000,
    ).toISOString();

    db.query(
      "insert into sessions (id, user_id, expires_at) values (?, ?, ?)",
    ).run(sessionId, user.id, expiresAt);

    return { success: true, sessionId, user };
  } catch (error) {
    console.error("login error:", error);
    return { success: false, error: "login failed" };
  }
}

/**
 * Verify a session and return the user
 */
export function verifySession(
  sessionId: string,
  db: Database = defaultDb,
): User | null {
  const result = db
    .query<User & { expires_at: string }, string>(
      `select users.*, sessions.expires_at
       from sessions
       join users on sessions.user_id = users.id
       where sessions.id = ?`,
    )
    .get(sessionId);

  if (!result) {
    return null;
  }

  // Check if session is expired
  if (new Date(result.expires_at) < new Date()) {
    // Delete expired session
    db.query("delete from sessions where id = ?").run(sessionId);
    return null;
  }

  return result;
}

/**
 * Logout a user by deleting their session
 */
export function logoutUser(
  sessionId: string,
  db: Database = defaultDb,
): boolean {
  try {
    db.query("delete from sessions where id = ?").run(sessionId);
    return true;
  } catch (error) {
    console.error("logout error:", error);
    return false;
  }
}

/**
 * Clean up expired sessions
 */
export function cleanupExpiredSessions(db: Database = defaultDb): number {
  const result = db
    .query("delete from sessions where expires_at < ?")
    .run(new Date().toISOString());

  return result.changes;
}
