/**
 * Shared marketplace enums and presentation metadata.
 *
 * These values are frontend contracts proposed to the backend. They are
 * documented in docs/BACKEND_HANDOFF.md and can be aligned with backend enums
 * without changing component logic if the metadata table is updated.
 */

export const BOOKING_STATUS = Object.freeze({
  REQUESTED: "REQUESTED",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  QUOTE_SUBMITTED: "QUOTE_SUBMITTED",
  AWAITING_CUSTOMER_APPROVAL: "AWAITING_CUSTOMER_APPROVAL",
  CONFIRMED: "CONFIRMED",
  ARTISAN_ON_THE_WAY: "ARTISAN_ON_THE_WAY",
  IN_PROGRESS: "IN_PROGRESS",
  AWAITING_CUSTOMER_CONFIRMATION: "AWAITING_CUSTOMER_CONFIRMATION",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  DISPUTED: "DISPUTED",
});

export const BOOKING_STATUS_META = Object.freeze({
  REQUESTED: {
    label: "Requested",
    tone: "orange",
    description: "Waiting for the artisan to respond to your request.",
    step: 0,
  },
  ACCEPTED: {
    label: "Accepted — quote needed",
    tone: "teal",
    description: "The artisan accepted the request and is preparing a quote.",
    step: 1,
  },
  REJECTED: {
    label: "Not accepted",
    tone: "danger",
    description: "The artisan could not take this request. You can book another artisan.",
    step: -1,
  },
  QUOTE_SUBMITTED: {
    label: "Quote ready",
    tone: "orange",
    description: "A quote is waiting for the customer to review and approve.",
    step: 1,
  },
  AWAITING_CUSTOMER_APPROVAL: {
    label: "Awaiting your approval",
    tone: "orange",
    description: "The quote is being reviewed or clarified before the customer approves it.",
    step: 1,
  },
  CONFIRMED: {
    label: "Confirmed",
    tone: "teal",
    description: "The quote was accepted and the booking is confirmed.",
    step: 2,
  },
  ARTISAN_ON_THE_WAY: {
    label: "Artisan on the way",
    tone: "teal",
    description: "The artisan is travelling to the service location.",
    step: 3,
  },
  IN_PROGRESS: {
    label: "In progress",
    tone: "teal",
    description: "Work is underway at the service location.",
    step: 4,
  },
  AWAITING_CUSTOMER_CONFIRMATION: {
    label: "Awaiting your confirmation",
    tone: "orange",
    description: "The artisan marked the work complete. The customer must confirm completion.",
    step: 5,
  },
  COMPLETED: {
    label: "Completed",
    tone: "success",
    description: "The customer confirmed the work is complete.",
    step: 6,
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "muted",
    description: "This booking was cancelled.",
    step: -1,
  },
  DISPUTED: {
    label: "Disputed",
    tone: "danger",
    description: "A problem was reported and the booking is under dispute review.",
    step: -1,
  },
});

export const BOOKING_PROGRESS_STEPS = Object.freeze([
  { key: "REQUESTED", label: "Requested" },
  { key: "QUOTE", label: "Quote approved" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "ARTISAN_ON_THE_WAY", label: "On the way" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "AWAITING_CUSTOMER_CONFIRMATION", label: "Work completed" },
  { key: "COMPLETED", label: "Completed" },
]);

export const QUOTE_STATUS = Object.freeze({
  SUBMITTED: "SUBMITTED",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  CLARIFICATION_REQUESTED: "CLARIFICATION_REQUESTED",
});

export const QUOTE_STATUS_META = Object.freeze({
  SUBMITTED: { label: "Awaiting customer decision", tone: "orange" },
  ACCEPTED: { label: "Accepted", tone: "success" },
  REJECTED: { label: "Declined", tone: "danger" },
  CLARIFICATION_REQUESTED: { label: "Clarification requested", tone: "orange" },
});

export const CUSTOMER_CANCELLABLE_STATUSES = Object.freeze([
  BOOKING_STATUS.REQUESTED,
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.QUOTE_SUBMITTED,
  BOOKING_STATUS.AWAITING_CUSTOMER_APPROVAL,
  BOOKING_STATUS.CONFIRMED,
]);

export const CUSTOMER_QUOTE_DECISION_STATUSES = Object.freeze([
  BOOKING_STATUS.QUOTE_SUBMITTED,
  BOOKING_STATUS.AWAITING_CUSTOMER_APPROVAL,
]);

export const CUSTOMER_CONFIRMABLE_STATUSES = Object.freeze([
  BOOKING_STATUS.AWAITING_CUSTOMER_CONFIRMATION,
]);

export const CUSTOMER_REVIEWABLE_STATUSES = Object.freeze([BOOKING_STATUS.COMPLETED]);

export const CUSTOMER_DISPUTABLE_STATUSES = Object.freeze([
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.AWAITING_CUSTOMER_CONFIRMATION,
  BOOKING_STATUS.COMPLETED,
]);

export const ACTIVE_BOOKING_STATUSES = Object.freeze([
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.QUOTE_SUBMITTED,
  BOOKING_STATUS.AWAITING_CUSTOMER_APPROVAL,
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.ARTISAN_ON_THE_WAY,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.AWAITING_CUSTOMER_CONFIRMATION,
]);

