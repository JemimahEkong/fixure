/**
 * Idempotent PostgreSQL migration & optional baseline seed runner for Fixure.
 * Usage:
 *   node db/migrate.mjs
 *   node db/migrate.mjs --seed-admin
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is not set in environment, .env.local, or .env");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

async function runMigrations() {
  const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  await sql`
    CREATE TABLE IF NOT EXISTS _fixure_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  for (const file of files) {
    const existing = await sql`SELECT name FROM _fixure_migrations WHERE name = ${file}`;
    if (existing.length > 0) {
      console.log(`[migrate] already applied: ${file}`);
      continue;
    }

    const fullSql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    // Strip full-line SQL comments before splitting into executable statements
    const cleanedSql = fullSql
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n");

    const statements = cleanedSql
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await sql.query(stmt);
    }

    await sql`INSERT INTO _fixure_migrations (name) VALUES (${file}) ON CONFLICT (name) DO NOTHING`;
    console.log(`[migrate] applied: ${file}`);
  }
}

async function seedBaselineAccounts() {
  const adminEmail = process.env.FIXURE_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.FIXURE_ADMIN_PASSWORD;
  if (!adminEmail?.includes("@") || !adminPassword || adminPassword.length < 16) {
    throw new Error("Set FIXURE_ADMIN_EMAIL and a unique FIXURE_ADMIN_PASSWORD of at least 16 characters.");
  }

  // Zero fake/demo artisans: only real registered & admin-verified artisans appear in production.
  const existingAdmin = await sql`SELECT id FROM users WHERE LOWER(email) = ${adminEmail}`;
  if (existingAdmin.length === 0) {
    await sql`
      INSERT INTO users (first_name, last_name, email, phone, password_hash, role, email_verified, account_status)
      VALUES ('Fixure', 'Admin', ${adminEmail}, '+2348000000001', ${hashPassword(adminPassword)}, 'admin', TRUE, 'active')
    `;
    console.log(`[seed] Created admin account: ${adminEmail}`);
  }
}

runMigrations()
  .then(() => process.argv.includes("--seed-admin") ? seedBaselineAccounts() : undefined)
  .then(() => {
    console.log("[migrate] Complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[migrate] Failed:", err);
    process.exit(1);
  });
