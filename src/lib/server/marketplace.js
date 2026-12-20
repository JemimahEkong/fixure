import { getDb } from "./db";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value);
}

const PROGRESS_ORDER = [
  "REQUESTED",
  "ACCEPTED",
  "QUOTE_SUBMITTED",
  "CONFIRMED",
  "ARTISAN_ON_THE_WAY",
  "IN_PROGRESS",
  "AWAITING_CUSTOMER_CONFIRMATION",
  "COMPLETED",
];

/**
 * Strict role-based booking state-machine transitions.
 * Prevents customers from executing artisan-only steps and vice-versa.
 */
const ALLOWED_TRANSITIONS = {
  REQUESTED: {
    ACCEPTED: ["artisan", "admin"],
    REJECTED: ["artisan", "admin"],
    CANCELLED: ["customer", "admin"],
  },
  ACCEPTED: {
    QUOTE_SUBMITTED: ["artisan", "admin"],
    CANCELLED: ["customer", "admin"],
  },
  QUOTE_SUBMITTED: {
    AWAITING_CUSTOMER_APPROVAL: ["customer", "artisan", "admin"],
    CONFIRMED: ["customer", "admin"],
    CANCELLED: ["customer", "admin"],
  },
  AWAITING_CUSTOMER_APPROVAL: {
    QUOTE_SUBMITTED: ["artisan", "admin"],
    CONFIRMED: ["customer", "admin"],
    CANCELLED: ["customer", "admin"],
  },
  CONFIRMED: {
    ARTISAN_ON_THE_WAY: ["artisan", "admin"],
    CANCELLED: ["customer", "admin"],
  },
  ARTISAN_ON_THE_WAY: {
    IN_PROGRESS: ["artisan", "admin"],
    DISPUTED: ["customer", "artisan", "admin"],
  },
  IN_PROGRESS: {
    AWAITING_CUSTOMER_CONFIRMATION: ["artisan", "admin"],
    DISPUTED: ["customer", "artisan", "admin"],
  },
  AWAITING_CUSTOMER_CONFIRMATION: {
    COMPLETED: ["customer", "admin"],
    DISPUTED: ["customer", "admin"],
  },
  COMPLETED: {
    DISPUTED: ["customer", "admin"],
  },
  DISPUTED: {
    COMPLETED: ["admin"],
    CANCELLED: ["admin"],
  },
  REJECTED: {},
  CANCELLED: {},
};

export function validateBookingTransition(fromStatus, toStatus, role) {
  const fromMap = ALLOWED_TRANSITIONS[fromStatus];
  if (!fromMap) return { ok: false, reason: `Invalid current status: ${fromStatus}` };
  const allowedRoles = fromMap[toStatus];
  if (!allowedRoles) {
    return {
      ok: false,
      reason: `Cannot move booking from ${fromStatus} to ${toStatus}.`,
    };
  }
  if (!allowedRoles.includes(role)) {
    return {
      ok: false,
      reason: `A ${role} account cannot change a booking from ${fromStatus} to ${toStatus}.`,
    };
  }
  return { ok: true };
}

export function formatArtisanRow(row, reviews = [], docs = [], { includePrivateContact = false } = {}) {
  const base = {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    role: "artisan",
    artisanVerified: Boolean(row.artisan_verified),
    artisanVerification: row.verification_status || (row.artisan_verified ? "VERIFIED" : "PENDING"),
    verificationNotes: includePrivateContact ? (row.verification_notes || null) : null,
    businessName: row.business_name || null,
    primaryServiceCategory: row.primary_service_category || "plumbing",
    serviceLocation: row.service_location || "Lagos",
    bio: row.bio || "",
    rating: Number(row.rating_avg || 0),
    completedJobs: Number(row.completed_jobs_count || 0),
    startingPrice: row.starting_price || "₦10,000/hr",
    image: row.avatar_url || null,
    tone: row.tone || "teal",
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    reviews,
    verificationDocuments: includePrivateContact ? docs : [],
    availability: {
      nextAvailable: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      timeSlots: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
    },
  };

  if (includePrivateContact) {
    base.email = row.email;
    base.phone = row.phone || "";
  }

  return base;
}

