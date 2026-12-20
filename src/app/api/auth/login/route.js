import { z } from "zod";
import { verifyPassword } from "@/lib/server/crypto";
import {
  attachSessionCookie,
  checkRateLimit,
  clearRateLimit,
  createSession,
  fail,
  findUserWithProfileByEmail,
  formatPublicUser,
  getClientIp,
  ok,
  recordRateLimitHit,
} from "@/lib/server/auth";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(false),
});

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "form";
        if (!errors[key]) errors[key] = issue.message;
      }
      return fail("VALIDATION_ERROR", "Please check the highlighted fields and try again.", 422, errors);
    }

    const { email, password, rememberMe } = parsed.data;
    const ip = getClientIp(req);
    const ipKey = `login:ip:${ip}`;
    const emailKey = `login:email:${email}`;

    const [ipLimit, emailLimit] = await Promise.all([
      checkRateLimit(ipKey, { maxAttempts: 15 }),
      checkRateLimit(emailKey, { maxAttempts: 6 }),
    ]);

    if (!ipLimit.allowed || !emailLimit.allowed) {
      return fail("TOO_MANY_ATTEMPTS", "Too many sign-in attempts. Please wait a few minutes and try again.", 429);
    }

    const userRow = await findUserWithProfileByEmail(email);
    const valid = userRow ? verifyPassword(password, userRow.password_hash) : false;

    if (!userRow || !valid) {
      await Promise.all([
        recordRateLimitHit(ipKey, { maxAttempts: 15 }),
        recordRateLimitHit(emailKey, { maxAttempts: 6 }),
      ]);
      return fail("INVALID_CREDENTIALS", "The email or password you entered doesn't match our records.", 401);
    }

    if (userRow.account_status === "suspended") {
      return fail(
        "ACCOUNT_SUSPENDED",
        "This account has been suspended. Contact Fixure support if you need help.",
        403
      );
    }

    if (userRow.account_status === "disabled") {
      return fail(
        "ACCOUNT_DISABLED",
        "This account is no longer active. Contact Fixure support if you need help.",
        403
      );
    }

    if (!userRow.email_verified) {
      return fail(
        "EMAIL_NOT_VERIFIED",
        "Please verify your email address before signing in.",
        403
      );
    }

    await clearRateLimit(emailKey);

    const session = await createSession(userRow.id, { rememberMe, req });
    const response = ok({ user: formatPublicUser(userRow) }, "Signed in.", 200);
    return attachSessionCookie(response, session.rawToken, rememberMe);
  } catch (err) {
    console.error("[auth/login] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
