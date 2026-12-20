/**
 * Real marketplace API adapter – used when NEXT_PUBLIC_MARKETPLACE_MODE=api
 *
 * Production-strict: ZERO silent mock fallbacks. Every call hits the real
 * Fixure PostgreSQL backend via apiClient and propagates errors cleanly to
 * the UI so users see accurate error and retry states.
 */

import { apiClient } from "@/services/api/client";
import { API_BASE_URL } from "@/lib/auth/auth-config";

export async function getCategories() {
  const resp = await apiClient.get("/marketplace/categories");
  return resp.data || [];
}

export async function getArtisans(filters = {}) {
  const params =
    typeof filters === "string"
      ? { categorySlug: filters }
      : filters || {};
  const resp = await apiClient.get("/marketplace/artisans", { params });
  return resp.data || [];
}

export async function getArtisan(id) {
  const resp = await apiClient.get(`/marketplace/artisans/${id}`);
  return resp.data || null;
}

export async function updateArtisanProfile(id, payload) {
  const resp = await apiClient.patch(`/marketplace/artisans/${id}`, payload);
  return resp.data;
}

export async function uploadVerificationDocument(formData) {
  const base = String(API_BASE_URL || "/api").replace(/\/+$/, "");
  const res = await fetch(`${base}/marketplace/artisans/verification`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.success === false) {
    throw new Error(payload?.message || "Could not upload verification document.");
  }
  return payload.data;
}

export async function reviewArtisanVerification(artisanId, status, notes = "") {
  const resp = await apiClient.patch("/marketplace/artisans/verification", {
    artisanId,
    status,
    notes,
  });
  return resp.data;
}

export async function getCustomers() {
  const resp = await apiClient.get("/marketplace/customers");
  return resp.data || [];
}

export async function getCustomer(id) {
  const customers = await getCustomers();
  return customers.find((c) => c.id === id) || null;
}

export async function getBookings(filters = {}) {
  const resp = await apiClient.get("/marketplace/bookings", { params: filters });
  return resp.data || [];
}

export async function getBooking(id) {
  const resp = await apiClient.get(`/marketplace/bookings/${id}`);
  return resp.data || null;
}

export async function getCustomerCancellableBookings(customerId) {
  const all = await getBookings({ customerId });
  const cancellable = ["REQUESTED", "ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL", "CONFIRMED"];
  return all.filter((b) => cancellable.includes(b.status));
}

export async function getArtisanQuoteNeededBookings(artisanId) {
  const all = await getBookings({ artisanId });
  const needed = ["ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
  return all.filter((b) => needed.includes(b.status));
}

export async function getActiveBookings() {
  const all = await getBookings();
  const active = ["ACCEPTED", "QUOTE_SUBMITTED", "CONFIRMED", "ARTISAN_ON_THE_WAY", "IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION"];
  return all.filter((b) => active.includes(b.status));
}

export async function getPendingBookings() {
  const all = await getBookings();
  const pending = ["REQUESTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
  return all.filter((b) => pending.includes(b.status));
}

export async function getCompletedBookings() {
  return getBookings({ status: "COMPLETED" });
}

export async function getDisputedBookings() {
  return getBookings({ status: "DISPUTED" });
}

export async function addBooking(booking) {
  const resp = await apiClient.post("/marketplace/bookings", booking);
  return resp.data;
}

export async function updateBookingStatus(bookingId, newStatus, extra = {}) {
  const resp = await apiClient.patch(`/marketplace/bookings/${bookingId}`, {
    status: newStatus,
    ...extra,
  });
  return resp.data;
}

export async function submitQuote(bookingId, quote) {
  const resp = await apiClient.post(`/marketplace/bookings/${bookingId}/quote`, quote);
  return resp.data;
}

export async function addReview(review) {
  const resp = await apiClient.post(
    `/marketplace/bookings/${review.bookingId}/reviews`,
    { rating: review.rating, comment: review.comment }
  );
  return resp.data;
}

export async function openDispute(dispute) {
  const resp = await apiClient.post(
    `/marketplace/bookings/${dispute.bookingId}/disputes`,
    { reason: dispute.reason, details: dispute.details || "" }
  );
  return resp.data;
}

export async function resolveDispute(disputeId, resolution) {
  const resp = await apiClient.patch(`/marketplace/disputes/${disputeId}`, {
    status: resolution.status,
    resolutionNote: resolution.resolutionNote || "",
  });
  return resp.data;
}

export async function askTelesales(payload) {
  const resp = await apiClient.post("/telesales", payload);
  return resp.data;
}

export async function linkWallet(id, proof) {
  return (await apiClient.post(`/marketplace/bookings/${id}/escrow`, proof)).data;
}

export const marketplaceApiAdapter = {
  linkWallet,
  getCategories,
  getArtisans,
  getArtisan,
  updateArtisanProfile,
  uploadVerificationDocument,
  reviewArtisanVerification,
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
  submitQuote,
  addReview,
  openDispute,
  resolveDispute,
  askTelesales,
};