export async function hydrateBookings(bookingRows) {
  if (!bookingRows || bookingRows.length === 0) return [];
  const sql = getDb();
  const ids = bookingRows.map((b) => b.id);

  const [quotes, reviews, disputes, histories] = await Promise.all([
    sql`SELECT * FROM quotations WHERE booking_id = ANY(${ids}::uuid[])`,
    sql`SELECT * FROM reviews WHERE booking_id = ANY(${ids}::uuid[])`,
    sql`SELECT * FROM disputes WHERE booking_id = ANY(${ids}::uuid[])`,
    sql`SELECT * FROM booking_status_history WHERE booking_id = ANY(${ids}::uuid[]) ORDER BY created_at ASC`,
  ]);

  const quoteMap = new Map(quotes.map((q) => [q.booking_id, q]));
  const reviewMap = new Map(reviews.map((r) => [r.booking_id, r]));
  const disputeMap = new Map(disputes.map((d) => [d.booking_id, d]));
  const historyMap = new Map();
  for (const h of histories) {
    if (!historyMap.has(h.booking_id)) historyMap.set(h.booking_id, []);
    historyMap.get(h.booking_id).push({
      id: h.id,
      fromStatus: h.from_status,
      toStatus: h.to_status,
      note: h.note || "",
      createdAt: h.created_at instanceof Date ? h.created_at.toISOString() : h.created_at,
    });
  }

  return bookingRows.map((b) => {
    const q = quoteMap.get(b.id);
    const r = reviewMap.get(b.id);
    const d = disputeMap.get(b.id);
    const stepIdx = PROGRESS_ORDER.indexOf(b.status);
    const progressSteps =
      stepIdx >= 0 ? PROGRESS_ORDER.slice(0, stepIdx + 1) : ["REQUESTED"];

    return {
      id: b.id,
      artisanId: b.artisan_id,
      customerId: b.customer_id,
      serviceCategory: b.service_category,
      serviceType: b.service_type || "",
      jobDescription: b.job_description || "",
      serviceLocation: b.service_location,
      preferredDate: b.preferred_date || null,
      status: b.status,
      progressSteps,
      estimatedCompletion: b.estimated_completion || null,
      escrow: { customer: b.escrow_customer, artisan: b.escrow_artisan, ref: b.id },
      paymentMode: b.payment_mode || "DIRECT_ON_COMPLETION",
      paymentStatus: b.payment_status || "NOT_STARTED",
      paymentMeta: {
        label:
          b.payment_mode === "DIRECT_ON_COMPLETION"
            ? "Pay artisan directly on completion"
            : b.payment_status,
        tone: "muted",
      },
      estateGateCode: b.estate_gate_code || null,
      diagnosisPhotoUrl: b.diagnosis_photo_url || null,
      diagnosisSummary: b.diagnosis_summary || null,
      beforePhotoUrl: b.before_photo_url || null,
      afterPhotoUrl: b.after_photo_url || null,
      quote: q
        ? {
            id: q.id,
            laborAmount: Number(q.labor_amount || 0),
            materialsAmount: Number(q.materials_amount || 0),
            amount: Number(q.amount),
            currency: q.currency || "NGN",
            notes: q.notes || "",
            status: q.status,
            validUntil: q.valid_until instanceof Date ? q.valid_until.toISOString() : q.valid_until,
            createdAt: q.created_at instanceof Date ? q.created_at.toISOString() : q.created_at,
          }
        : null,
      review: r
        ? {
            id: r.id,
            bookingId: r.booking_id,
            artisanId: r.artisan_id,
            customerId: r.customer_id,
            rating: Number(r.rating),
            comment: r.comment,
            createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
          }
        : null,
      dispute: d
        ? {
            id: d.id,
            bookingId: d.booking_id,
            artisanId: d.artisan_id,
            customerId: d.customer_id,
            reason: d.reason,
            details: d.details || "",
            status: d.status,
            resolutionNote: d.resolution_note || null,
            createdAt: d.created_at instanceof Date ? d.created_at.toISOString() : d.created_at,
            resolvedAt: d.resolved_at
              ? d.resolved_at instanceof Date
                ? d.resolved_at.toISOString()
                : d.resolved_at
              : null,
          }
        : null,
      history: historyMap.get(b.id) || [],
      createdAt: b.created_at instanceof Date ? b.created_at.toISOString() : b.created_at,
      updatedAt: b.updated_at instanceof Date ? b.updated_at.toISOString() : b.updated_at,
    };
  });
}
