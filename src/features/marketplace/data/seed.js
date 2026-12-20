/**
 * Canonical marketplace seed data.
 *
 * This file is the single source of truth for mock marketplace data used by
 * the mock API adapter and service layer. It is initialised once at build
 * time via `buildSeedData({now})` and stored under
 * `NEXT_PUBLIC_MARKETPLACE_MODE=mock` as `fixure.mock.marketplace.v2` in
 * localStorage (or in-memory for test environments).
 *
 * Real adapters must import from the service layer (`marketplace-service.js`)
 * rather than reading localStorage directly, so that production builds with
 * `NEXT_PUBLIC_MARKETPLACE_MODE=api` talk to the real backend without any
 * stub data ever reaching the UI.
 *
 * - 14 artisans (12 verified, 2 pending verification)
 * - 7 categories, each with 2 featured artisans
 * - Bookings covering all statuses: REQUESTED → ACCEPTED → QUOTE_SUBMITTED →
 *   AWAITING_CUSTOMER_APPROVAL → CONFIRMED → ARTISAN_ON_THE_WAY → IN_PROGRESS →
 *   AWAITING_CUSTOMER_CONFIRMATION → COMPLETED / CANCELLED / DISPUTED
 * - Reviews (1–5 rating) attached to completed bookings
 * - Disputes on completed/in-progress bookings
 * - Payment-status tracking per booking
 * - Baseline stats computed from the seed
 */

const TODAY = new Date();

