import { NextResponse } from "next/server";
import { getDb } from "./db";
import { generateOpaqueToken, hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "fixure_session";
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const REMEMBER_SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const CATEGORY_NAME_TO_SLUG = {
  plumbing: "plumbing",
  "electrical repairs": "electrical",
  electrical: "electrical",
  "ac repairs": "ac-repairs",
  "ac-repairs": "ac-repairs",
  painting: "painting",
  carpentry: "carpentry",
  cleaning: "cleaning",
  mechanics: "mechanics",
  "other home services": "other",
  other: "other",
};

const SLUG_TO_DISPLAY_NAME = {
  plumbing: "Plumbing",
  electrical: "Electrical Repairs",
  "ac-repairs": "AC Repairs",
  painting: "Painting",
  carpentry: "Carpentry",
  cleaning: "Cleaning",
  mechanics: "Mechanics",
  other: "Other home services",
};

export function normalizeCategorySlug(value) {
  if (!value) return "plumbing";
  const key = String(value).trim().toLowerCase();
  return CATEGORY_NAME_TO_SLUG[key] || "other";
}

export function categorySlugToName(slug) {
  return SLUG_TO_DISPLAY_NAME[slug] || "Other home services";
}

export function ok(data, message = "", status = 200) {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function fail(code, message, status = 400, errors = undefined) {
  const body = { success: false, message, code };
  if (errors && Object.keys(errors).length > 0) {
    body.errors = errors;
  }
  return NextResponse.json(body, { status });
}

export function getClientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export function formatPublicUser(row) {
  if (!row) return null;
  const base = {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone || "",
    role: row.role,
    emailVerified: Boolean(row.email_verified),
    accountStatus: row.account_status,
    artisanVerified: row.role === "artisan" ? Boolean(row.artisan_verified) : false,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };

  if (row.role === "artisan") {
    base.businessName = row.business_name ?? null;
    base.primaryServiceCategory = row.primary_service_category
      ? categorySlugToName(row.primary_service_category)
      : "Plumbing";
    base.primaryServiceCategorySlug = row.primary_service_category || "plumbing";
    base.serviceLocation = row.service_location || "Lagos";
    base.artisanVerification = row.verification_status || (row.artisan_verified ? "VERIFIED" : "PENDING");
  }

  return base;
}

export async function findUserWithProfileById(userId) {
  const sql = getDb();
  const rows = await sql`
    SELECT
      u.*,
      ap.business_name,
      ap.primary_service_category,
      ap.service_location,
      ap.verification_status,
      ap.artisan_verified
    FROM users u
    LEFT JOIN artisan_profiles ap ON ap.user_id = u.id
    WHERE u.id = ${userId}
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function findUserWithProfileByEmail(email) {
  const sql = getDb();
  const normalized = String(email || "").trim().toLowerCase();
  const rows = await sql`
    SELECT
      u.*,
      ap.business_name,
      ap.primary_service_category,
      ap.service_location,
      ap.verification_status,
      ap.artisan_verified
    FROM users u
    LEFT JOIN artisan_profiles ap ON ap.user_id = u.id
    WHERE LOWER(u.email) = ${normalized}
    LIMIT 1
  `;
  return rows[0] || null;
}

export function attachSessionCookie(response, rawToken, rememberMe) {
  const isProd = process.env.NODE_ENV === "production";
  const cookieOptions = {
    name: SESSION_COOKIE_NAME,
    value: rawToken,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  };
  if (rememberMe) {
    cookieOptions.maxAge = Math.floor(REMEMBER_SESSION_MS / 1000);
  }
  response.cookies.set(cookieOptions);
  return response;
}

export function clearSessionCookie(response) {
  const isProd = process.env.NODE_ENV === "production";
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function createSession(userId, { rememberMe = false, req } = {}) {
  const sql = getDb();
  const { raw, hash } = generateOpaqueToken("fx_");
  const durationMs = rememberMe ? REMEMBER_SESSION_MS : SHORT_SESSION_MS;
  const expiresAt = new Date(Date.now() + durationMs);
  const ip = req ? getClientIp(req) : null;
  const ua = req ? (req.headers.get("user-agent") || "").slice(0, 250) : null;

  await sql`
    INSERT INTO sessions (user_id, token_hash, remember_me, expires_at, ip_address, user_agent)
    VALUES (${userId}, ${hash}, ${Boolean(rememberMe)}, ${expiresAt.toISOString()}, ${ip}, ${ua})
  `;

  return { rawToken: raw, expiresAt, rememberMe: Boolean(rememberMe) };
}

export async function getSessionFromRequest(req) {
  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const sql = getDb();
  const tokenHash = hashToken(rawToken);
  const rows = await sql`
    SELECT
      s.id AS session_id,
      s.remember_me,
      s.expires_at,
      s.revoked_at,
      u.*,
      ap.business_name,
      ap.primary_service_category,
      ap.service_location,
      ap.verification_status,
      ap.artisan_verified
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN artisan_profiles ap ON ap.user_id = u.id
    WHERE s.token_hash = ${tokenHash}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;
  if (row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    return null;
  }
  if (row.account_status !== "active") {
    return null;
  }

  return {
    sessionId: row.session_id,
    rememberMe: Boolean(row.remember_me),
    user: formatPublicUser(row),
    rawRow: row,
  };
}

export async function revokeSessionFromRequest(req) {
  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;
  const sql = getDb();
  const tokenHash = hashToken(rawToken);
  await sql`
    UPDATE sessions
    SET revoked_at = NOW()
    WHERE token_hash = ${tokenHash} AND revoked_at IS NULL
  `;
}

export function verifySameOrigin(req) {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser / server-to-server requests without Origin header

  try {
    const reqOrigin = new URL(req.url).origin;
    if (origin === reqOrigin) return true;
    const configuredOrigin = process.env.APP_URL ? new URL(process.env.APP_URL).origin : null;
    if (configuredOrigin && origin === configuredOrigin) return true;
    return false;
  } catch {
    return false;
  }
}

export async function requireAuth(req, allowedRoles = null) {
  if (!verifySameOrigin(req)) {
    return {
      error: fail("FORBIDDEN", "Cross-origin state-changing requests are not permitted.", 403),
    };
  }
  const session = await getSessionFromRequest(req);
  if (!session) {
    return {
      error: fail("UNAUTHENTICATED", "Your session has ended. Please sign in again.", 401),
    };
  }
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      error: fail("FORBIDDEN", "You don't have permission to do that.", 403),
    };
  }
  return { session, user: session.user };
}

