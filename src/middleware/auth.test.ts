import { test, expect, describe, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { initializeDatabase } from "../db/schema";
import { registerUser, loginUser } from "../services/auth";
import { requireAuth, optionalAuth, type AuthRequest } from "./auth";

// create a test database
let testDb: Database;
let sessionId: string;

beforeEach(async () => {
  testDb = new Database(":memory:");
  initializeDatabase(testDb);
  testDb.run("pragma foreign_keys = on");

  // create a test user and session
  await registerUser("test@example.com", "password123", testDb);
  const result = await loginUser("test@example.com", "password123", testDb);
  sessionId = result.sessionId!;
});

afterEach(() => {
  testDb.close();
});

describe("authentication middleware", () => {
  describe("requireAuth", () => {
    test("should allow request with valid session", async () => {
      const handler = requireAuth((req: AuthRequest) => {
        expect(req.user).toBeDefined();
        expect(req.user?.email).toBe("test@example.com");
        expect(req.sessionId).toBe(sessionId);
        return Response.json({ success: true });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: `session=${sessionId}`,
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    test("should reject request without session cookie", async () => {
      const handler = requireAuth((req: AuthRequest) => {
        return Response.json({ success: true });
      }, testDb);

      const req = new Request("http://localhost/test") as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("authentication required");
    });

    test("should reject request with invalid session", async () => {
      const handler = requireAuth((req: AuthRequest) => {
        return Response.json({ success: true });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: "session=invalid-session-id",
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("invalid or expired session");
    });

    test("should reject request with expired session", async () => {
      // set session to expired
      testDb
        .query("update sessions set expires_at = ? where id = ?")
        .run(new Date(Date.now() - 1000).toISOString(), sessionId);

      const handler = requireAuth((req: AuthRequest) => {
        return Response.json({ success: true });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: `session=${sessionId}`,
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("invalid or expired session");
    });

    test("should handle multiple cookies", async () => {
      const handler = requireAuth((req: AuthRequest) => {
        expect(req.user).toBeDefined();
        return Response.json({ success: true });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: `other=value; session=${sessionId}; another=value`,
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });

  describe("optionalAuth", () => {
    test("should attach user when session is valid", async () => {
      const handler = optionalAuth((req: AuthRequest) => {
        expect(req.user).toBeDefined();
        expect(req.user?.email).toBe("test@example.com");
        expect(req.sessionId).toBe(sessionId);
        return Response.json({ authenticated: !!req.user });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: `session=${sessionId}`,
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.authenticated).toBe(true);
    });

    test("should not fail without session cookie", async () => {
      const handler = optionalAuth((req: AuthRequest) => {
        expect(req.user).toBeUndefined();
        expect(req.sessionId).toBeUndefined();
        return Response.json({ authenticated: !!req.user });
      }, testDb);

      const req = new Request("http://localhost/test") as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.authenticated).toBe(false);
    });

    test("should not fail with invalid session", async () => {
      const handler = optionalAuth((req: AuthRequest) => {
        expect(req.user).toBeUndefined();
        return Response.json({ authenticated: !!req.user });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: "session=invalid-session-id",
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.authenticated).toBe(false);
    });

    test("should not attach user when session is expired", async () => {
      // set session to expired
      testDb
        .query("update sessions set expires_at = ? where id = ?")
        .run(new Date(Date.now() - 1000).toISOString(), sessionId);

      const handler = optionalAuth((req: AuthRequest) => {
        expect(req.user).toBeUndefined();
        return Response.json({ authenticated: !!req.user });
      }, testDb);

      const req = new Request("http://localhost/test", {
        headers: {
          cookie: `session=${sessionId}`,
        },
      }) as AuthRequest;

      const response = await handler(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.authenticated).toBe(false);
    });
  });
});
