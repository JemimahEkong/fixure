"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  getCategory,
  normalizeCategorySlug,
  SAMPLE_LOCATIONS,
} from "@/features/marketplace/constants/categories";
import { getCategoryBySlug } from "@/data/service-categories";
import ArtisanCard from "@/components/ArtisanCard";
import CategoryArt from "@/components/illustrations/CategoryArt";

const TONE_BG = {
  teal: "bg-teal-soft",
  amber: "bg-amber-soft",
  sky: "bg-sky-soft",
  orange: "bg-[#FCEBDD]",
  navy: "bg-[#E3E9EE]",
};

export default function ServiceCategoryPage() {
  const params = useParams();
  const rawCategory = Array.isArray(params?.category)
    ? params.category[0]
    : params?.category;
  const slug = normalizeCategorySlug(rawCategory);
  const canonical = getCategory(slug);
  const category = getCategoryBySlug(slug);

  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const all = await marketplace.getArtisans();
        if (!active) return;
        setArtisans(all);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load artisans");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Invalid category — proper not-found experience, never "undefined"
  if (!category || !canonical) {
    return (
      <section className="section-pad bg-ivory">
        <div className="container-x">
          <div className="mx-auto max-w-xl rounded-[28px] border-2 border-navy bg-white p-8 text-center shadow-brutal sm:p-10">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange/15 text-orange-dark">
              <Search size={26} aria-hidden="true" />
            </span>
            <h1 className="mt-5 type-h3 text-navy">Service category not found</h1>
            <p className="mt-2 text-[15px] leading-7 text-muted">
              We couldn&apos;t find that service. Pick one of our seven trades
              or browse all verified artisans.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/artisans" className="btn btn-primary">
                Browse all artisans
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/#services" className="btn btn-outline">
                <ArrowLeft size={16} aria-hidden="true" />
                All services
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const filtered = artisans.filter((a) => {
    if (a.primaryServiceCategory !== slug) return false;
    if (location) {
      if (!(a.serviceLocation || "").toLowerCase().includes(location.toLowerCase())) {
        return false;
      }
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      const haystack = `${a.firstName || ""} ${a.lastName || ""} ${a.businessName || ""} ${a.serviceLocation || ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return (
    <section className="bg-ivory pb-20 pt-8 sm:pb-24 sm:pt-10">
      <div className="container-x">
        <Link
          href="/artisans"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-teal-dark"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All artisans
        </Link>

        {/* Header block */}
        <div className="mt-5 grid items-center gap-6 overflow-hidden rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:p-10">
          <div>
            <span className="chip bg-teal-soft">
              {category.name} · Lagos
            </span>
            <h1 className="mt-4 type-page text-navy">
              {category.name} specialists
            </h1>
            <p className="mt-3 max-w-xl text-[16px] leading-7 text-ink/70">
              {canonical.description}
            </p>
            <p className="mt-4 text-sm font-semibold text-muted">
              {loading
                ? "Loading artisans…"
                : `${filtered.length} artisan${filtered.length === 1 ? "" : "s"} found`}
            </p>
          </div>
          <div
            className={`flex items-center justify-center rounded-[28px] border-2 border-navy p-4 ${
              TONE_BG[category.tone] || "bg-teal-soft"
            }`}
          >
            <CategoryArt slug={slug} className="h-auto w-full max-w-[280px]" />
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-[24px] border-2 border-navy bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_auto]">
          <div className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-2.5 focus-within:border-teal">
            <Search size={17} className="shrink-0 text-teal-dark" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${category.name.toLowerCase()} artisans…`}
              aria-label="Search artisans"
              className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-muted/70"
            />
          </div>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
            className="field !py-2.5 font-medium"
          >
            <option value="">All Lagos locations</option>
            {SAMPLE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          {(query || location) && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setLocation("");
              }}
              className="btn btn-outline !min-h-[44px] !py-2.5"
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border-2 border-danger/30 bg-danger-soft p-5 text-sm font-medium text-danger">
            {error}
          </div>
        )}

        {/* Results */}
        <div className="mt-8">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-[26px] border-2 border-navy/10 bg-white"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[28px] border-2 border-dashed border-navy/25 bg-white/60 px-6 py-12 text-center">
              <h2 className="type-h3 text-navy">No artisans found</h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">
                No {category.name.toLowerCase()} artisans match those filters.
                Try another location or clear the filters.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {(query || location) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setLocation("");
                    }}
                    className="btn btn-primary"
                  >
                    Clear filters
                  </button>
                )}
                <Link href="/artisans" className="btn btn-outline">
                  Browse all artisans
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((artisan) => (
                <ArtisanCard key={artisan.id} artisan={artisan} />
              ))}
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
