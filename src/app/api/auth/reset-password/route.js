import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { hashPassword, hashToken } from "@/lib/server/crypto";
import { sendPasswordChangedEmail } from "@/lib/server/email";
import { clearSessionCookie, fail, findUserWithProfileById, ok } from "@/lib/server/auth";

const resetSchema = z.object({
  token: z.string().trim().min(10, "Reset token is required."),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128)
    .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v), {
      message: "Password must include uppercase, lowercase, and a number.",
    }),
});

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "form";
        if (!errors[key]) errors[key] = issue.message;
      }
      if (errors.token) {
        return fail("INVALID_TOKEN", "This link is invalid. Request a new one to continue.", 400);
      }
      return fail("VALIDATION_ERROR", "Please check the highlighted fields and try again.", 422, errors);
    }

    const sql = getDb();
    const tokenHash = hashToken(parsed.data.token);
    const rows = await sql`
      SELECT * FROM auth_tokens
      WHERE token_hash = ${tokenHash} AND purpose = 'password_reset'
      LIMIT 1
    `;
    const tokenRow = rows[0];
    if (!tokenRow || tokenRow.used_at) {
      return fail("INVALID_TOKEN", "This link is invalid. Request a new one to continue.", 400);
    }

    if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      return fail("TOKEN_EXPIRED", "This link has expired. Request a new one to continue.", 400);
    }

    const newHash = hashPassword(parsed.data.newPassword);
    await sql`UPDATE auth_tokens SET used_at = NOW() WHERE id = ${tokenRow.id}`;
    await sql`UPDATE users SET password_hash = ${newHash}, updated_at = NOW() WHERE id = ${tokenRow.user_id}`;
    // Revoke all active sessions for security
    await sql`UPDATE sessions SET revoked_at = NOW() WHERE user_id = ${tokenRow.user_id} AND revoked_at IS NULL`;

    const userRow = await findUserWithProfileById(tokenRow.user_id);
    if (userRow) {
      await sendPasswordChangedEmail({ to: userRow.email, firstName: userRow.first_name });
    }

    const response = ok(null, "Your password has been updated. You can now sign in.", 200);
    return clearSessionCookie(response);
  } catch (err) {
    console.error("[auth/reset-password] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
