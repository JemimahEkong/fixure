import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { generateOpaqueToken } from "@/lib/server/crypto";
import { sendVerificationEmail } from "@/lib/server/email";
import {
  checkRateLimit,
  fail,
  findUserWithProfileByEmail,
  getClientIp,
  ok,
  recordRateLimitHit,
} from "@/lib/server/auth";

const resendSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = resendSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Please enter a valid email address.", 422, {
        email: "Enter a valid email address.",
      });
    }

    const { email } = parsed.data;
    const ip = getClientIp(req);
    const rl = await checkRateLimit(`resend:${ip}:${email}`, { maxAttempts: 4, windowMs: 10 * 60 * 1000 });
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a moment and try again.", 429);
    }
    await recordRateLimitHit(`resend:${ip}:${email}`, { maxAttempts: 4, windowMs: 10 * 60 * 1000 });

    const userRow = await findUserWithProfileByEmail(email);
    if (userRow && userRow.account_status === "active" && !userRow.email_verified) {
      const sql = getDb();
      // Invalidate previous unredeemed tokens
      await sql`
        UPDATE auth_tokens
        SET used_at = NOW()
        WHERE user_id = ${userRow.id} AND purpose = 'email_verification' AND used_at IS NULL
      `;
      const { raw: verifyToken, hash: tokenHash } = generateOpaqueToken("verify_");
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await sql`
        INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
        VALUES (${userRow.id}, 'email_verification', ${tokenHash}, ${expiresAt})
      `;
      await sendVerificationEmail({
        to: userRow.email,
        firstName: userRow.first_name,
        token: verifyToken,
        req,
      });
    }

    return ok(
      null,
      "If that account still needs verification, a new verification link is on its way.",
      200
    );
  } catch (err) {
    console.error("[auth/resend-verification] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
