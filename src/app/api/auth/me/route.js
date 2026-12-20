import { fail, getSessionFromRequest, ok } from "@/lib/server/auth";

export async function GET(req) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return fail("UNAUTHENTICATED", "Your session has ended. Please sign in again.", 401);
    }
    return ok({ user: session.user }, "", 200);
  } catch (err) {
    console.error("[auth/me] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
