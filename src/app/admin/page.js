"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { getMode } from "@/features/marketplace/marketplace-service";

function adminStatsClass(s) {
  const toneMap = {
    teal: "teal-soft text-teal-dark",
    orange: "text-[#B25E1F]",
    navy: "text-navy",
    danger: "text-danger",
  };
  return toneMap[s.tone] || "text-muted";
}

function adminGridClass(tone) {
  const bgMap = {
    teal: "teal-soft",
    orange: "[#FCEBDD]",
    navy: "[E3E9EE]",
    danger: "danger-soft",
  };
  return bgMap[tone] || "p-5 shadow-card";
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

  const stats = {
    totalArtisans: artisans.length,
    verifiedArtisans: artisans.filter((a) => a.artisanVerified).length,
    pendingVerificationArtisans: artisans.filter((a) => !a.artisanVerified).length,
    totalBookings: bookings.length,
    totalCustomers: customers.length,
    totalReviews: 0,
    totalDisputes: 0,
  };

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Loading marketplace overview…</p>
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
            Admin dashboard
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            Fixure administration
          </h1>
          <p className="mt-2 text-sm text-muted">
            Mode: {getMode()} — {getMode() === "mock" ? "Sample data only; no real bookings, emails or payments." : "Connected to backend."}
          </p>
          {!user?.artisanVerified && (
            <div className="mt-4 rounded-2xl border border-navy/30 bg-navy/[0.08] p-4">
              <p className="text-sm font-semibold text-navy">
                Admin account verified. Full marketplace access granted.
              </p>
            </div>
          )}
        </div>

        {/* Key stats row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[
            { label: "Artisans", value: stats.totalArtisans, subtitle: "verified: " + stats.verifiedArtisans, tone: "teal" },
            { label: "Bookings", value: stats.totalBookings, subtitle: "active jobs", tone: "orange" },
            { label: "Customers", value: stats.totalCustomers, subtitle: "registered", tone: "navy" },
            { label: "Disputes", value: stats.totalDisputes, subtitle: "open cases", tone: "danger" },
          ].map((s) => (
            <div
              key={s.label}
              className={adminGridClass(s.tone)} p-5 shadow-card
            >
              <p className="text-xs font-semibold uppercase tracking-[0.12em] {adminStatsClass(s)}">
                {s.label}
              </p>
              <p className="mt-2 font-display text-2xl font-semibold {adminStatsClass(s)}">
                {s.value}
              </p>
              <p className="text-xs text-muted mt-1">
                {s.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* Artisan list */}
        <div>
          <h2 className="font-display text-xl font-semibold text-navy mb-4">
            Artisan registry
          </h2>
          {artisans.length === 0 ? (
            <p className="text-muted">No artisans found.</p>
          ) : (
            <div className="space-y-3">
              {artisans.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-line bg-white p-4 shadow-card flex items-center gap-3"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl font-display text-lg font-semibold ${a.artisanVerified ? "text-success" : "text-orange"} ${a.tone === "teal" ? "bg-teal-soft text-teal-dark" : a.tone === "orange" ? "bg-[#FCEBDD] text-[#B25E1F]" : a.tone === "navy" ? "bg-[#E3E9EE] text-navy" : ""}`}
                  >
                    {a.firstName?.charAt(0) + (a.lastName ? a.lastName.charAt(0) : "")}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">{a.firstName || "—"} {a.lastName || ""}</p>
                    <p className="text-sm text-muted">
                      {a.primaryServiceCategory || "—"} · {" "}
                      {a.artisanVerified ? "Verified" : "Pending verification"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking summary */}
        <div>
          <h2 className="font-display text-xl font-semibold text-navy mb-4">
            Booking summary
          </h2>
          {bookings.length === 0 ? (
            <p className="text-muted">No bookings found.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-line bg-white p-4 shadow-card flex items-center gap-3 text-xs text-muted"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${b.status === "COMPLETED" ? "bg-success" : b.status === "PENDING" ? "bg-orange" : "bg-teal-soft text-teal-dark"} ${b.status === "COMPLETED" ? "text-success" : b.status === "PENDING" ? "text-orange" : "text-teal"}`}
                    aria-hidden="true"
                  >
                    {b.status.charAt(0)}
                  </span>
                  <span className="flex-1">
                    {b.serviceCategory || "—"} · {b.serviceLocation || "—"}
                  </span>
                  <span>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}