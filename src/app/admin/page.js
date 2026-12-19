"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import { getBookingStatusMeta } from "@/features/marketplace/constants/marketplace";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import ArtisanAvatar from "@/components/ArtisanAvatar";
import { getArtisanDisplayName } from "@/lib/avatar";
import { formatNaira } from "@/lib/currency";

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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
        TONE_CLASSES[meta.tone] || TONE_CLASSES.muted
      }`}
    >
      {meta.label}
    </span>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [artisans, setArtisans] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        if (!user) return;
        const [a, b, c] = await Promise.all([
          marketplace.getArtisans(),
          marketplace.getBookings(),
          marketplace.getCustomers(),
        ]);
        setArtisans(a);
        setBookings(b);
        setCustomers(c);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load admin data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const disputes = useMemo(
    () => bookings.filter((b) => b.status === "DISPUTED" || b.dispute),
    [bookings],
  );

  const stats = {
    totalArtisans: artisans.length,
    verifiedArtisans: artisans.filter((a) => a.artisanVerified).length,
    pendingVerificationArtisans: artisans.filter((a) => !a.artisanVerified).length,
    totalBookings: bookings.length,
    totalCustomers: customers.length,
    totalDisputes: disputes.length,
  };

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
        <div className="rounded-[32px] border-2 border-navy bg-navy p-6 text-ivory shadow-brutal sm:p-8">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-white/20 px-3 py-1 text-xs font-extrabold text-ivory/80">
            <ShieldCheck size={14} aria-hidden="true" />
            Admin console
          </p>
          <h1 className="mt-4 type-page text-ivory">Fixure administration</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-7 text-ivory/65">
            A restrained overview of artisans, verification status, bookings
            and disputes across the marketplace.
          </p>
        </div>

        {/* Overview */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Artisans", value: stats.totalArtisans, sub: `${stats.verifiedArtisans} verified · ${stats.pendingVerificationArtisans} pending`, Icon: Users },
            { label: "Bookings", value: stats.totalBookings, sub: "all statuses", Icon: ClipboardList },
            { label: "Customers", value: stats.totalCustomers, sub: "registered accounts", Icon: BadgeCheck },
            { label: "Disputes", value: stats.totalDisputes, sub: "need review", Icon: CircleAlert },
          ].map(({ label, value, sub, Icon }) => (
            <div
              key={label}
              className="rounded-[24px] border-2 border-navy bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
                  {label}
                </p>
                <Icon size={18} className="text-teal-dark" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold leading-none text-navy">
                {value}
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted">{sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Artisan registry */}
          <div className="rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="type-h3 text-navy">Artisan registry</h2>
              <span className="chip text-xs">{artisans.length}</span>
            </div>
            {artisans.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No artisans found.</p>
            ) : (
              <ul className="mt-4 divide-y divide-navy/10">
                {artisans.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <ArtisanAvatar artisan={a} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-navy">
                        {getArtisanDisplayName(a)}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {getCategoryName(a.primaryServiceCategory)} ·{" "}
                        {a.serviceLocation || "Lagos"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        a.artisanVerified
                          ? "bg-success-soft text-success"
                          : "bg-orange/20 text-orange-dark"
                      }`}
                    >
                      {a.artisanVerified ? "Verified" : "Pending"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Verification info */}
          <div className="space-y-6">
            <div className="rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
              <h2 className="type-h3 text-navy">Verification</h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-teal-soft px-4 py-3">
                  <span className="text-sm font-bold text-navy">Verified artisans</span>
                  <span className="font-display text-xl font-extrabold text-teal-dark">
                    {stats.verifiedArtisans}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-orange/15 px-4 py-3">
                  <span className="text-sm font-bold text-navy">Pending review</span>
                  <span className="font-display text-xl font-extrabold text-orange-dark">
                    {stats.pendingVerificationArtisans}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted">
                Unverified artisans cannot receive bookings. Verification
                decisions are handled by the Fixure team through the backend.
              </p>
            </div>

            {/* Disputes */}
            <div className="rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
              <h2 className="type-h3 text-navy">Disputes</h2>
              {disputes.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No open disputes.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {disputes.map((b) => (
                    <li
                      key={b.id}
                      className="rounded-2xl border-2 border-danger/25 bg-danger-soft/60 px-4 py-3"
                    >
                      <p className="text-sm font-bold text-navy">
                        {getCategoryName(b.serviceCategory)} · {b.serviceLocation || "Lagos"}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-danger">
                        {(b.dispute?.reason || "Reported issue").replaceAll("_", " ").toLowerCase()}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        Booking {b.id} · {formatNaira(b.quote?.amount)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Booking management */}
        <div className="mt-8 rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="type-h3 text-navy">Booking management</h2>
            <span className="chip text-xs">{bookings.length}</span>
          </div>
          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No bookings found.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-navy/10 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    <th className="py-2 pr-3">Booking</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Location</th>
                    <th className="py-2 pr-3">Quote</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b border-navy/10 last:border-b-0">
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-navy">
                        {b.id}
                      </td>
                      <td className="py-3 pr-3 font-medium text-ink">
                        {getCategoryName(b.serviceCategory)}
                      </td>
                      <td className="py-3 pr-3 text-muted">{b.serviceLocation || "—"}</td>
                      <td className="py-3 pr-3 font-semibold text-navy">
                        {b.quote?.amount != null ? formatNaira(b.quote.amount) : "—"}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusChip status={b.status} />
                      </td>
                      <td className="py-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={12} aria-hidden="true" />
                          {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
