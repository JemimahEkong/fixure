import { clearSessionCookie, ok, revokeSessionFromRequest } from "@/lib/server/auth";

export async function POST(req) {
  try {
    await revokeSessionFromRequest(req);
  } catch (err) {
    console.error("[auth/logout] revoke error:", err);
  }
  const response = ok(null, "Signed out.", 200);
  return clearSessionCookie(response);
}
