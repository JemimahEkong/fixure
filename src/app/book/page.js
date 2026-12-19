"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import { SERVICE_CATEGORIES } from "@/features/marketplace/constants/categories";
import ArtisanCard from "@/components/ArtisanCard";

export default function BookPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const all = await marketplace.getArtisans();
        setArtisans(all.filter((a) => a.artisanVerified));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load artisans");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const visible = useMemo(
    () => (category ? artisans.filter((a) => a.primaryServiceCategory === category) : artisans),
    [artisans, category],
  );

  return (
    <section className="bg-ivory pb-20 pt-10 sm:pb-24 sm:pt-12">
      <div className="container-x">
        <div className="max-w-2xl">
          <h1 className="type-page text-navy">Book a service.</h1>
          <p className="mt-2 type-lead">
            Every artisan here has passed Fixure verification. Pick a
            professional, then tell them what needs doing.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`chip transition-colors ${!category ? "chip-active" : ""}`}
          >
            All trades
          </button>
          {SERVICE_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(category === c.slug ? "" : c.slug)}
              className={`chip transition-colors ${category === c.slug ? "chip-active" : ""}`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-[26px] border-2 border-navy/10 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[26px] border-2 border-danger/30 bg-danger-soft p-6 text-danger">
              <p className="font-bold">Something went wrong</p>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-[28px] border-2 border-dashed border-navy/25 bg-white/60 px-6 py-14 text-center">
              <h2 className="type-h3 text-navy">No verified artisans available</h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">
                There are no verified artisans in this trade right now. Try
                another trade or browse all artisans.
              </p>
              <Link href="/artisans" className="btn btn-primary mt-5">
                Browse all artisans
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((artisan) => (
                <ArtisanCard key={artisan.id} artisan={artisan} />
              ))}
            </div>
          )}
        </div>

        <p className="mt-8 flex items-start gap-2 text-xs leading-5 text-muted">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
          Only verified artisans appear here. Unverified profiles cannot receive
          bookings on Fixure.
        </p>
        <p className="mode-pill mt-3">
          Mode: {getMode()} —{" "}
          {getMode() === "mock"
            ? "Sample data only; no real bookings, emails or payments."
            : "Connected to backend."}
        </p>
      </div>
    </section>
  );
}
