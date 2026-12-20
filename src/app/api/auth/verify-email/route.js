import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { hashToken } from "@/lib/server/crypto";
import { fail, findUserWithProfileById, formatPublicUser, ok } from "@/lib/server/auth";

const verifySchema = z.object({
  token: z.string().trim().min(10, "Verification token is required."),
});

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return fail("INVALID_TOKEN", "This link is invalid. Request a new one to continue.", 400);
    }

    const sql = getDb();
    const tokenHash = hashToken(parsed.data.token);
    const rows = await sql`
      SELECT * FROM auth_tokens
      WHERE token_hash = ${tokenHash} AND purpose = 'email_verification'
      LIMIT 1
    `;

    const tokenRow = rows[0];
    if (!tokenRow) {
      return fail("INVALID_TOKEN", "This link is invalid. Request a new one to continue.", 400);
    }

    if (tokenRow.used_at) {
      // Idempotent success if user is already verified
      const existingUser = await findUserWithProfileById(tokenRow.user_id);
      if (existingUser?.email_verified) {
        return ok(
          {
            user: formatPublicUser(existingUser),
            next: existingUser.role === "artisan" ? "profile" : "login",
          },
          "Your email address is already verified.",
          200
        );
      }
      return fail("INVALID_TOKEN", "This link has already been used.", 400);
    }

    if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      return fail("TOKEN_EXPIRED", "This link has expired. Request a new one to continue.", 400);
    }

    await sql`UPDATE auth_tokens SET used_at = NOW() WHERE id = ${tokenRow.id}`;
    await sql`UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = ${tokenRow.user_id}`;

    const userRow = await findUserWithProfileById(tokenRow.user_id);
    const publicUser = formatPublicUser(userRow);

    return ok(
      {
        user: publicUser,
        next: publicUser?.role === "artisan" ? "profile" : "login",
      },
      "Your email address has been verified.",
      200
    );
  } catch (err) {
    console.error("[auth/verify-email] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
