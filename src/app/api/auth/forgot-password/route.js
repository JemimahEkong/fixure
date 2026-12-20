import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { generateOpaqueToken } from "@/lib/server/crypto";
import { sendPasswordResetEmail } from "@/lib/server/email";
import {
  checkRateLimit,
  fail,
  findUserWithProfileByEmail,
  getClientIp,
  ok,
  recordRateLimitHit,
} from "@/lib/server/auth";

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Please enter a valid email address.", 422, {
        email: "Enter a valid email address.",
      });
    }

    const { email } = parsed.data;
    const ip = getClientIp(req);
    const rl = await checkRateLimit(`forgot:${ip}`, { maxAttempts: 8, windowMs: 15 * 60 * 1000 });
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a moment and try again.", 429);
    }
    await recordRateLimitHit(`forgot:${ip}`, { maxAttempts: 8, windowMs: 15 * 60 * 1000 });

    const userRow = await findUserWithProfileByEmail(email);
    if (userRow && userRow.account_status === "active") {
      const sql = getDb();
      await sql`
        UPDATE auth_tokens
        SET used_at = NOW()
        WHERE user_id = ${userRow.id} AND purpose = 'password_reset' AND used_at IS NULL
      `;
      const { raw: resetToken, hash: tokenHash } = generateOpaqueToken("reset_");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await sql`
        INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
        VALUES (${userRow.id}, 'password_reset', ${tokenHash}, ${expiresAt})
      `;
      await sendPasswordResetEmail({
        to: userRow.email,
        firstName: userRow.first_name,
        token: resetToken,
        req,
      });
    }

    return ok(
      null,
      "If an account exists for that email, a password reset link has been sent.",
      200
    );
  } catch (err) {
    console.error("[auth/forgot-password] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
