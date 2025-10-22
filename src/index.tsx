import { serve } from "bun";
import index from "./index.html";
import {
  registerUser,
  loginUser,
  logoutUser,
  cleanupExpiredSessions,
} from "./services/auth";
import { requireAuth, optionalAuth, type AuthRequest } from "./middleware/auth";

// Clean up expired sessions on startup and periodically
cleanupExpiredSessions();
setInterval(
  () => {
    const cleaned = cleanupExpiredSessions();
    if (cleaned > 0) {
      console.log(`🧹 cleaned up ${cleaned} expired sessions`);
    }
  },
  60 * 60 * 1000,
); // every hour

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async (req) => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/auth/register": {
      async POST(req) {
        try {
          const body = await req.json();
          const { email, password } = body;

          if (!email || !password) {
            return Response.json(
              { error: "email and password required" },
              { status: 400 },
            );
          }

          const result = await registerUser(email, password);

          if (!result.success) {
            return Response.json({ error: result.error }, { status: 400 });
          }

          return Response.json(
            { message: "registration successful", userId: result.userId },
            { status: 201 },
          );
        } catch (error) {
          console.error("register error:", error);
          return Response.json({ error: "invalid request" }, { status: 400 });
        }
      },
    },

    "/api/auth/login": {
      async POST(req) {
        try {
          const body = await req.json();
          const { email, password } = body;

          if (!email || !password) {
            return Response.json(
              { error: "email and password required" },
              { status: 400 },
            );
          }

          const result = await loginUser(email, password);

          if (!result.success) {
            return Response.json({ error: result.error }, { status: 401 });
          }

          // Set session cookie
          return Response.json(
            {
              message: "login successful",
              user: {
                id: result.user!.id,
                email: result.user!.email,
                created_at: result.user!.created_at,
              },
            },
            {
              status: 200,
              headers: {
                "Set-Cookie": `session=${result.sessionId}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Strict`,
              },
            },
          );
        } catch (error) {
          console.error("login error:", error);
          return Response.json({ error: "invalid request" }, { status: 400 });
        }
      },
    },

    "/api/auth/logout": {
      POST: requireAuth(async (req: AuthRequest) => {
        if (req.sessionId) {
          logoutUser(req.sessionId);
        }

        return Response.json(
          { message: "logout successful" },
          {
            status: 200,
            headers: {
              "Set-Cookie":
                "session=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict",
            },
          },
        );
      }),
    },

    "/api/auth/me": {
      GET: requireAuth((req: AuthRequest) => {
        return Response.json({
          user: {
            id: req.user!.id,
            email: req.user!.email,
            created_at: req.user!.created_at,
          },
        });
      }),
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
