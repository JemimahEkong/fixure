"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { marketplace } from "@/features/marketplace/marketplace-service";
import ArtisanCard from "@/components/ArtisanCard";
import { getMode } from "@/features/marketplace/marketplace-service";

export default function BookPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const all = await marketplace.getArtisans();
        const bookable = all.filter((a) => a.artisanVerified);
        setArtisans(bookable);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load artisans");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Loading bookable artisans…</p>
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
            Book a service
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            Choose an artisan
          </h1>
          <p className="mt-2 text-sm text-muted">
            Mode: {getMode()} — {getMode() === "mock" ? "Sample data only; no real bookings." : "Connected to backend."}
          </p>
        </div>

        {artisans.length === 0 ? (
          <p className="text-muted">No verified artisans available right now.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {artisans.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}