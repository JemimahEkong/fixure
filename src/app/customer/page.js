"use client";

import EscrowPanel from "@/features/escrow/EscrowPanel";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Copy,
  KeyRound,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  TriangleAlert,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  getBookingStatusMeta,
  CUSTOMER_CANCELLABLE_STATUSES,
  CUSTOMER_QUOTE_DECISION_STATUSES,
} from "@/features/marketplace/constants/marketplace";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import ArtisanAvatar from "@/components/ArtisanAvatar";
import { getArtisanDisplayName } from "@/lib/avatar";
import { formatNaira } from "@/lib/currency";

const PENDING = ["REQUESTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
const ACTIVE = [
  "ACCEPTED",
  "CONFIRMED",
  "ARTISAN_ON_THE_WAY",
  "IN_PROGRESS",
  "AWAITING_CUSTOMER_CONFIRMATION",
];

const TONE_CLASSES = {
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  orange: "bg-orange/20 text-orange-dark",
  teal: "bg-teal-soft text-teal-dark",
  muted: "bg-navy/[0.06] text-muted",
  amber: "bg-amber-soft text-orange-dark",
  navy: "bg-navy/10 text-navy",
};

function StatusChip({ status }) {
  const meta = getBookingStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold ${
        TONE_CLASSES[meta.tone] || TONE_CLASSES.muted
      }`}
    >
      {meta.label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[28px] border-2 border-dashed border-navy/25 bg-white/70 px-6 py-12 text-center">
      <svg
        viewBox="0 0 220 150"
        className="mx-auto h-auto w-full max-w-[220px]"
        fill="none"
        aria-hidden="true"
      >
        <rect x="10" y="10" width="200" height="130" rx="28" fill="#E5F4F0" stroke="#172B3A" strokeWidth="4" />
        <path d="M62 82l48-36 48 36v38H62z" fill="#FFFFFF" stroke="#172B3A" strokeWidth="4" strokeLinejoin="round" />
        <path d="M48 86l62-48 62 48" stroke="#172B3A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="98" y="94" width="24" height="26" rx="5" fill="#1D9A8A" stroke="#172B3A" strokeWidth="4" />
        <circle cx="164" cy="42" r="16" fill="#F29A57" stroke="#172B3A" strokeWidth="4" />
        <path d="M164 34v16M156 42h16" stroke="#172B3A" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h2 className="mt-5 type-h3 text-navy">No bookings yet</h2>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">
        When you request a service, it will show up here with clear status
        updates from start to finish.
      </p>
      <Link href="/artisans" className="btn btn-primary mt-5">
        Find a service
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [reviewFor, setReviewFor] = useState(null);
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");
  const [reportFor, setReportFor] = useState(null);
  const [reportReason, setReportReason] = useState("QUALITY_ISSUE");
  const [copiedCode, setCopiedCode] = useState(null);

  function copyGatePass(code, artisanName) {
    const text = `Fixure Estate Gate-Pass: ${code} — Verified Artisan: ${artisanName}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  }

  const refresh = useCallback(async () => {
    if (!user) return;
    const [bookingList, artisanList] = await Promise.all([
      marketplace.getBookings({ customerId: user.id }),
      marketplace.getArtisans(),
    ]);
    setBookings(bookingList);
    setArtisans(artisanList);
    setError(null);
  }, [user]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!user) return;
      try {
        const [bookingList, artisanList] = await Promise.all([
          marketplace.getBookings({ customerId: user.id }),
          marketplace.getArtisans(),
        ]);
        if (!active) return;
        setBookings(bookingList);
        setArtisans(artisanList);
        setError(null);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load bookings");
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [user]);

  const artisanMap = useMemo(() => {
    const map = new Map();
    artisans.forEach((a) => map.set(a.id, a));
    return map;
  }, [artisans]);

  const pending = bookings.filter((b) => PENDING.includes(b.status));
  const active = bookings.filter((b) => ACTIVE.includes(b.status));
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const other = bookings.filter(
    (b) => !PENDING.includes(b.status) && !ACTIVE.includes(b.status) && b.status !== "COMPLETED",
  );

  async function updateStatus(bookingId, status) {
    if (busyId) return;
    if (status === "CANCELLED") {
      if (typeof window !== "undefined" && !window.confirm("Cancel this booking request? This cannot be undone.")) {
        return;
      }
    }
    if (status === "COMPLETED") {
      if (typeof window !== "undefined" && !window.confirm("Confirm that this job is fully completed?")) {
        return;
      }
    }
    setBusyId(bookingId);
    setActionError(null);
    try {
      const result = await marketplace.updateBookingStatus(bookingId, status);
      if (!result) throw new Error("Could not update this booking. Please try again.");
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not update this booking.");
    } finally {
      setBusyId(null);
    }
  }

  async function submitReview(event, booking) {
    event.preventDefault();
    if (busyId) return;
    setBusyId(booking.id);
    setActionError(null);
    try {
      if (reviewComment.trim().length < 3) {
        throw new Error("Please add a short note about the job.");
      }
      await marketplace.addReview({
        bookingId: booking.id,
        artisanId: booking.artisanId,
        customerId: user.id,
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      });
      setReviewFor(null);
      setReviewComment("");
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not submit your review.");
    } finally {
      setBusyId(null);
    }
  }

  async function submitReport(event, booking) {
    event.preventDefault();
    if (busyId) return;
    setBusyId(booking.id);
    setActionError(null);
    try {
      await marketplace.openDispute({ bookingId: booking.id, reason: reportReason });
      setReportFor(null);
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not open a dispute.");
    } finally {
      setBusyId(null);
    }
  }

  function renderBooking(b) {
    const artisan = artisanMap.get(b.artisanId);
    const name = artisan ? getArtisanDisplayName(artisan) : "Fixure artisan";
    const meta = getBookingStatusMeta(b.status);
    const quoteAmount = b.quote?.amount;
    const canCancel = CUSTOMER_CANCELLABLE_STATUSES.includes(b.status);
    const canApprove = CUSTOMER_QUOTE_DECISION_STATUSES.includes(b.status) && b.quote;
    const canConfirm = b.status === "AWAITING_CUSTOMER_CONFIRMATION";
    const canReview = b.status === "COMPLETED" && !b.review;
    const canReport =
      ["IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION", "COMPLETED"].includes(b.status) &&
      !b.dispute &&
      b.status !== "DISPUTED";

    return (
      <div
        key={b.id}
        className="rounded-[24px] border-2 border-navy bg-white p-4 shadow-brutal-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <ArtisanAvatar artisan={artisan || { id: b.artisanId }} size="sm" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-navy">{name}</p>
                <StatusChip status={b.status} />
              </div>
              <p className="mt-0.5 text-sm font-medium text-muted">
                {getCategoryName(b.serviceCategory)} · {b.serviceLocation || "Lagos"}
              </p>
              <p className="mt-1 text-xs text-muted">{meta.description}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end">
            {quoteAmount != null ? (
              <p className="font-display text-lg font-extrabold text-navy">
                {formatNaira(quoteAmount)}
              </p>
            ) : (
              <p className="text-xs font-semibold text-muted">Quote pending</p>
            )}
            <p className="flex items-center gap-1 text-xs text-muted">
              <CalendarDays size={13} aria-hidden="true" />
              {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
            </p>
          </div>
        </div>

        {/* Itemized quotation breakdown + direct payment MVP notice */}
        {b.quote && (
          <div className="mt-4 rounded-2xl border-2 border-navy/10 bg-ivory/70 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold uppercase tracking-[0.08em] text-navy">
                Itemized Quotation
              </span>
              {b.quote.validUntil && (
                <span className="text-muted">
                  Valid until {new Date(b.quote.validUntil).toLocaleDateString()}
                </span>
              )}
            </div>
            {(b.quote.laborAmount > 0 || b.quote.materialsAmount > 0) && (
              <div className="mt-2 flex flex-wrap gap-4 font-semibold text-ink/80">
                <span>Labor: {formatNaira(b.quote.laborAmount)}</span>
                <span>Materials: {formatNaira(b.quote.materialsAmount)}</span>
              </div>
            )}
            {b.quote.notes && <p className="mt-1.5 text-ink/75">{b.quote.notes}</p>}
            <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-teal-dark">
              <ShieldCheck size={13} aria-hidden="true" />
              Pay the artisan directly after completion. Test ETH has no cash value.
            </p>
          </div>
        )}

        {/* Verifiable Estate Gate-Pass Card */}
        {b.estateGateCode && ["ARTISAN_ON_THE_WAY", "IN_PROGRESS"].includes(b.status) && (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-teal bg-teal-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <KeyRound size={18} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-teal-dark">
                  Estate Gate-Pass · Verified Arrival PIN
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-navy">
                  {b.estateGateCode}
                </p>
                <p className="text-[11px] text-ink/75">
                  Share this code with estate security for {name}.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyGatePass(b.estateGateCode, name)}
              className="btn btn-outline !min-h-[36px] !px-3 !py-1.5 text-xs shrink-0"
            >
              <Copy size={13} aria-hidden="true" />
              {copiedCode === b.estateGateCode ? "Copied!" : "Copy for security"}
            </button>
          </div>
        )}

        {(canCancel || canApprove || canConfirm || canReview || canReport) && (
          <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-navy/10 pt-4">
            {canApprove && (
              <button
                type="button"
                disabled={busyId === b.id}
                onClick={() => updateStatus(b.id, "CONFIRMED")}
                className="btn btn-primary !min-h-[40px] !py-2 text-xs"
              >
                Approve quote
              </button>
            )}
            {canConfirm && (
              <button
                type="button"
                disabled={busyId === b.id}
                onClick={() => updateStatus(b.id, "COMPLETED")}
                className="btn btn-primary !min-h-[40px] !py-2 text-xs"
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                Confirm completion
              </button>
            )}
            {canReview && (
              <button
                type="button"
                onClick={() => {
                  setReviewFor(reviewFor === b.id ? null : b.id);
                  setReportFor(null);
                }}
                className="btn btn-outline !min-h-[40px] !py-2 text-xs"
              >
                <Star size={14} aria-hidden="true" />
                Leave a review
              </button>
            )}
            {canReport && (
              <button
                type="button"
                onClick={() => {
                  setReportFor(reportFor === b.id ? null : b.id);
                  setReviewFor(null);
                }}
                className="btn btn-outline !min-h-[40px] !py-2 text-xs"
              >
                <TriangleAlert size={14} aria-hidden="true" />
                Report a problem
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                disabled={busyId === b.id}
                onClick={() => updateStatus(b.id, "CANCELLED")}
                className="btn btn-outline !min-h-[40px] !py-2 text-xs"
              >
                Cancel request
              </button>
            )}
            {busyId === b.id && (
              <span className="self-center text-xs font-medium text-muted">Updating…</span>
            )}
          </div>
        )}

        {b.review && (
          <div className="mt-4 rounded-2xl bg-teal-soft px-4 py-3 text-sm">
            <p className="flex items-center gap-1.5 font-bold text-navy">
              <Star size={14} className="fill-orange text-orange" aria-hidden="true" />
              Your review: {b.review.rating}.0
            </p>
            <p className="mt-1 text-ink/75">{b.review.comment}</p>
          </div>
        )}

        {b.status === "DISPUTED" && !b.dispute && (
          <p className="mt-4 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
            A problem has been reported on this booking and is under review.
          </p>
        )}
        {b.dispute && (
          <p className="mt-4 rounded-2xl bg-orange/10 px-4 py-3 text-sm font-semibold text-orange-dark">
            Dispute reported — {b.dispute.reason?.replaceAll("_", " ").toLowerCase()}. Our
            team will review it.
          </p>
        )}

        {reviewFor === b.id && (
          <form
            onSubmit={(e) => submitReview(e, b)}
            className="mt-4 rounded-2xl border-2 border-line bg-ivory/60 p-4"
          >
            <p className="text-sm font-bold text-navy">How did it go?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
                aria-label="Rating"
                className="field !min-h-[42px] !w-auto !py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell others about the work…"
                className="field !min-h-[42px] !flex-1 !py-2 text-sm"
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                disabled={busyId === b.id}
                className="btn btn-primary !min-h-[40px] !py-2 text-xs"
              >
                Submit review
              </button>
              <button
                type="button"
                onClick={() => setReviewFor(null)}
                className="btn btn-outline !min-h-[40px] !py-2 text-xs"
              >
                Close
              </button>
            </div>
          </form>
        )}

        {reportFor === b.id && (
          <form
            onSubmit={(e) => submitReport(e, b)}
            className="mt-4 rounded-2xl border-2 border-line bg-ivory/60 p-4"
          >
            <p className="text-sm font-bold text-navy">What went wrong?</p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              aria-label="Dispute reason"
              className="field mt-3 !min-h-[42px] !py-2 text-sm"
            >
              <option value="WORK_NOT_COMPLETED">Work was not completed</option>
              <option value="QUALITY_ISSUE">Quality of work is unsatisfactory</option>
              <option value="DAMAGE">Property or item was damaged</option>
              <option value="SAFETY_CONCERN">Safety concern</option>
              <option value="COST_DISAGREEMENT">Disagreement about cost</option>
              <option value="OTHER">Something else</option>
            </select>
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                disabled={busyId === b.id}
                className="btn btn-orange !min-h-[40px] !py-2 text-xs"
              >
                Report problem
              </button>
              <button
                type="button"
                onClick={() => setReportFor(null)}
                className="btn btn-outline !min-h-[40px] !py-2 text-xs"
              >
                Close
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="h-40 animate-pulse rounded-[32px] border-2 border-navy/10 bg-white" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="flex flex-col gap-4 rounded-2xl border-2 border-danger/30 bg-danger-soft p-6 font-medium text-danger sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                refresh().finally(() => setLoading(false));
              }}
              className="btn btn-outline !min-h-[40px] !py-2 text-xs"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-ivory pb-20 pt-8 sm:pb-24 sm:pt-10">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-5 rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="chip bg-teal-soft">Customer workspace</p>
            <h1 className="mt-4 type-page text-navy">
              Welcome back, {user?.firstName || "Customer"}.
            </h1>
            <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted">
              Track your requests, confirm completed work and keep your home
              running smoothly.
            </p>
          </div>
          <Link href="/artisans" className="btn btn-primary shrink-0">
            <Plus size={17} aria-hidden="true" />
            Find a service
          </Link>
        </div>

        <EscrowPanel bookings={bookings} role="customer" refresh={refresh} />

        {/* Summary strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Pending requests", value: pending.length, tone: "bg-orange/15 text-orange-dark", Icon: CircleDollarSign },
            { label: "Active jobs", value: active.length, tone: "bg-teal-soft text-teal-dark", Icon: MapPin },
            { label: "Completed jobs", value: completed.length, tone: "bg-success-soft text-success", Icon: CheckCircle2 },
          ].map(({ label, value, tone, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-[24px] border-2 border-navy bg-white px-5 py-4"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold leading-none text-navy">
                  {value}
                </p>
                <p className="mt-1 text-xs font-bold text-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {actionError && (
          <div className="mt-5 rounded-2xl border-2 border-danger/30 bg-danger-soft p-4 text-sm font-semibold text-danger">
            {actionError}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="mt-8">
            <EmptyState />
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="type-h3 text-navy">Active bookings</h2>
              {active.length === 0 ? (
                <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                  No active jobs right now.
                </p>
              ) : (
                <div className="mt-4 space-y-4">{active.map(renderBooking)}</div>
              )}
            </div>

            <div>
              <h2 className="type-h3 text-navy">Pending requests</h2>
              {pending.length === 0 ? (
                <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                  No pending requests. Start a new request whenever you need a
                  hand.
                </p>
              ) : (
                <div className="mt-4 space-y-4">{pending.map(renderBooking)}</div>
              )}
            </div>

            <div>
              <h2 className="type-h3 text-navy">Completed jobs</h2>
              {completed.length === 0 ? (
                <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                  Completed jobs will appear here.
                </p>
              ) : (
                <div className="mt-4 space-y-4">{completed.map(renderBooking)}</div>
              )}
            </div>

            {other.length > 0 && (
              <div>
                <h2 className="type-h3 text-navy">Recent activity</h2>
                <div className="mt-4 space-y-4">{other.map(renderBooking)}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