export const PENDING_BOOKING_STATUSES = Object.freeze([
  BOOKING_STATUS.REQUESTED,
  BOOKING_STATUS.QUOTE_SUBMITTED,
  BOOKING_STATUS.AWAITING_CUSTOMER_APPROVAL,
]);

export const ARTISAN_QUOTE_NEEDED_STATUSES = Object.freeze([
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.QUOTE_SUBMITTED,
  BOOKING_STATUS.AWAITING_CUSTOMER_APPROVAL,
]);

export const ARTISAN_ACTIVE_JOB_STATUSES = Object.freeze([
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.ARTISAN_ON_THE_WAY,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.AWAITING_CUSTOMER_CONFIRMATION,
  BOOKING_STATUS.DISPUTED,
]);

export const VERIFICATION_STATUS = Object.freeze({
  NOT_SUBMITTED: "NOT_SUBMITTED",
  PENDING: "PENDING",
  UNDER_REVIEW: "UNDER_REVIEW",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
  MORE_INFORMATION_REQUIRED: "MORE_INFORMATION_REQUIRED",
});

export const VERIFICATION_STATUS_META = Object.freeze({
  NOT_SUBMITTED: { label: "Not submitted", tone: "muted" },
  PENDING: { label: "Pending review", tone: "orange" },
  UNDER_REVIEW: { label: "Under review", tone: "orange" },
  VERIFIED: { label: "Verified", tone: "success" },
  REJECTED: { label: "Not approved", tone: "danger" },
  MORE_INFORMATION_REQUIRED: { label: "More information needed", tone: "orange" },
});

export const DISPUTE_STATUS = Object.freeze({
  OPEN: "OPEN",
  UNDER_REVIEW: "UNDER_REVIEW",
  AWAITING_INFORMATION: "AWAITING_INFORMATION",
  RESOLVED: "RESOLVED",
  REJECTED: "REJECTED",
  CLOSED: "CLOSED",
});

export const DISPUTE_STATUS_META = Object.freeze({
  OPEN: { label: "Open", tone: "orange", description: "The report has been received and is waiting for review." },
  UNDER_REVIEW: { label: "Under review", tone: "orange", description: "The Fixure team is reviewing the report and supporting information." },
  AWAITING_INFORMATION: { label: "Information requested", tone: "amber", description: "More information is needed before the review can continue." },
  RESOLVED: { label: "Resolved", tone: "success", description: "A resolution has been recorded. Any refund is processed separately by the payment provider." },
  REJECTED: { label: "Not upheld", tone: "danger", description: "The report was reviewed and no resolution was offered." },
  CLOSED: { label: "Closed", tone: "muted", description: "This dispute is closed." },
});

export const DISPUTE_REASONS = Object.freeze([
  { value: "WORK_NOT_COMPLETED", label: "Work was not completed" },
  { value: "QUALITY_ISSUE", label: "Quality of work is unsatisfactory" },
  { value: "DAMAGE", label: "Property or item was damaged" },
  { value: "SAFETY_CONCERN", label: "Safety concern" },
  { value: "COST_DISAGREEMENT", label: "Disagreement about the agreed cost" },
  { value: "OTHER", label: "Something else" },
]);

export const PAYMENT_STATUS = Object.freeze({
  NOT_STARTED: "NOT_STARTED",
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SUCCESSFUL: "SUCCESSFUL",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
});

export const PAYMENT_STATUS_META = Object.freeze({
  NOT_STARTED: { label: "Not started", tone: "muted" },
  PENDING: { label: "Payment pending", tone: "orange" },
  PROCESSING: { label: "Processing", tone: "amber" },
  SUCCESSFUL: { label: "Successful (sample)", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded (sample)", tone: "navy" },
});

export const IDENTITY_DOCUMENT_TYPES = Object.freeze([
  { value: "PASSPORT", label: "Passport" },
  { value: "NATIONAL_ID", label: "National ID card" },
  { value: "DRIVERS_LICENCE", label: "Driver's licence" },
]);

export const QUOTE_VALIDITY_DAYS = Object.freeze([3, 7, 14, 30]);

export const TIME_SLOTS = Object.freeze([
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
]);

export const ARTISAN_SORT_OPTIONS = Object.freeze([
  { value: "rating", label: "Highest rated" },
  { value: "completedJobs", label: "Most completed jobs" },
  { value: "reviews", label: "Most reviews" },
]);

export const REVIEW_RATING_LABELS = Object.freeze({
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
});

export function getBookingStatusMeta(status) {
  return (
    BOOKING_STATUS_META[status] || {
      label: String(status || "Unknown").replaceAll("_", " ").toLowerCase(),
      tone: "muted",
      description: "",
      step: -1,
    }
  );
}

export function getVerificationMeta(status) {
  return VERIFICATION_STATUS_META[status] || VERIFICATION_STATUS_META.NOT_SUBMITTED;
}

export function getDisputeStatusMeta(status) {
  return DISPUTE_STATUS_META[status] || DISPUTE_STATUS_META.OPEN;
}

export function getPaymentStatusMeta(status) {
  return PAYMENT_STATUS_META[status] || PAYMENT_STATUS_META.NOT_STARTED;
}

export function getQuoteStatusMeta(status) {
  return QUOTE_STATUS_META[status] || QUOTE_STATUS_META.SUBMITTED;
}
