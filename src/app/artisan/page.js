"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { getBookingStatusMeta } from "@/features/marketplace/constants/marketplace";
import { getMode } from "@/features/marketplace/marketplace-service";

export default function ArtisanDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        if (!user) return;
        const all = await marketplace.getBookings({ artisanId: user.id });
        setBookings(all);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load bookings");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => ["REQUESTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"].includes(b.status)).length,
    active: bookings.filter((b) => ["CONFIRMED", "ARTISAN_ON_THE_WAY", "IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION"].includes(b.status)).length,
    completed: bookings.filter((b) => b.status === "COMPLETED").length,
  };

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Loading your jobs…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="rounded-lg bg-red-100 p-4 text-red-800">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-ivory">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
            Artisan dashboard
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            Welcome back, {user?.firstName || "Artisan"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Mode: {getMode()} — {getMode() === "mock" ? "Sample data only; no real bookings, emails or payments." : "Connected to backend."}
          </p>
          {!user?.artisanVerified && (
            <div className="mt-4 rounded-2xl border border-orange/30 bg-orange/[0.08] p-4">
              <p className="text-sm font-semibold text-orange">
                Your artisan profile is not yet verified. You cannot receive bookings.
              </p>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[
            { label: "Total jobs", value: stats.total },
            { label: "Pending", value: stats.pending },
            { label: "Active jobs", value: stats.active },
            { label: "Completed", value: stats.completed },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {s.label}
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-navy">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Bookings list */}
        <div>
          <h2 className="font-display text-xl font-semibold text-navy mb-4">
            Your bookings
          </h2>
          {bookings.length === 0 ? (
            <p className="text-muted">No bookings yet. Complete verification to receive job requests.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => {
                const meta = getBookingStatusMeta(b.status);
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-line bg-white p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-navy">
                        {b.serviceCategory || "Service"} · {b.serviceLocation || "—"}
                      </p>
                      <p className="text-sm text-muted">
                        Quote: ${b.quote?.amount || "—"} · Status:{" "}
                        <span className={`font-medium ${meta.tone === "success" ? "text-success" : meta.tone === "danger" ? "text-danger" : "text-teal"}`}>
                          {meta.label}
                        </span>
                      </p>
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}