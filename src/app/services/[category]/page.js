"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { getCategory, getCategoryName } from "@/features/marketplace/constants/categories";
import ArtisanCard from "@/components/ArtisanCard";

export default function ServiceCategoryPage() {
  const { category } = useParams();
  const [artisans, setArtisans] = useState([]);
  const [categoryInfo, setCategoryInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const cat = getCategory(category);
        setCategoryInfo(cat);
        const all = await marketplace.getArtisans();
        const filtered = cat ? all.filter((a) => a.primaryServiceCategory === cat.slug) : all;
        setArtisans(filtered);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load artisans");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [category]);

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

  const categoryName = categoryInfo?.name || getCategoryName(category);

  return (
    <section className="py-20 bg-ivory">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
            {categoryName} artisans
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-navy">
            {categoryName} specialists
          </h1>
          <p className="mt-2 text-sm text-muted">
            {categoryInfo?.description || "Find verified artisans in this category."}
          </p>
        </div>

        {artisans.length === 0 ? (
          <p className="text-muted">No artisans found in this category yet.</p>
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