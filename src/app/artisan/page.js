"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  getBookingStatusMeta,
  ARTISAN_QUOTE_NEEDED_STATUSES,
} from "@/features/marketplace/constants/marketplace";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import { formatNaira } from "@/lib/currency";

const INCOMING = ["REQUESTED", "ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
const ACTIVE = [
  "CONFIRMED",
  "ARTISAN_ON_THE_WAY",
  "IN_PROGRESS",
  "AWAITING_CUSTOMER_CONFIRMATION",
  "DISPUTED",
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

export default function ArtisanDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    const [bookingList, customerList] = await Promise.all([
      marketplace.getBookings({ artisanId: user.id }),
      marketplace.getCustomers(),
    ]);
    setBookings(bookingList);
    setCustomers(customerList);
    setError(null);
  }, [user]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!user) return;
      try {
        const [bookingList, customerList] = await Promise.all([
          marketplace.getBookings({ artisanId: user.id }),
          marketplace.getCustomers(),
        ]);
        if (!active) return;
        setBookings(bookingList);
        setCustomers(customerList);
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

  const customerMap = useMemo(() => {
    const map = new Map();
    customers.forEach((c) => map.set(c.id, c));
    return map;
  }, [customers]);

  const incoming = bookings.filter((b) => INCOMING.includes(b.status));
  const active = bookings.filter((b) => ACTIVE.includes(b.status));
  const completed = bookings.filter((b) => b.status === "COMPLETED");

  async function updateStatus(bookingId, status) {
    if (busyId) return;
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

  function getActions(b) {
    switch (b.status) {
      case "REQUESTED":
        return [
          { label: "Accept request", status: "ACCEPTED", primary: true },
          { label: "Decline", status: "REJECTED", primary: false },
        ];
      case "CONFIRMED":
        return [{ label: "Start heading over", status: "ARTISAN_ON_THE_WAY", primary: true }];
      case "ARTISAN_ON_THE_WAY":
        return [{ label: "Start job", status: "IN_PROGRESS", primary: true }];
      case "IN_PROGRESS":
        return [{ label: "Mark work complete", status: "AWAITING_CUSTOMER_CONFIRMATION", primary: true }];
      default:
        return [];
    }
  }

  function customerName(booking) {
    const c = customerMap.get(booking.customerId);
    if (!c) return "Customer";
    return `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email || "Customer";
  }

  function renderBooking(b) {
    const meta = getBookingStatusMeta(b.status);
    const actions = getActions(b);
    const quoteAmount = b.quote?.amount;

    return (
      <div
        key={b.id}
        className="rounded-[24px] border-2 border-navy bg-white p-4 shadow-brutal-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold text-navy">{customerName(b)}</p>
              <StatusChip status={b.status} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-muted">
              <span>{getCategoryName(b.serviceCategory)}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} aria-hidden="true" />
                {b.serviceLocation || "Lagos"}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={13} aria-hidden="true" />
                {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-muted">{meta.description}</p>
            {b.jobDescription && (
              <p className="mt-2 rounded-xl bg-ivory px-3 py-2 text-sm leading-6 text-ink/80">
                {b.jobDescription}
              </p>
            )}
          </div>

          <div className="shrink-0 text-left sm:text-right">
            {quoteAmount != null ? (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Quote
                </p>
                <p className="font-display text-xl font-extrabold text-navy">
                  {formatNaira(quoteAmount)}
                </p>
              </>
            ) : (
              <p className="text-xs font-semibold text-muted">Quote pending</p>
            )}
          </div>
        </div>

        {actions.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-navy/10 pt-4">
            {actions.map((action) => (
              <button
                key={action.status}
                type="button"
                disabled={busyId === b.id}
                onClick={() => updateStatus(b.id, action.status)}
                className={`btn !min-h-[40px] !py-2 text-xs ${
                  action.primary ? "btn-primary" : "btn-outline"
                }`}
              >
                {action.label}
              </button>
            ))}
            {busyId === b.id && (
              <span className="self-center text-xs font-medium text-muted">Updating…</span>
            )}
          </div>
        )}

        {b.review && (
          <div className="mt-4 rounded-2xl bg-teal-soft px-4 py-3 text-sm">
            <p className="flex items-center gap-1.5 font-bold text-navy">
              <Star size={14} className="fill-orange text-orange" aria-hidden="true" />
              {b.review.rating}.0 — customer review
            </p>
            <p className="mt-1 text-ink/75">{b.review.comment}</p>
          </div>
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
          <div className="rounded-2xl border-2 border-danger/30 bg-danger-soft p-6 font-medium text-danger">
            {error}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-ivory pb-20 pt-8 sm:pb-24 sm:pt-10">
      <div className="container-x">
        {/* Header */}
        <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="chip bg-[#FCEBDD]">Artisan workspace</p>
                {user?.artisanVerified ? (
                  <span className="chip bg-teal-soft">
                    <ShieldCheck size={14} aria-hidden="true" />
                    Verified artisan
                  </span>
                ) : (
                  <span className="chip bg-orange/20">
                    <ShieldAlert size={14} aria-hidden="true" />
                    Verification pending
                  </span>
                )}
              </div>
              <h1 className="mt-4 type-page text-navy">
                Welcome back, {user?.firstName || "Artisan"}.
              </h1>
              <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted">
                Manage incoming requests, keep active jobs moving and track the
                work you&apos;ve completed.
              </p>
            </div>
            <Link href="/artisans" className="btn btn-outline shrink-0">
              View marketplace
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {!user?.artisanVerified && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-orange/40 bg-orange/10 p-4">
              <ShieldAlert size={20} className="mt-0.5 shrink-0 text-orange-dark" aria-hidden="true" />
              <p className="text-sm font-semibold leading-6 text-ink">
                Your artisan profile is not yet verified. You cannot receive
                bookings until Fixure completes your verification review.
              </p>
            </div>
          )}
        </div>

        {/* Summary strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Incoming requests", value: incoming.length, tone: "bg-orange/15 text-orange-dark", Icon: ClipboardList },
            { label: "Active jobs", value: active.length, tone: "bg-teal-soft text-teal-dark", Icon: Wrench },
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

        <div className="mt-8 space-y-10">
          <div>
            <h2 className="type-h3 text-navy">Incoming service requests</h2>
            {incoming.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                No new requests right now. Requests from customers will land
                here.
              </p>
            ) : (
              <div className="mt-4 space-y-4">{incoming.map(renderBooking)}</div>
            )}
          </div>

          <div>
            <h2 className="type-h3 text-navy">Active jobs</h2>
            {active.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                No active jobs at the moment.
              </p>
            ) : (
              <div className="mt-4 space-y-4">{active.map(renderBooking)}</div>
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
        </div>

        <p className="mode-pill mt-8">
          Mode: {getMode()} —{" "}
          {getMode() === "mock"
            ? "Sample data only; no real bookings, emails or payments."
            : "Connected to backend."}
        </p>
      </div>
    </section>
  );
}
