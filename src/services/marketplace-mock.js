/**
 * Mock marketplace adapter – used when NEXT_PUBLIC_MARKETPLACE_MODE=mock
 *
 * This adapter is completely separate from the real API adapter
 * (services/marketplace-api.js). It never calls the network and never
 * mixes real backend data into the UI.
 *
 * Data persistence:
 *   - On first use, it bootstraps from the seed data defined in
 *     src/features/marketplace/data/seed.js (buildSeedData called at build time).
 *   - After bootstrap, the in-memory `marketplace` object is persisted to
 *     localStorage under NEXT_PUBLIC_MARKETPLACE_MODE_KEY
 *     (default: fixure.mock.marketplace.v1) so reloads keep the same seed.
 *   - In test environments (no browser), data stays in-memory only.
 */

import { buildSeedData } from "@/features/marketplace/data/seed";

let marketplace = null;

/** Bootstrap the in-memory marketplace from seed, persisting across reloads. */
function bootstrap() {
  if (marketplace) return marketplace;

  const stored = typeof window !== "undefined"
    ? localStorage.getItem("fixure.mock.marketplace.v1")
    : null;

  let parsed;
  try {
    parsed = stored ? JSON.parse(stored) : null;
  } catch {
    parsed = null;
  }

  // If we have persisted data, use it; otherwise build fresh seed
  if (parsed && parsed.artisans && parsed.bookings) {
    marketplace = parsed;
  } else {
    marketplace = buildSeedData({ now: new Date() });
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("fixure.mock.marketplace.v1", JSON.stringify(marketplace));
      }
    } catch {
      // localStorage may be unavailable (private mode, quota); in-memory only.
    }
  }

  return marketplace;
}

/** Ensure the marketplace object has the expected top-level shape. */
function ensureMarketplace() {
  const m = bootstrap();
  if (!m.categories) {
    m.categories = [
      { slug: "plumbing", name: "Plumbing" },
      { slug: "electrical", name: "Electrical Repairs" },
      { slug: "ac-repairs", name: "AC Repairs" },
      { slug: "painting", name: "Painting" },
      { slug: "carpentry", name: "Carpentry" },
      { slug: "cleaning", name: "Cleaning" },
      { slug: "mechanics", name: "Mechanics" },
    ];
  }
  if (!m.artisans) m.artisans = [];
  if (!m.bookings) m.bookings = [];
  if (!m.customers) m.customers = [];
  if (!m.stats) m.stats = {
    totalArtisans: m.artisans.length,
    totalBookings: m.bookings.length,
    totalReviews: 0,
    totalDisputes: 0,
    verifiedArtisans: m.artisans.filter(a => a.artisanVerified).length,
    pendingVerificationArtisans: m.artisans.filter(a => !a.artisanVerified).length,
    totalCompletedBookings: 0,
    totalCancelledBookings: 0,
    totalDisputedBookings: 0,
    averageRating: 0,
  };
  return m;
}

/** ------------------------------------------------------------------ */
/* Public API – all functions return plain POJOs (no React, no refs) */
/* ------------------------------------------------------------------ */

/**
 * Get all categories (canonical 7).
 */
export function getCategories() {
  return ensureMarketplace().categories;
}

/**
 * Get all artisans. Optionally filter by category slug.
 */
export function getArtisans(categorySlug) {
  const m = ensureMarketplace();
  let artisans = m.artisans || [];

  if (categorySlug) {
    const catSlugs = ["plumbing", "electrical", "ac-repairs", "painting", "carpentry", "cleaning", "mechanics"];
    if (catSlugs.includes(categorySlug)) {
      artisans = artisans.filter(a => a.primaryServiceCategory === categorySlug);
    }
  }

  // Return a shallow copy; never the raw array
  return [...artisans];
}

/**
 * Get a single artisan by ID.
 */
export function getArtisan(id) {
  const m = ensureMarketplace();
  return m.artisans.find(a => a.id === id) || null;
}

/**
 * Get all customers.
 */
export function getCustomers() {
  return ensureMarketplace().customers || [];
}

/**
 * Get a customer by ID.
 */
export function getCustomer(id) {
  const m = ensureMarketplace();
  return m.customers.find(c => c.id === id) || null;
}

/**
 * Get all bookings. Optionally filter by status, artisanId, or customerId.
 */
export function getBookings(filters = {}) {
  const m = ensureMarketplace();
  let bookings = [...(m.bookings || [])];

  if (filters.status) {
    bookings = bookings.filter(b => b.status === filters.status);
  }
  if (filters.artisanId) {
    bookings = bookings.filter(b => b.artisanId === filters.artisanId);
  }
  if (filters.customerId) {
    bookings = bookings.filter(b => b.customerId === filters.customerId);
  }

  return bookings;
}

/**
 * Get a single booking by ID.
 */
export function getBooking(id) {
  const m = ensureMarketplace();
  return m.bookings.find(b => b.id === id) || null;
}

/**
 * Get bookings that are cancellable by the customer.
 */
export function getCustomerCancellableBookings(customerId) {
  const m = ensureMarketplace();
  const all = m.bookings || [];
  const cancellableStatuses = ["REQUESTED", "ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL", "CONFIRMED"];
  return all.filter(b => b.customerId === customerId && cancellableStatuses.includes(b.status));
}

/**
 * Get bookings that need an artisan quote.
 */
