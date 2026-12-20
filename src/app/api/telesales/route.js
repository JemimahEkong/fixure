import { z } from "zod";
import { getDb } from "@/lib/server/db";
import {
  checkRateLimit,
  fail,
  getClientIp,
  getSessionFromRequest,
  ok,
  recordRateLimitHit,
} from "@/lib/server/auth";
import { formatArtisanRow } from "@/lib/server/marketplace";

const telesalesSchema = z.object({
  message: z.string().trim().min(2, "Tell Fixure what needs fixing.").max(1000),
  channel: z.enum(["web_voice", "web_chat"]).optional().default("web_voice"),
  sessionId: z.string().uuid().optional().nullable(),
});

const TRADE_RULES = [
  {
    slug: "electrical",
    label: "Electrical Repairs",
    keywords: [
      "light", "socket", "breaker", "inverter", "solar", "wire", "wiring", "spark",
      "electric", "power", "meter", "db board", "fan", "trip", "tripping", "shock",
      "bulb", "changeover", "generator switch",
    ],
    minNgn: 12000,
    maxNgn: 45000,
    diagnosticTip: "Turn off the affected breaker or inverter switch for safety until the electrician arrives.",
    questions: [
      "Is the fault affecting one socket/room or the entire apartment?",
      "Are you running on PHCN/grid, generator, or an inverter/solar system?",
    ],
  },
  {
    slug: "plumbing",
    label: "Plumbing",
    keywords: [
      "pipe", "leak", "leaking", "tap", "sink", "toilet", "wc", "drain", "water",
      "heater", "pumping", "pump", "tank", "shower", "bath", "plumber", "blocked", "clog",
    ],
    minNgn: 10000,
    maxNgn: 38000,
    diagnosticTip: "Shut off the nearest isolation valve under the sink or overhead tank to prevent water damage.",
    questions: [
      "Is water actively spraying/flooding or is it a slow drip?",
      "Is the pipe exposed or concealed inside the wall?",
    ],
  },
  {
    slug: "ac-repairs",
    label: "AC Repairs",
    keywords: [
      "ac", "air condition", "cooling", "gas", "compressor", "split unit", "hvac",
      "freezing", "warm air", "ac leak", "servicing", "inverter ac",
    ],
    minNgn: 15000,
    maxNgn: 55000,
    diagnosticTip: "Switch the AC off if it is dripping onto electrical sockets or making loud metallic noises.",
    questions: [
      "Is it a 1HP, 1.5HP, or 2HP split/inverter AC unit?",
      "When was the unit last washed or refilled with gas?",
    ],
  },
  {
    slug: "painting",
    label: "Painting",
    keywords: ["paint", "painting", "wall", "damp", "screed", "pop", "peeling", "stain", "repaint"],
    minNgn: 25000,
    maxNgn: 120000,
    diagnosticTip: "If walls have damp bubbles, ask the painter to apply anti-damp primer before topcoat.",
    questions: [
      "How many rooms or square meters need painting?",
      "Will you supply the paint or should the artisan include materials in the quote?",
    ],
  },
  {
    slug: "carpentry",
    label: "Carpentry",
    keywords: ["door", "lock", "hinge", "wood", "wardrobe", "cabinet", "shelf", "table", "chair", "roof", "carpenter", "furniture"],
    minNgn: 12000,
    maxNgn: 50000,
    diagnosticTip: "Take a clear photo of the broken hinge, lock, or joint so the carpenter brings matching hardware.",
    questions: [
      "Is this a repair to existing woodwork or a new custom build?",
      "Do you already have replacement locks/hinges or should the artisan quote them?",
    ],
  },
  {
    slug: "cleaning",
    label: "Cleaning",
    keywords: ["clean", "cleaning", "deep clean", "move in", "move out", "wash", "sanitize", "post construction", "dust"],
    minNgn: 15000,
    maxNgn: 65000,
    diagnosticTip: "Ensure water and power are available on-site for vacuuming and deep scrubbing.",
    questions: [
      "How many bedrooms and bathrooms are in the property?",
      "Is this standard upkeep, deep cleaning, or post-renovation cleanup?",
    ],
  },
  {
    slug: "mechanics",
    label: "Mechanics",
    keywords: ["car", "vehicle", "brake", "engine", "battery", "mechanic", "alternator", "radiator", "overheat", "tyre", "gear"],
    minNgn: 18000,
    maxNgn: 75000,
    diagnosticTip: "Share your car make, model, and year so the mechanic brings the right OBD-II scanner and parts.",
    questions: [
      "What is the vehicle make, model, and year?",
      "Can the car still start and move, or do you need mobile roadside diagnostics?",
    ],
  },
];

const LAGOS_LOCATIONS = [
  "Lekki Phase 1",
  "Lekki",
  "Victoria Island",
  "Ikoyi",
  "Ikeja",
  "Yaba",
  "Surulere",
  "Gbagada",
  "Ajah",
  "Ikorodu",
  "Maryland",
  "Magodo",
  "Abuja",
  "Wuse",
  "Gwarinpa",
  "Port Harcourt",
  "Ibadan",
];

