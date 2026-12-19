"use client";

import { Suspense, useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  SERVICE_CATEGORIES,
  normalizeCategorySlug,
  SAMPLE_LOCATIONS,
} from "@/features/marketplace/constants/categories";
import { ARTISAN_SORT_OPTIONS } from "@/features/marketplace/constants/marketplace";
import ArtisanCard from "@/components/ArtisanCard";

function ArtisansContent() {
  const searchParams = useSearchParams();
  const initialCategory = normalizeCategorySlug(searchParams.get("category") || "");
  const initialLocation = searchParams.get("location") || "";

  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState(initialLocation);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);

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

  const filteredArtisans = useMemo(() => {
    let result = [...artisans];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((a) =>
        `${a.firstName || ""} ${a.lastName || ""} ${a.businessName || ""} ${a.primaryServiceCategory || ""}`
          .toLowerCase()
          .includes(q),
      );
    }

    if (location.trim()) {
      const loc = location.toLowerCase();
      result = result.filter((a) => (a.serviceLocation || "").toLowerCase().includes(loc));
    }

    if (categoryFilter) {
      result = result.filter((a) => a.primaryServiceCategory === categoryFilter);
    }

    result.sort((a, b) => {
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sortBy === "completedJobs") return (b.completedJobs || 0) - (a.completedJobs || 0);
      if (sortBy === "reviews") return (b.reviews?.length || 0) - (a.reviews?.length || 0);
      return 0;
    });

    return result;
  }, [artisans, searchQuery, location, categoryFilter, sortBy]);

  const hasFilters = Boolean(searchQuery || location || categoryFilter);

  function clearFilters() {
    setSearchQuery("");
    setLocation("");
    setCategoryFilter("");
  }

  return (
    <section className="bg-ivory pb-20 pt-10 sm:pb-24 sm:pt-12">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="type-page text-navy">Find your next artisan.</h1>
            <p className="mt-2 type-lead">
              Verified, reviewed professionals across Lagos — pick a trade,
              choose your area and compare clear starting rates.
            </p>
          </div>
          <p className="shrink-0 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-bold text-navy">
            {loading ? "Loading…" : `${filteredArtisans.length} artisan${filteredArtisans.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {/* Filter bar */}
        <div className="mt-7 rounded-[26px] border-2 border-navy bg-white p-4 shadow-brutal-sm sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-2.5 focus-within:border-teal">
              <Search size={18} className="shrink-0 text-teal-dark" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by name or business…"
                aria-label="Search artisans by name or business"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort artisans"
              className="field !py-2.5 font-medium"
            >
              {ARTISAN_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category chips */}
          <div className="mt-4 flex items-start gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="chip shrink-0 lg:hidden"
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              Trades
            </button>
            <div
              className={`${showFilters ? "flex" : "hidden"} flex-wrap gap-2 lg:flex`}
            >
              <button
                type="button"
                onClick={() => setCategoryFilter("")}
                className={`chip transition-colors ${!categoryFilter ? "chip-active" : ""}`}
              >
                All trades
              </button>
              {SERVICE_CATEGORIES.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategoryFilter(categoryFilter === c.slug ? "" : c.slug)}
                  className={`chip transition-colors ${categoryFilter === c.slug ? "chip-active" : ""}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {hasFilters && (
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-xs font-medium text-muted">Active filters applied</p>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-dark hover:text-navy"
              >
                <X size={14} aria-hidden="true" />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Results */}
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
          ) : filteredArtisans.length === 0 ? (
            <div className="rounded-[28px] border-2 border-dashed border-navy/25 bg-white/60 px-6 py-14 text-center">
              <h2 className="type-h3 text-navy">No artisans found in this location.</h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">
                Try another location or service category, or clear your filters
                to see everyone available.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={clearFilters} className="btn btn-primary">
                  Clear filters
                </button>
                <Link href="/artisans" className="btn btn-outline">
                  Reset search
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArtisans.map((artisan) => (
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

function ArtisansFallback() {
  return (
    <section className="bg-ivory pb-20 pt-10 sm:pt-12">
      <div className="container-x">
        <div className="h-10 w-72 animate-pulse rounded-full bg-navy/[0.06]" />
        <div className="mt-6 h-24 animate-pulse rounded-[26px] bg-navy/[0.04]" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-[26px] bg-white" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ArtisansPage() {
  return (
    <Suspense fallback={<ArtisansFallback />}>
      <ArtisansContent />
    </Suspense>
  );
}
