"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { getBookingStatusMeta } from "@/features/marketplace/constants/marketplace";
import { getMode } from "@/features/marketplace/marketplace-service";

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const a = await marketplace.getArtisan(id);
        setArtisan(a);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load artisan");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Loading artisan profile…</p>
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

  if (!artisan) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Artisan not found.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-ivory">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Profile card */}
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className={`flex h-16 w-16 items-center justify-center rounded-2xl font-display text-2xl font-semibold ${
                  artisan.tone === "teal"
                    ? "bg-teal-soft text-teal-dark"
                    : artisan.tone === "orange"
                      ? "bg-[#FCEBDD] text-[#B25E1F]"
                      : artisan.tone === "navy"
                        ? "bg-[#E3E9EE] text-navy"
                        : "bg-teal-soft text-teal-dark"
                }`}
              >
                {artisan.firstName?.charAt(0) + (artisan.lastName ? artisan.lastName.charAt(0) : "")}
              </span>
              <div>
                <h1 className="font-display text-2xl font-semibold text-navy">
                  {artisan.firstName} {artisan.lastName}
                </h1>
                <p className="text-sm text-muted">
                  {artisan.businessName || "—"}
                </p>
                <p className="text-xs text-muted mt-1">
                  {artisan.primaryServiceCategory || "—"} · {artisan.serviceLocation || "—"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {artisan.artisanVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                  Verified artisan
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange/[0.08] px-2.5 py-1 text-xs font-semibold text-orange">
                  Verification pending
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  Rating
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-navy">
                  {artisan.rating?.toFixed(1) || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  Completed jobs
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-navy">
                  {artisan.completedJobs || 0}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  Starting price
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-navy">
                  {artisan.startingPrice || "—"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href={`/book/${artisan.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-teal-dark"
              >
                Request a quote
              </Link>
            </div>
          </div>

          {/* Specialties / common jobs */}
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold text-navy mb-4">
              Common jobs
            </h2>
            <ul className="space-y-2">
              {(artisan.specialties || []).map((job) => (
                <li key={job} className="flex items-center gap-2 text-sm text-muted">
                  <span className="text-teal">•</span> {job}
                </li>
              ))}
            </ul>
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold text-navy mb-4">
              Customer reviews
            </h2>
            {artisan.reviews?.length > 0 ? (
              <div className="space-y-4">
                {artisan.reviews.map((r) => (
                  <div key={r.id} className="border-b border-line pb-4 last:border-b-0 last:pb-0">
                    <p className="text-sm font-semibold text-navy">
                      {r.rating}★
                    </p>
                    <p className="text-sm text-muted mt-1">{r.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">
                No reviews yet. Be the first to book and review this artisan.
              </p>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs text-muted">
          Mode: {getMode()} — {getMode() === "mock" ? "Sample data only; no real bookings." : "Connected to backend."}
        </p>
      </div>
    </section>
  );
}