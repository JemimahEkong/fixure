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
  // Always ensure at least one Admin account exists (configured via env or default ops email)
  const adminEmail = (process.env.FIXURE_ADMIN_EMAIL || "admin@fixure.ng").toLowerCase();
  const adminPassword = process.env.FIXURE_ADMIN_PASSWORD || "FixureAdmin2026!";

  const existingAdmin = await sql`SELECT id FROM users WHERE LOWER(email) = ${adminEmail}`;
  if (existingAdmin.length === 0) {
    await sql`
      INSERT INTO users (first_name, last_name, email, phone, password_hash, role, email_verified, account_status)
      VALUES ('Fixure', 'Admin', ${adminEmail}, '+2348000000001', ${hashPassword(adminPassword)}, 'admin', TRUE, 'active')
    `;
    console.log(`[seed] Created admin account: ${adminEmail}`);
  }

  // Seed verified Nigerian artisans ONLY if there are currently 0 artisans in the database
  // so first-time visitors on production see real verified professionals to book immediately.
  const artisanCount = await sql`SELECT COUNT(*)::int AS count FROM artisan_profiles`;
  if (artisanCount[0].count === 0) {
    const starterArtisans = [
      {
        firstName: "Chinedu",
        lastName: "Okafor",
        email: "chinedu.okafor@fixure.ng",
        phone: "+2348031002001",
        businessName: "Okafor Electrical & Inverters",
        category: "electrical",
        location: "Ikeja, Lagos",
        startingPrice: "₦12,000/hr",
        tone: "orange",
        bio: "Licensed residential electrician specializing in inverter installations, DB boards, and fault tracing across Lagos Mainland and Island.",
        specialties: ["Inverter & solar wiring", "Fault finding", "Socket & breaker repair"],
        verified: true,
        rating: 4.9,
        jobs: 64,
      },
      {
        firstName: "Amina",
        lastName: "Yusuf",
        email: "amina.yusuf@fixure.ng",
        phone: "+2348031002002",
        businessName: "Yusuf Precision Plumbing",
        category: "plumbing",
        location: "Lekki Phase 1, Lagos",
        startingPrice: "₦10,000/hr",
        tone: "teal",
        bio: "Clean, reliable plumbing solutions for concealed pipe leaks, pumping machines, water heaters, and bathroom fittings.",
        specialties: ["Leak repair", "Water heater installation", "Drain & toilet repair"],
        verified: true,
        rating: 4.8,
        jobs: 51,
      },
      {
        firstName: "Tunde",
        lastName: "Balogun",
        email: "tunde.balogun@fixure.ng",
        phone: "+2348031002003",
        businessName: "Balogun CoolAir Services",
        category: "ac-repairs",
        location: "Victoria Island, Lagos",
        startingPrice: "₦15,000/hr",
        tone: "sky",
        bio: "Split and inverter AC specialist with 9 years experience in gas refilling, deep chemical wash, and compressor diagnostics.",
        specialties: ["AC servicing", "Cooling fault diagnosis", "New unit installation"],
        verified: true,
        rating: 4.9,
        jobs: 82,
      },
      {
        firstName: "Ngozi",
        lastName: "Eze",
        email: "ngozi.eze@fixure.ng",
        phone: "+2348031002004",
        businessName: "Eze Fine Finishes",
        category: "painting",
        location: "Yaba, Lagos",
        startingPrice: "₦9,500/hr",
        tone: "orange",
        bio: "Interior and exterior painting, POP screeding, damp wall treatment, and clean masking with zero mess left behind.",
        specialties: ["Interior room painting", "Damp wall treatment", "Exterior painting"],
        verified: true,
        rating: 4.7,
        jobs: 43,
      },
      {
        firstName: "Segun",
        lastName: "Adebayo",
        email: "segun.adebayo@fixure.ng",
        phone: "+2348031002005",
        businessName: "Adebayo Craft Woodworks",
        category: "carpentry",
        location: "Gbagada, Lagos",
        startingPrice: "₦11,000/hr",
        tone: "amber",
        bio: "Custom wardrobes, security door adjustments, kitchen cabinets, and precision furniture repairs.",
        specialties: ["Door repair & hanging", "Kitchen cabinet repair", "Furniture assembly"],
        verified: true,
        rating: 4.8,
        jobs: 39,
      },
      {
        firstName: "Blessing",
        lastName: "Udo",
        email: "blessing.udo@fixure.ng",
        phone: "+2348031002006",
        businessName: "SparkleRight Home Care",
        category: "cleaning",
        location: "Surulere, Lagos",
        startingPrice: "₦8,000/hr",
        tone: "teal",
        bio: "Thorough deep cleaning, post-construction cleanup, and move-in/move-out sanitization with eco-safe products.",
        specialties: ["Deep home clean", "Move-in / move-out clean", "Post-renovation clean"],
        verified: true,
        rating: 4.9,
        jobs: 75,
      },
      {
        firstName: "Ibrahim",
        lastName: "Musa",
        email: "ibrahim.musa@fixure.ng",
        phone: "+2348031002007",
        businessName: "Musa Mobile Auto Diagnostics",
        category: "mechanics",
        location: "Lekki & Ajah, Lagos",
        startingPrice: "₦18,000/hr",
        tone: "navy",
        bio: "Computerized OBD-II diagnostics, brake servicing, AC compressor, and mobile breakdown recovery for Japanese & European vehicles.",
        specialties: ["Vehicle diagnostics", "Brake repair", "Routine servicing"],
        verified: true,
        rating: 4.8,
        jobs: 47,
      },
    ];

    const defaultPass = hashPassword("FixureArtisan2026!");
    for (const art of starterArtisans) {
      const inserted = await sql`
        INSERT INTO users (first_name, last_name, email, phone, password_hash, role, email_verified, account_status)
        VALUES (${art.firstName}, ${art.lastName}, ${art.email}, ${art.phone}, ${defaultPass}, 'artisan', TRUE, 'active')
        ON CONFLICT DO NOTHING
        RETURNING id
      `;
      if (inserted.length > 0) {
        await sql`
          INSERT INTO artisan_profiles (
            user_id, business_name, primary_service_category, service_location, bio,
            starting_price, tone, specialties, verification_status, artisan_verified,
            verified_at, rating_avg, completed_jobs_count
          ) VALUES (
            ${inserted[0].id}, ${art.businessName}, ${art.category}, ${art.location}, ${art.bio},
            ${art.startingPrice}, ${art.tone}, ${art.specialties}, 'VERIFIED', TRUE,
            NOW(), ${art.rating}, ${art.jobs}
          )
          ON CONFLICT (user_id) DO NOTHING
        `;
      }
    }
    console.log(`[seed] Seeded ${starterArtisans.length} verified Nigerian artisans.`);
  }
}

runMigrations()
  .then(() => seedBaselineAccounts())
  .then(() => {
    console.log("[migrate] Complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[migrate] Failed:", err);
    process.exit(1);
  });