function analyzeTelesalesRequest(text) {
  const lower = text.toLowerCase();

  let bestTrade = TRADE_RULES[0];
  let bestScore = 0;
  for (const rule of TRADE_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) score += kw.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTrade = rule;
    }
  }

  const detectedLocation =
    LAGOS_LOCATIONS.find((loc) => lower.includes(loc.toLowerCase())) || "Lagos";

  const urgentWords = ["urgent", "emergency", "now", "today", "sparking", "flood", "burst", "smoke", "immediately", "asap"];
  const urgency = urgentWords.some((w) => lower.includes(w)) ? "urgent" : "standard";

  const minNgn = urgency === "urgent" ? Math.round(bestTrade.minNgn * 1.15) : bestTrade.minNgn;
  const maxNgn = urgency === "urgent" ? Math.round(bestTrade.maxNgn * 1.15) : bestTrade.maxNgn;

  return {
    categorySlug: bestScore > 0 ? bestTrade.slug : "plumbing",
    categoryLabel: bestScore > 0 ? bestTrade.label : "Home Repairs",
    confidence: bestScore > 0 ? "high" : "general",
    location: detectedLocation,
    urgency,
    estimatedMinNgn: minNgn,
    estimatedMaxNgn: maxNgn,
    diagnosticTip: bestTrade.diagnosticTip,
    followUpQuestions: bestTrade.questions,
  };
}

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    const rl = await checkRateLimit(`telesales:${ip}`, { maxAttempts: 20, windowMs: 15 * 60 * 1000 });
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a few minutes and try again.", 429);
    }
    await recordRateLimitHit(`telesales:${ip}`, { maxAttempts: 20, windowMs: 15 * 60 * 1000 });

    const body = await req.json().catch(() => null);
    const parsed = telesalesSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Please describe what you need fixed.", 422);
    }

    const { message, channel } = parsed.data;
    const session = await getSessionFromRequest(req);
    const analysis = analyzeTelesalesRequest(message);

    const sql = getDb();
    let matchedRows = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
      FROM users u
      JOIN artisan_profiles ap ON ap.user_id = u.id
      WHERE u.role = 'artisan' AND u.account_status = 'active'
        AND ap.artisan_verified = TRUE
        AND ap.primary_service_category = ${analysis.categorySlug}
      ORDER BY ap.rating_avg DESC, ap.completed_jobs_count DESC
      LIMIT 3
    `;

    if (matchedRows.length === 0) {
      matchedRows = await sql`
        SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
        FROM users u
        JOIN artisan_profiles ap ON ap.user_id = u.id
        WHERE u.role = 'artisan' AND u.account_status = 'active'
          AND ap.artisan_verified = TRUE
        ORDER BY ap.rating_avg DESC, ap.completed_jobs_count DESC
        LIMIT 3
      `;
    }

    const matchedArtisans = matchedRows.map((r) => formatArtisanRow(r));
    const topName = matchedArtisans[0]
      ? matchedArtisans[0].businessName || `${matchedArtisans[0].firstName} ${matchedArtisans[0].lastName}`
      : null;

    const replyText = topName
      ? `I've triaged this as ${analysis.urgency === "urgent" ? "an urgent " : "a "}${analysis.categoryLabel} job in ${analysis.location}. Fair Lagos market benchmark: ₦${analysis.estimatedMinNgn.toLocaleString()} – ₦${analysis.estimatedMaxNgn.toLocaleString()} (you'll get an itemized upfront quote before work begins). ${analysis.diagnosticTip} I matched you with ${matchedArtisans.length} verified ${analysis.categoryLabel.toLowerCase()} pro${matchedArtisans.length === 1 ? "" : "s"}, starting with ${topName}.`
      : `I've triaged this as ${analysis.urgency === "urgent" ? "an urgent " : "a "}${analysis.categoryLabel} job in ${analysis.location}. Fair Lagos market benchmark: ₦${analysis.estimatedMinNgn.toLocaleString()} – ₦${analysis.estimatedMaxNgn.toLocaleString()}. ${analysis.diagnosticTip} No verified ${analysis.categoryLabel.toLowerCase()} artisans are onboarded yet — check back soon or register as an artisan to get verified.`;

    const transcript = [
      { role: "user", text: message, at: new Date().toISOString() },
      { role: "assistant", text: replyText, at: new Date().toISOString() },
    ];

    const saved = await sql`
      INSERT INTO telesales_sessions (
        user_id, channel, transcript, detected_category, detected_location,
        urgency, estimated_min_ngn, estimated_max_ngn
      ) VALUES (
        ${session?.user?.id || null}, ${channel}, ${JSON.stringify(transcript)}::jsonb,
        ${analysis.categorySlug}, ${analysis.location}, ${analysis.urgency},
        ${analysis.estimatedMinNgn}, ${analysis.estimatedMaxNgn}
      )
      RETURNING id
    `;

    return ok(
      {
        sessionId: saved[0]?.id || null,
        reply: replyText,
        analysis,
        matchedArtisans,
      },
      "",
      200
    );
  } catch (err) {
    console.error("[api/telesales] error:", err);
    return fail("SERVER_ERROR", "Fixure Concierge is temporarily unavailable. Please browse artisans directly.", 500);
  }
}
