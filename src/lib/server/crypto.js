import crypto from "node:crypto";

/**
 * Hash a password using Node's built-in scrypt (N=16384, r=8, p=1, keylen=64).
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Constant-time password verification against a stored scrypt hash.
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Generate a high-entropy opaque token (>= 256 bits) and its SHA-256 hash.
 */
export function generateOpaqueToken(prefix = "") {
  const raw = `${prefix}${crypto.randomBytes(32).toString("base64url")}`;
  const hash = hashToken(raw);
  return { raw, hash };
}

export function hashToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

/**
 * Generate a 6-digit single-use Estate Gate-Pass arrival PIN.
 */
export function generateEstateGateCode() {
  const num = crypto.randomInt(100000, 999999);
  return `FX-${num}`;
}