/**
 * Serverless-safe DB rate limiter (e.g., max 6 failed attempts in 15 mins -> 15 min lock).
 */
export async function checkRateLimit(rateKey, { maxAttempts = 8, windowMs = 15 * 60 * 1000 } = {}) {
  const sql = getDb();
  const rows = await sql`SELECT * FROM auth_rate_limits WHERE rate_key = ${rateKey} LIMIT 1`;
  const row = rows[0];
  if (!row) return { allowed: true };

  const now = Date.now();
  if (row.locked_until && new Date(row.locked_until).getTime() > now) {
    return { allowed: false, lockedUntil: row.locked_until };
  }

  const windowStart = new Date(row.window_start).getTime();
  if (now - windowStart > windowMs) {
    await sql`DELETE FROM auth_rate_limits WHERE rate_key = ${rateKey}`;
    return { allowed: true };
  }

  if (row.attempts >= maxAttempts) {
    const lockedUntil = new Date(now + windowMs).toISOString();
    await sql`UPDATE auth_rate_limits SET locked_until = ${lockedUntil} WHERE rate_key = ${rateKey}`;
    return { allowed: false, lockedUntil };
  }

  return { allowed: true };
}

export async function recordRateLimitHit(rateKey, { maxAttempts = 8, windowMs = 15 * 60 * 1000 } = {}) {
  const sql = getDb();
  const now = new Date();
  const rows = await sql`SELECT * FROM auth_rate_limits WHERE rate_key = ${rateKey} LIMIT 1`;
  const row = rows[0];

  if (!row || now.getTime() - new Date(row.window_start).getTime() > windowMs) {
    await sql`
      INSERT INTO auth_rate_limits (rate_key, attempts, window_start, locked_until)
      VALUES (${rateKey}, 1, ${now.toISOString()}, NULL)
      ON CONFLICT (rate_key) DO UPDATE
      SET attempts = 1, window_start = ${now.toISOString()}, locked_until = NULL
    `;
    return;
  }

  const nextAttempts = row.attempts + 1;
  const lockedUntil = nextAttempts >= maxAttempts ? new Date(now.getTime() + windowMs).toISOString() : null;
  await sql`
    UPDATE auth_rate_limits
    SET attempts = ${nextAttempts}, locked_until = COALESCE(${lockedUntil}, locked_until)
    WHERE rate_key = ${rateKey}
  `;
}

export async function clearRateLimit(rateKey) {
  const sql = getDb();
  await sql`DELETE FROM auth_rate_limits WHERE rate_key = ${rateKey}`;
}
