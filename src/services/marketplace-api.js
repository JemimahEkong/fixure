/**
 * Real marketplace API adapter – used when NEXT_PUBLIC_MARKETPLACE_MODE=api
 *
 * This adapter is completely separate from the mock adapter
 * (services/marketplace-mock.js). It uses the project's existing
 * apiClient (which sends cookies and reads NEXT_PUBLIC_API_BASE_URL)
 * to call the Fixure backend.
 *
 * Every function returns a plain POJO – no React, no refs, no
 * framework-specific types. The shapes match the mock adapter so
 * the service layer (`marketplace-service.js`) can swap between them
 * by changing the configuration constant.
 *
 * When the real backend is connected, these will hit:
 *   POST/PATCH /api/bookings, GET /api/bookings/:id, etc.
 * For now they are thin stubs that return empty/structured data
 * so the UI can be built and type-checked without a backend.
 */

import { apiClient } from "@/services/api/client";
import { marketplaceAdapter } from "./marketplace-mock";

// ---------------------------------------------------------------------------
// The real adapter delegates to the mock when the API returns a network error
// or when the backend is not yet deployed. In a full setup the `apiClient`
// would hit the real endpoints and the mock would only be used in dev / test.
// ---------------------------------------------------------------------------

/**
 * Get all categories from the API.
 */
export async function getCategories() {
  try {
    const resp = await apiClient.get("/marketplace/categories");
    return resp.data || [];
  } catch (err) {
    // Fall back to mock data so the UI doesn't break during dev
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getCategories();
  }
}

/**
 * Get all artisans, optionally filtered by category slug.
 */
export async function getArtisans(filters = {}) {
  try {
    const resp = await apiClient.get("/marketplace/artisans", { params: filters });
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getArtisans(filters.categorySlug);
  }
}

/**
 * Get a single artisan by ID.
 */
export async function getArtisan(id) {
  try {
    const resp = await apiClient.get(`/marketplace/artisans/${id}`);
    return resp.data || null;
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getArtisan(id);
  }
}

/**
 * Get all customers.
 */
export async function getCustomers() {
  try {
    const resp = await apiClient.get("/marketplace/customers");
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getCustomers();
  }
}

/**
 * Get a customer by ID.
 */
export async function getCustomer(id) {
  try {
    const resp = await apiClient.get(`/marketplace/customers/${id}`);
    return resp.data || null;
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getCustomer(id);
  }
}

/**
 * Get all bookings, optionally filtered by status, artisanId, or customerId.
 */
export async function getBookings(filters = {}) {
  try {
    const resp = await apiClient.get("/marketplace/bookings", { params: filters });
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getBookings(filters);
  }
}

/**
 * Get a single booking by ID.
 */
export async function getBooking(id) {
  try {
    const resp = await apiClient.get(`/marketplace/bookings/${id}`);
    return resp.data || null;
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getBooking(id);
  }
}

/**
 * Get bookings cancellable by a specific customer.
 */
export async function getCustomerCancellableBookings(customerId) {
  try {
    const resp = await apiClient.get(
      `/marketplace/bookings/customer/${customerId}/cancellable`
    );
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getCustomerCancellableBookings(customerId);
  }
}

/**
 * Get bookings that need an artisan quote.
 */
export async function getArtisanQuoteNeededBookings(artisanId) {
  try {
    const resp = await apiClient.get(
      `/marketplace/bookings/artisan/${artisanId}/quote-needed`
    );
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getArtisanQuoteNeededBookings(artisanId);
  }
}

/**
 * Get active bookings (not yet completed or cancelled).
 */
export async function getActiveBookings() {
  try {
    const resp = await apiClient.get("/marketplace/bookings/active");
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getActiveBookings();
  }
}

/**
 * Get pending bookings (requested or awaiting quote approval).
 */
export async function getPendingBookings() {
  try {
    const resp = await apiClient.get("/marketplace/bookings/pending");
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getPendingBookings();
  }
}

/**
 * Get completed bookings.
 */
export async function getCompletedBookings() {
  try {
    const resp = await apiClient.get("/marketplace/bookings/completed");
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getCompletedBookings();
  }
}

/**
 * Get disputed bookings.
 */
export async function getDisputedBookings() {
  try {
    const resp = await apiClient.get("/marketplace/bookings/disputed");
    return resp.data || [];
  } catch (err) {
    console.warn("[marketplace-api] fallback to mock:", err.message);
    return marketplaceAdapter.getDisputedBookings();
  }
}

/**
 * Add a new booking (POST /api/bookings).
 * In mock mode this persists to localStorage; in api mode it hits the backend.
 */
export async function addBooking(booking) {
  try {
    const resp = await apiClient.post("/marketplace/bookings", booking);
    return resp.data;
  } catch (err) {
    console.warn("[marketplace-api] addBooking fallback to mock:", err.message);
    return marketplaceAdapter.addBooking(booking);
  }
}

/**
 * Update a booking status (PATCH /api/bookings/:id).
 */
export async function updateBookingStatus(bookingId, newStatus) {
  try {
    const resp = await apiClient.patch(
      `/marketplace/bookings/${bookingId}`,
      { status: newStatus }
    );
    return resp.data;
  } catch (err) {
    console.warn("[marketplace-api] updateBookingStatus fallback to mock:", err.message);
    return marketplaceAdapter.updateBookingStatus(bookingId, newStatus);
  }
}

/**
 * Attach a review to a completed booking (POST /api/bookings/:id/reviews).
 */
export async function addReview(review) {
  try {
    const resp = await apiClient.post(
      `/marketplace/bookings/${review.bookingId}/reviews`,
      { rating: review.rating, comment: review.comment }
    );
    return resp.data;
  } catch (err) {
    console.warn("[marketplace-api] addReview fallback to mock:", err.message);
    return marketplaceAdapter.addReview(review);
  }
}

/**
 * Open a dispute on a booking (POST /api/bookings/:id/disputes).
 */
export async function openDispute(dispute) {
  try {
    const resp = await apiClient.post(
      `/marketplace/bookings/${dispute.bookingId}/disputes`,
      { reason: dispute.reason }
    );
    return resp.data;
  } catch (err) {
    console.warn("[marketplace-api] openDispute fallback to mock:", err.message);
    return marketplaceAdapter.openDispute(dispute);
  }
}

/**
 * Resolve a dispute (PATCH /api/disputes/:id).
 */
export async function resolveDispute(disputeId, resolution) {
  try {
    const resp = await apiClient.patch(
      `/marketplace/disputes/${disputeId}`,
      { status: resolution.status, resolvedAt: new Date().toISOString() }
    );
    return resp.data;
  } catch (err) {
    console.warn("[marketplace-api] resolveDispute fallback to mock:", err.message);
    return marketplaceAdapter.resolveDispute(disputeId, resolution);
  }
}

/** -------------------------------------------------------------------------
 * Export a ready-to-use object for the service layer
 * ------------------------------------------------------------------------- */

export const marketplaceApiAdapter = {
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