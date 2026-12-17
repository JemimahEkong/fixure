"use client";

import { useEffect, useState, useMemo } from "react";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { SERVICE_CATEGORIES } from "@/features/marketplace/constants/categories";
import { ARTISAN_SORT_OPTIONS } from "@/features/marketplace/constants/marketplace";
import ArtisanCard from "@/components/ArtisanCard";
import LocationSelector from "@/components/LocationSelector";
import { getMode } from "@/features/marketplace/marketplace-service";

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("rating");

  // Initial load
  useEffect(() => {
    async function load() {
      try {
        const all = await marketplace.getArtisans();
        setArtisans(all);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load artisans");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Memoized filtered/sorted computation – avoids setState in effect
  const filteredArtisans = useMemo(() => {
    let result = [...artisans];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.firstName?.toLowerCase().includes(q) ||
          a.lastName?.toLowerCase().includes(q) ||
          a.businessName?.toLowerCase().includes(q)
      );
    }

    if (location.trim()) {
      const loc = location.toLowerCase();
      result = result.filter((a) =>
        a.serviceLocation?.toLowerCase().includes(loc)
      );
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

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-muted">Loading artisans…</p>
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
            Find artisans
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            Browse verified artisans
          </h1>
          <p className="mt-2 text-sm text-muted">
            Mode: {getMode()} — {getMode() === "mock" ? "Sample data only; no real bookings." : "Connected to backend."}
          </p>
        </div>

        {/* Filters */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <input
            type="text"
            placeholder="Search by name…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-teal"
          />
          <LocationSelector value={location} onChange={setLocation} />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-teal"
          >
            <option value="">All categories</option>
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-teal"
          >
            {ARTISAN_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {filteredArtisans.length === 0 ? (
          <p className="text-muted">No artisans match your filters. Try adjusting your search.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArtisans.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}