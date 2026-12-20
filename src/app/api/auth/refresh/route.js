import {
  attachSessionCookie,
  createSession,
  fail,
  getSessionFromRequest,
  ok,
  revokeSessionFromRequest,
} from "@/lib/server/auth";

export async function POST(req) {
  try {
    const existing = await getSessionFromRequest(req);
    if (!existing) {
      return fail("SESSION_EXPIRED", "Your session has expired. Please sign in again.", 401);
    }

    await revokeSessionFromRequest(req);
    const rotated = await createSession(existing.user.id, {
      rememberMe: existing.rememberMe,
      req,
    });

    const response = ok({ user: existing.user }, "Session refreshed.", 200);
    return attachSessionCookie(response, rotated.rawToken, rotated.rememberMe);
  } catch (err) {
    console.error("[auth/refresh] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
