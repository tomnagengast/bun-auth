import { test, expect, describe, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { initializeDatabase } from "../db/schema";
import {
  registerUser,
  loginUser,
  verifySession,
  logoutUser,
  cleanupExpiredSessions,
} from "./auth";

// create a test database
let testDb: Database;

beforeEach(() => {
  testDb = new Database(":memory:");
  initializeDatabase(testDb);
  testDb.run("pragma foreign_keys = on");
});

afterEach(() => {
  testDb.close();
});

describe("authentication service", () => {
  describe("registerUser", () => {
    test("should register a new user successfully", async () => {
      const result = await registerUser(
        "test@example.com",
        "password123",
        testDb,
      );

      expect(result.success).toBe(true);
      expect(result.userId).toBeDefined();
      expect(result.error).toBeUndefined();
    });

    test("should reject invalid email format", async () => {
      const result = await registerUser("invalid-email", "password123", testDb);

      expect(result.success).toBe(false);
      expect(result.error).toBe("invalid email format");
    });

    test("should reject short password", async () => {
      const result = await registerUser("test@example.com", "short", testDb);

      expect(result.success).toBe(false);
      expect(result.error).toBe("password must be at least 8 characters");
    });

    test("should reject duplicate email", async () => {
      await registerUser("test@example.com", "password123", testDb);
      const result = await registerUser(
        "test@example.com",
        "password456",
        testDb,
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe("email already registered");
    });

    test("should store hashed password not plain text", async () => {
      const password = "password123";
      const result = await registerUser("test@example.com", password, testDb);

      const user = testDb
        .query("select password_hash from users where id = ?")
        .get(result.userId!);

      expect(user).toBeDefined();
      expect((user as any).password_hash).not.toBe(password);
    });
  });

  describe("loginUser", () => {
    beforeEach(async () => {
      await registerUser("test@example.com", "password123", testDb);
    });

    test("should login with correct credentials", async () => {
      const result = await loginUser("test@example.com", "password123", testDb);

      expect(result.success).toBe(true);
      expect(result.sessionId).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.user?.email).toBe("test@example.com");
    });

    test("should reject non-existent email", async () => {
      const result = await loginUser(
        "nonexistent@example.com",
        "password123",
        testDb,
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe("invalid credentials");
    });

    test("should reject incorrect password", async () => {
      const result = await loginUser(
        "test@example.com",
        "wrongpassword",
        testDb,
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe("invalid credentials");
    });

    test("should create session in database", async () => {
      const result = await loginUser("test@example.com", "password123", testDb);

      const session = testDb
        .query("select * from sessions where id = ?")
        .get(result.sessionId!);

      expect(session).toBeDefined();
      expect((session as any).user_id).toBe(result.user!.id);
    });

    test("should set session expiration", async () => {
      const result = await loginUser("test@example.com", "password123", testDb);

      const session = testDb
        .query("select expires_at from sessions where id = ?")
        .get(result.sessionId!);

      expect(session).toBeDefined();
      const expiresAt = new Date((session as any).expires_at);
      const now = new Date();
      const daysDiff =
        (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

      expect(daysDiff).toBeGreaterThan(6);
      expect(daysDiff).toBeLessThan(8);
    });
  });

  describe("verifySession", () => {
    let sessionId: string;

    beforeEach(async () => {
      await registerUser("test@example.com", "password123", testDb);
      const result = await loginUser("test@example.com", "password123", testDb);
      sessionId = result.sessionId!;
    });

    test("should verify valid session", () => {
      const user = verifySession(sessionId, testDb);

      expect(user).toBeDefined();
      expect(user?.email).toBe("test@example.com");
    });

    test("should reject invalid session id", () => {
      const user = verifySession("invalid-session-id", testDb);

      expect(user).toBeNull();
    });

    test("should reject expired session", () => {
      // set session to expired
      testDb
        .query("update sessions set expires_at = ? where id = ?")
        .run(new Date(Date.now() - 1000).toISOString(), sessionId);

      const user = verifySession(sessionId, testDb);

      expect(user).toBeNull();
    });

    test("should delete expired session on verification", () => {
      // set session to expired
      testDb
        .query("update sessions set expires_at = ? where id = ?")
        .run(new Date(Date.now() - 1000).toISOString(), sessionId);

      verifySession(sessionId, testDb);

      const session = testDb
        .query("select * from sessions where id = ?")
        .get(sessionId);

      expect(session).toBeNull();
    });
  });

  describe("logoutUser", () => {
    let sessionId: string;

    beforeEach(async () => {
      await registerUser("test@example.com", "password123", testDb);
      const result = await loginUser("test@example.com", "password123", testDb);
      sessionId = result.sessionId!;
    });

    test("should delete session on logout", () => {
      const success = logoutUser(sessionId, testDb);

      expect(success).toBe(true);

      const session = testDb
        .query("select * from sessions where id = ?")
        .get(sessionId);

      expect(session).toBeNull();
    });

    test("should return true even for non-existent session", () => {
      const success = logoutUser("non-existent-session", testDb);

      expect(success).toBe(true);
    });
  });

  describe("cleanupExpiredSessions", () => {
    test("should remove expired sessions", async () => {
      await registerUser("test@example.com", "password123", testDb);
      const result = await loginUser("test@example.com", "password123", testDb);

      // set session to expired
      testDb
        .query("update sessions set expires_at = ?")
        .run(new Date(Date.now() - 1000).toISOString());

      const cleaned = cleanupExpiredSessions(testDb);

      expect(cleaned).toBe(1);

      const session = testDb
        .query("select * from sessions where id = ?")
        .get(result.sessionId!);

      expect(session).toBeNull();
    });

    test("should not remove valid sessions", async () => {
      await registerUser("test@example.com", "password123", testDb);
      const result = await loginUser("test@example.com", "password123", testDb);

      const cleaned = cleanupExpiredSessions(testDb);

      expect(cleaned).toBe(0);

      const session = testDb
        .query("select * from sessions where id = ?")
        .get(result.sessionId!);

      expect(session).toBeDefined();
    });

    test("should return count of cleaned sessions", async () => {
      // create multiple expired sessions
      await registerUser("test1@example.com", "password123", testDb);
      await registerUser("test2@example.com", "password123", testDb);
      await registerUser("test3@example.com", "password123", testDb);

      await loginUser("test1@example.com", "password123", testDb);
      await loginUser("test2@example.com", "password123", testDb);
      await loginUser("test3@example.com", "password123", testDb);

      // set all sessions to expired
      testDb
        .query("update sessions set expires_at = ?")
        .run(new Date(Date.now() - 1000).toISOString());

      const cleaned = cleanupExpiredSessions(testDb);

      expect(cleaned).toBe(3);
    });
  });
});
