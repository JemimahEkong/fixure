import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { generateOpaqueToken, hashPassword } from "@/lib/server/crypto";
import { sendVerificationEmail } from "@/lib/server/email";
import {
  checkRateLimit,
  fail,
  findUserWithProfileByEmail,
  formatPublicUser,
  getClientIp,
  normalizeCategorySlug,
  ok,
  recordRateLimitHit,
} from "@/lib/server/auth";

const ALLOWED_CATEGORIES = [
  "Plumbing",
  "Electrical Repairs",
  "AC Repairs",
  "Painting",
  "Carpentry",
  "Cleaning",
  "Mechanics",
  "Other home services",
];

const artisanRegisterSchema = z
  .object({
    firstName: z.string().trim().min(2, "First name must be at least 2 characters.").max(80),
    lastName: z.string().trim().min(2, "Last name must be at least 2 characters.").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
    phone: z
      .string()
      .trim()
      .refine((v) => {
        const digits = v.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      }, "Enter a valid phone number."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v), {
        message: "Password must include uppercase, lowercase, and a number.",
      }),
    confirmPassword: z.string(),
    businessName: z.string().trim().max(100).optional().nullable(),
    primaryServiceCategory: z.string().refine((v) => ALLOWED_CATEGORIES.includes(v), {
      message: "Choose a valid service category.",
    }),
    serviceLocation: z.string().trim().min(2, "Service location is required.").max(120),
    termsAccepted: z.literal(true, { errorMap: () => ({ message: "You must accept the terms." }) }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    const rl = await checkRateLimit(`register:${ip}`, { maxAttempts: 15, windowMs: 15 * 60 * 1000 });
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a moment and try again.", 429);
    }

    const body = await req.json().catch(() => null);
    const parsed = artisanRegisterSchema.safeParse(body);
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "form";
        if (!errors[key]) errors[key] = issue.message;
      }
      return fail("VALIDATION_ERROR", "Please check the highlighted fields and try again.", 422, errors);
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      businessName,
      primaryServiceCategory,
      serviceLocation,
    } = parsed.data;

    const existing = await findUserWithProfileByEmail(email);
    if (existing) {
      return fail("EMAIL_IN_USE", "An account with this email address already exists.", 409, {
        email: "An account with this email address already exists.",
      });
    }

    await recordRateLimitHit(`register:${ip}`, { maxAttempts: 15, windowMs: 15 * 60 * 1000 });

    const sql = getDb();
    const passwordHash = hashPassword(password);
    const categorySlug = normalizeCategorySlug(primaryServiceCategory);

    const inserted = await sql`
      INSERT INTO users (first_name, last_name, email, phone, password_hash, role, email_verified, account_status)
      VALUES (${firstName}, ${lastName}, ${email}, ${phone}, ${passwordHash}, 'artisan', FALSE, 'active')
      RETURNING *
    `;
    const userRow = inserted[0];

    await sql`
      INSERT INTO artisan_profiles (
        user_id, business_name, primary_service_category, service_location,
        verification_status, artisan_verified
      ) VALUES (
        ${userRow.id}, ${businessName || null}, ${categorySlug}, ${serviceLocation},
        'PENDING', FALSE
      )
      ON CONFLICT (user_id) DO NOTHING
    `;

    const { raw: verifyToken, hash: tokenHash } = generateOpaqueToken("verify_");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    await sql`
      INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
      VALUES (${userRow.id}, 'email_verification', ${tokenHash}, ${expiresAt})
    `;

    await sendVerificationEmail({ to: email, firstName, token: verifyToken, req });

    return ok(
      {
        user: formatPublicUser({
          ...userRow,
          business_name: businessName || null,
          primary_service_category: categorySlug,
          service_location: serviceLocation,
          verification_status: "PENDING",
          artisan_verified: false,
        }),
        requiresEmailVerification: true,
      },
      "Artisan account created. Check your email to verify your address.",
      201
    );
  } catch (err) {
    console.error("[auth/register/artisan] error:", err);
    return fail("SERVER_ERROR", "Something went wrong on our side. Please try again shortly.", 500);
  }
}