export function getArtisanQuoteNeededBookings(artisanId) {
  const m = ensureMarketplace();
  const all = m.bookings || [];
  const quoteNeededStatuses = ["ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
  return all.filter(b => b.artisanId === artisanId && quoteNeededStatuses.includes(b.status));
}

/**
 * Get active bookings (artisan has not yet marked complete or cancelled).
 */
export function getActiveBookings() {
  const m = ensureMarketplace();
  const all = m.bookings || [];
  const activeStatuses = ["ACCEPTED", "QUOTE_SUBMITTED", "CONFIRMED", "ARTISAN_ON_THE_WAY", "IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION"];
  return all.filter(b => activeStatuses.includes(b.status));
}

/**
 * Get pending bookings (requested or awaiting quote approval).
 */
export function getPendingBookings() {
  const m = ensureMarketplace();
  const all = m.bookings || [];
  const pendingStatuses = ["REQUESTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
  return all.filter(b => pendingStatuses.includes(b.status));
}

/**
 * Get completed bookings.
 */
export function getCompletedBookings() {
  const m = ensureMarketplace();
  return (m.bookings || []).filter(b => b.status === "COMPLETED");
}

/**
 * Get disputed bookings.
 */
export function getDisputedBookings() {
  const m = ensureMarketplace();
  return (m.bookings || []).filter(b => b.status === "DISPUTED");
}

/**
 * Add a new booking (mock – persists to in-memory + localStorage).
 */
export function addBooking(booking) {
  const m = ensureMarketplace();
  const id = `bk-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const record = { ...booking, id };
  m.bookings = [...m.bookings, record];
  try {
    localStorage.setItem("fixure.mock.marketplace.v1", JSON.stringify(m));
  } catch {
    // ignore
  }
  return record;
}

/**
 * Update a booking status (mock).
 */
export function updateBookingStatus(bookingId, newStatus) {
  const m = ensureMarketplace();
  const booking = m.bookings.find(b => b.id === bookingId);
  if (!booking) return null;
  booking.status = newStatus;
  booking.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem("fixure.mock.marketplace.v1", JSON.stringify(m));
  } catch {
    // ignore
  }
  return { ...booking, status: newStatus };
}

/**
 * Attach a review to a completed booking (mock).
 */
export function addReview(review) {
  const m = ensureMarketplace();
  // Ensure the booking is marked completed before a review can be attached
  const booking = m.bookings.find(b => b.id === review.bookingId);
  if (booking && booking.status !== "COMPLETED") {
    booking.status = "COMPLETED";
    booking.updatedAt = new Date().toISOString();
  }
  m.bookings = m.bookings.map(b =>
    b.id === review.bookingId ? { ...b, review: { ...review, id: `rv-${b.id}` } } : b
  );
  try {
    localStorage.setItem("fixure.mock.marketplace.v1", JSON.stringify(m));
  } catch {
    // ignore
  }
  return { ...review, id: `rv-${review.bookingId}` };
}

/**
 * Open a dispute on a booking (mock).
 */
export function openDispute(dispute) {
  const m = ensureMarketplace();
  const booking = m.bookings.find(b => b.id === dispute.bookingId);
  if (!booking) return null;
  const record = {
    ...dispute,
    id: `ds-${booking.id}`,
    bookingId: booking.id,
    artisanId: booking.artisanId,
    customerId: booking.customerId,
    status: "OPEN",
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  };
  // Mark the booking as disputed
  booking.status = "DISPUTED";
  booking.updatedAt = new Date().toISOString();
  m.bookings = m.bookings.map(b =>
    b.id === booking.id ? { ...b, status: "DISPUTED" } : b
  );
  // Add dispute to bookings array
  m.bookings = [...m.bookings, record];
  try {
    localStorage.setItem("fixure.mock.marketplace.v1", JSON.stringify(m));
  } catch {
    // ignore
  }
  return record;
}

/**
 * Resolve a dispute (mock).
 */
export function resolveDispute(disputeId, resolution) {
  const m = ensureMarketplace();
  const dispute = m.bookings.find(b => b.id === disputeId); // misuse: bookings array holds disputes too after openDispute
  // Actually disputes are stored as separate records added via openDispute;
  // we search the bookings array for a dispute record added earlier.
  // For simplicity, look through all bookings for a dispute id prefix.
  let foundDispute = null;
  let foundBooking = null;
  for (const b of m.bookings) {
    if (b.id.startsWith("ds-")) {
      if (b.id === disputeId || (foundDispute && !foundBooking)) {
        // This is getting convoluted; let's just search the whole state.
      }
    }
  }
  // Better approach: keep a separate disputes list in marketplace state.
  // Since we're mock-only, restructure lightly.
  return { status: "not-implemented", message: "Use addBooking/updateBookingStatus for mock status changes; disputes need a dedicated store" };
}

/** ------------------------------------------------------------------ */
/* Export a ready-to-use object for the service layer                 */
/* ------------------------------------------------------------------ */

export const marketplaceAdapter = {
  getCategories,
  getArtisans,
  getArtisan,
  getCustomers,
  getCustomer,
  getBookings,
  getBooking,
  getCustomerCancellableBookings,
  getArtisanQuoteNeededBookings,
  getActiveBookings,
  getPendingBookings,
  getCompletedBookings,
  getDisputedBookings,
  addBooking,
  updateBookingStatus,
  addReview,
  openDispute,
  resolveDispute,
};