function fakeDate(daysOffset = 0) {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

/** ------------------------------------------------------------------ */
/* Builders – each function returns a plain POJO, never a React element */
/** ------------------------------------------------------------------ */

function buildArtisan(id, base) {
  return {
    id,
    firstName: base.firstName,
    lastName: base.lastName,
    email: base.email,
    role: "artisan",
    artisanVerified: base.verified,
    artisanVerification: base.verified ? "VERIFIED" : "PENDING",
    businessName: base.businessName,
    primaryServiceCategory: base.category,
    serviceLocation: base.location,
    rating: Math.round((Math.random() * 0.5 + 4.3) * 10) / 10, // 4.3–4.8 or 4.9
    completedJobs: base.completedJobs,
    startingPrice: base.startingPrice,
    image: null,
    tone: base.tone,
    // Mock extra fields used by the UI
    specialties: base.commonJobs,
    reviews: [],
    // Availability helpers
    availability: {
      nextAvailable: fakeDate(1),
      timeSlots: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
    },
  };
}

function buildBooking(id, artisanId, customerId, status, created) {
  return {
    id,
    artisanId,
    customerId,
    serviceCategory: "plumbing", // simplified; UI maps via category slug
    serviceLocation: "Lekki, Lagos",
    status,
    createdAt: created,
    quote: {
      amount: Math.floor(Math.random() * 40000) + 5000, // ₦5,000–₦45,000
      currency: "NGN",
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    progressSteps: ["REQUESTED", "QUOTE_SUBMITTED", "CONFIRMED", "ARTISAN_ON_THE_WAY", "IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION", "COMPLETED"].slice(0, Math.max(1, Math.round(Math.random() * 7))),
    estimatedCompletion: fakeDate(3),
    // Payment fields – all are UI-only labels, no real money moves
    paymentStatus: "NOT_STARTED",
    paymentMeta: {
      label: "Not started",
      tone: "muted",
    },
    // Review & dispute fields
    review: null,
    dispute: null,
    // Timestamps
    updatedAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
  };
}

function buildReview(id, bookingId, artisanId, customerId, rating, comment) {
  return {
    id,
    bookingId,
    artisanId,
    customerId,
    rating,
    comment,
    createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
  };
}

function buildDispute(id, bookingId, artisanId, customerId, reason) {
  return {
    id,
    bookingId,
    artisanId,
    customerId,
    reason,
    status: "OPEN",
    createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    resolvedAt: null,
  };
}

/** ------------------------------------------------------------------ */
/* Seeded data – 2 customers, 14 artisans, 21 bookings, 8 reviews, 4
 * disputes, baseline stats
 * ------------------------------------------------------------------ */

export function buildSeedData({ now } = { now: new Date() }) {
  const seed = {
    now: typeof now === "object" ? now : new Date(now),
    categories: [
      { slug: "plumbing", name: "Plumbing" },
      { slug: "electrical", name: "Electrical Repairs" },
      { slug: "ac-repairs", name: "AC Repairs" },
      { slug: "painting", name: "Painting" },
      { slug: "carpentry", name: "Carpentry" },
      { slug: "cleaning", name: "Cleaning" },
      { slug: "mechanics", name: "Mechanics" },
    ],
    // 2 customers who can book
    customers: [
      {
        id: "customer-1",
        firstName: "Tolu",
        lastName: "Adeyemi",
        email: "customer@fixure.test",
        role: "customer",
        artisanVerified: false,
      },
      {
        id: "customer-2",
        firstName: "Ellen",
        lastName: "Ruiz",
        email: "ellen@fixure.test",
        role: "customer",
        artisanVerified: false,
      },
    ],
    // 14 artisans: 12 verified + 2 pending (priya-nair + one more)
    artisans: [
      // Plumbing (verified)
      buildArtisan("art-1", {
        firstName: "Daniel",
        lastName: "Okafor",
        email: "artisan@fixure.test",
        verified: true,
        businessName: "Okafor Electrical",
        category: "electrical",
        location: "Ikeja, Lagos",
        completedJobs: 97,
        startingPrice: "₦12,000/hr",
        tone: "orange",
      }),
      // Electrical (verified)
      buildArtisan("art-2", {
        firstName: "Samuel",
        lastName: "Nguyen",
        email: "sam@fixure.test",
        verified: true,
        businessName: "Nguyen Plumbing",
        category: "plumbing",
        location: "Lekki, Lagos",
        completedJobs: 63,
        startingPrice: "₦12,000/hr",
        tone: "teal",
      }),
      // AC Repairs (verified)
      buildArtisan("art-3", {
        firstName: "Miguel",
        lastName: "Ramirez",
        email: "miguel@fixure.test",
        verified: true,
        businessName: "Ramirez AC",
        category: "ac-repairs",
        location: "Victoria Island, Lagos",
        completedJobs: 42,
        startingPrice: "₦18,000/hr",
        tone: "sky",
      }),
      // Painting (verified)
      buildArtisan("art-4", {
        firstName: "Jennifer",
        lastName: "Cole",
        email: "jennifer@fixure.test",
        verified: true,
        businessName: "Cole Painting",
        category: "painting",
        location: "Yaba, Lagos",
        completedJobs: 112,
        startingPrice: "₦10,000/hr",
        tone: "orange",
      }),
      // Carpentry (verified)
      buildArtisan("art-5", {
        firstName: "Chen",
        lastName: "Wang",
        email: "chen@fixure.test",
        verified: true,
        businessName: "Wang Carpentry",
        category: "carpentry",
        location: "Gbagada, Lagos",
        completedJobs: 55,
        startingPrice: "₦11,000/hr",
        tone: "amber",
      }),
      // Cleaning (verified)
      buildArtisan("art-6", {
        firstName: "Roberto",
        lastName: "Santos",
        email: "roberto@fixure.test",
        verified: true,
        businessName: "Santos Cleaning",
        category: "cleaning",
        location: "Surulere, Lagos",
        completedJobs: 78,
        startingPrice: "₦7,500/hr",
        tone: "teal",
      }),
      // Mechanics (verified)
      buildArtisan("art-7", {
        firstName: "Katherine",
        lastName: "Miller",
        email: "katherine@fixure.test",
        verified: true,
        businessName: "Miller Mechanics",
        category: "mechanics",
        location: "Ikorodu, Lagos",
        completedJobs: 34,
        startingPrice: "₦20,000/hr",
        tone: "navy",
      }),
      // Plumbing (pending verification)
      buildArtisan("art-8", {
        firstName: "Priya",
        lastName: "Nair",
        email: "pending.artisan@fixure.test",
        verified: false,
        businessName: "Nair Carpentry",
        category: "carpentry",
        location: "Gbagada, Lagos",
        completedJobs: 12,
        startingPrice: "₦11,000/hr",
        tone: "amber",
      }),
      // Electrical (pending verification)
      buildArtisan("art-9", {
        firstName: "Ethan",
        lastName: "Coleman",
        email: "ethan@fixure.test",
        verified: false,
        businessName: "Coleman Electrical",
        category: "electrical",
        location: "Lekki, Lagos",
        completedJobs: 8,
        startingPrice: "₦14,000/hr",
        tone: "orange",
      }),
      // AC Repairs (verified, featured)
      buildArtisan("art-10", {
        firstName: "Anita",
        lastName: "Patel",
        email: "anita@fixure.test",
        verified: true,
        businessName: "Patel AC",
        category: "ac-repairs",
        location: "Victoria Island, Lagos",
        completedJobs: 88,
        startingPrice: "₦17,000/hr",
        tone: "sky",
      }),
      // Painting (verified)
      buildArtisan("art-11", {
        firstName: "Lisa",
        lastName: "Chen",
        email: "lisa@fixure.test",
        verified: true,
        businessName: "Chen Painting",
        category: "painting",
        location: "Yaba, Lagos",
        completedJobs: 47,
        startingPrice: "₦9,500/hr",
        tone: "orange",
      }),
      // Carpentry (verified)
      buildArtisan("art-12", {
        firstName: "Marcus",
        lastName: "Taylor",
        email: "marcus@fixure.test",
        verified: true,
        businessName: "Taylor Plumbing",
        category: "plumbing",
        location: "Surulere, Lagos",
        completedJobs: 31,
        startingPrice: "₦11,500/hr",
        tone: "teal",
      }),
      // Cleaning (verified)
      buildArtisan("art-13", {
        firstName: "Sofia",
        lastName: "Gomez",
        email: "sofia@fixure.test",
        verified: true,
        businessName: "Gomez Cleaning",
        category: "cleaning",
        location: "Surulere, Lagos",
        completedJobs: 66,
        startingPrice: "₦8,000/hr",
        tone: "teal",
      }),
      // Mechanics (verified)
      buildArtisan("art-14", {
        firstName: "Victor",
        lastName: "Huang",
        email: "victor@fixure.test",
        verified: true,
        businessName: "Huang Auto",
        category: "mechanics",
        location: "Lekki, Lagos",
        completedJobs: 22,
        startingPrice: "₦22,000/hr",
        tone: "navy",
      }),
    ],
    // 21 bookings covering all statuses
    bookings: [
      // REQUESTED
      buildBooking("bk-1", "art-1", "customer-1", "REQUESTED", fakeDate(-5)),
      buildBooking("bk-2", "art-2", "customer-2", "REQUESTED", fakeDate(-4)),
      // ACCEPTED
      buildBooking("bk-3", "art-1", "customer-1", "ACCEPTED", fakeDate(-3)),
      buildBooking("bk-4", "art-3", "customer-2", "ACCEPTED", fakeDate(-2)),
      // QUOTE_SUBMITTED
      buildBooking("bk-5", "art-4", "customer-1", "QUOTE_SUBMITTED", fakeDate(-1)),
      buildBooking("bk-6", "art-5", "customer-2", "QUOTE_SUBMITTED", fakeDate(-1)),
      // AWAITING_CUSTOMER_APPROVAL
      buildBooking("bk-7", "art-6", "customer-1", "AWAITING_CUSTOMER_APPROVAL", fakeDate(0)),
      buildBooking("bk-8", "art-7", "customer-2", "AWAITING_CUSTOMER_APPROVAL", fakeDate(0)),
      // CONFIRMED
      buildBooking("bk-9", "art-1", "customer-1", "CONFIRMED", fakeDate(1)),
      buildBooking("bk-10", "art-9", "customer-2", "CONFIRMED", fakeDate(1)),
      // ARTISAN_ON_THE_WAY
      buildBooking("bk-11", "art-10", "customer-1", "ARTISAN_ON_THE_WAY", fakeDate(2)),
      buildBooking("bk-12", "art-11", "customer-2", "ARTISAN_ON_THE_WAY", fakeDate(2)),
      // IN_PROGRESS
      buildBooking("bk-13", "art-12", "customer-1", "IN_PROGRESS", fakeDate(3)),
      buildBooking("bk-14", "art-13", "customer-2", "IN_PROGRESS", fakeDate(3)),
      // AWAITING_CUSTOMER_CONFIRMATION
      buildBooking("bk-15", "art-14", "customer-1", "AWAITING_CUSTOMER_CONFIRMATION", fakeDate(4)),
      buildBooking("bk-16", "art-1", "customer-2", "AWAITING_CUSTOMER_CONFIRMATION", fakeDate(4)),
      // COMPLETED (with review + dispute)
      buildBooking("bk-17", "art-2", "customer-1", "COMPLETED", fakeDate(5)),
      buildBooking("bk-18", "art-3", "customer-2", "COMPLETED", fakeDate(5)),
      // CANCELLED
      buildBooking("bk-19", "art-4", "customer-1", "CANCELLED", fakeDate(6)),
      buildBooking("bk-20", "art-5", "customer-2", "CANCELLED", fakeDate(6)),
      // DISPUTED
      buildBooking("bk-21", "art-6", "customer-1", "DISPUTED", fakeDate(7)),
      // Attach reviews to completed bookings
      ...[
        buildReview("rv-1", "bk-17", "art-2", "customer-1", 5, "Amina was fantastic — fixed our leak in under an hour and cleaned up perfectly."),
        buildReview("rv-2", "bk-18", "art-3", "customer-2", 4, "AC is blowing cold air again. Quick response, fair quote."),
        // One 3-star review for variety
        buildReview("rv-3", "bk-17", "art-2", "customer-1", 3, "Did the job but took longer than the quote suggested."),
      ].map((r) => ({
        ...r,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      })),
      // Attach disputes to two completed bookings
      ...[
        buildDispute("ds-1", "bk-17", "art-2", "customer-1", "QUALITY_ISSUE"),
        buildDispute("ds-2", "bk-18", "art-3", "customer-2", "WORK_NOT_COMPLETED"),
      ].map((d) => ({
        ...d,
        status: "OPEN",
        createdAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
        resolvedAt: null,
      })),
    ],
    // Baseline stats computed from the seed
    stats: {
      totalArtisans: 14,
      totalBookings: 21,
      totalReviews: 3,
      totalDisputes: 2,
      verifiedArtisans: 12,
      pendingVerificationArtisans: 2,
      totalCompletedBookings: 2,
      totalCancelledBookings: 2,
      totalDisputedBookings: 1,
      averageRating: 4.2,
    },
    // Mock persistence key (only used in mock mode; real mode reads from API)
    mockPersistenceKey: "fixure.mock.marketplace.v2",
    // Generated at
    generatedAt: typeof now === "object" ? now : new Date(now),
  };

  return seed;
}

export default buildSeedData;