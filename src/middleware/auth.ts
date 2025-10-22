import { verifySession } from "../services/auth";
import type { Database } from "bun:sqlite";
import type { User } from "../db/schema";
import defaultDb from "../db";

export interface AuthRequest extends Request {
  user?: User;
  sessionId?: string;
}

/**
 * Extract session ID from cookie header
 */
function getSessionFromCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";").map((c) => c.trim());
  const sessionCookie = cookies.find((c) => c.startsWith("session="));

  if (!sessionCookie) return null;

  return sessionCookie.split("=")[1] || null;
}

/**
 * Middleware to check authentication
 */
export function requireAuth(
  handler: (req: AuthRequest) => Response | Promise<Response>,
  db: Database = defaultDb,
) {
  return async (req: AuthRequest): Promise<Response> => {
    const sessionId = getSessionFromCookie(req.headers.get("cookie"));

    if (!sessionId) {
      return Response.json(
        { error: "authentication required" },
        { status: 401 },
      );
    }

    const user = verifySession(sessionId, db);

    if (!user) {
      return Response.json(
        { error: "invalid or expired session" },
        { status: 401 },
      );
    }

    // Attach user and sessionId to request
    req.user = user;
    req.sessionId = sessionId;

    return handler(req);
  };
}

/**
 * Middleware to optionally check authentication (doesn't fail if not authenticated)
 */
export function optionalAuth(
  handler: (req: AuthRequest) => Response | Promise<Response>,
  db: Database = defaultDb,
) {
  return async (req: AuthRequest): Promise<Response> => {
    const sessionId = getSessionFromCookie(req.headers.get("cookie"));

    if (sessionId) {
      const user = verifySession(sessionId, db);
      if (user) {
        req.user = user;
        req.sessionId = sessionId;
      }
    }

    return handler(req);
  };
}
