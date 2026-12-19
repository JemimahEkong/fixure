"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  getCategory,
  getCategoryName,
} from "@/features/marketplace/constants/categories";
import ArtisanAvatar from "@/components/ArtisanAvatar";
import VerificationBadge from "@/components/VerificationBadge";
import { getArtisanDisplayName } from "@/lib/avatar";
import { formatStartingPrice } from "@/lib/currency";

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const a = await marketplace.getArtisan(id);
        if (active) setArtisan(a);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load artisan");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="h-72 animate-pulse rounded-[32px] border-2 border-navy/10 bg-white" />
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

  if (!artisan) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="mx-auto max-w-lg rounded-[28px] border-2 border-navy bg-white p-8 text-center shadow-brutal">
            <h1 className="type-h3 text-navy">Artisan not found</h1>
            <p className="mt-2 text-[15px] leading-7 text-muted">
              This profile may have moved or doesn&apos;t exist.
            </p>
            <Link href="/artisans" className="btn btn-primary mt-6">
              Browse all artisans
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const name = getArtisanDisplayName(artisan);
  const categoryName = getCategoryName(artisan.primaryServiceCategory);
  const verified = artisan.artisanVerified;
  const rating = Number(artisan.rating || 0);
  const reviews = artisan.reviews || [];
  const canonicalCategory = getCategory(artisan.primaryServiceCategory);
  const specialties =
    artisan.specialties?.length > 0
      ? artisan.specialties
      : canonicalCategory?.commonJobs || [];

  return (
    <section className="bg-ivory pb-28 pt-8 sm:pb-20 sm:pt-10">
      <div className="container-x">
        <Link
          href="/artisans"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-teal-dark"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All artisans
        </Link>

        {/* Profile header */}
        <div className="mt-5 overflow-hidden rounded-[32px] border-2 border-navy bg-white shadow-brutal">
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <ArtisanAvatar artisan={artisan} size="xl" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="type-page text-navy">{name}</h1>
                {verified ? <VerificationBadge /> : null}
              </div>
              <p className="mt-1 text-[15px] font-bold text-teal-dark">
                {categoryName} · {artisan.businessName || "Independent artisan"}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-teal-dark" aria-hidden="true" />
                  {artisan.serviceLocation || "Lagos"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star size={15} className="fill-orange text-orange" aria-hidden="true" />
                  <span className="font-bold text-navy">{rating ? rating.toFixed(1) : "New"}</span>
                  · {artisan.completedJobs || 0} completed jobs
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t-2 border-navy/10 bg-ivory/60 px-6 py-4 sm:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-navy ring-1 ring-navy/10">
              <ShieldCheck size={14} className="text-teal-dark" aria-hidden="true" />
              {verified ? "Identity & skills verified" : "Verification pending"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-navy ring-1 ring-navy/10">
              <CalendarCheck size={14} className="text-teal-dark" aria-hidden="true" />
              Available for requests in {artisan.serviceLocation || "Lagos"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-navy ring-1 ring-navy/10">
              <CheckCircle2 size={14} className="text-teal-dark" aria-hidden="true" />
              Clear quotes before work
            </span>
          </div>
        </div>

        {/* Main + booking summary */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,65%)_minmax(0,35%)]">
          <div className="space-y-6">
            {/* About */}
            <div className="rounded-[28px] border-2 border-navy bg-white p-6 sm:p-7">
              <h2 className="type-h3 text-navy">About {name.split(" ")[0]}</h2>
              <p className="mt-3 text-[15px] leading-7 text-ink/75">
                {artisan.businessName || name} is a {categoryName.toLowerCase()} professional
                serving {artisan.serviceLocation || "Lagos"}. {verified
                  ? "Their identity and trade skills have been verified by Fixure."
                  : "Their Fixure verification is currently pending review."}{" "}
                They have completed {artisan.completedJobs || 0} jobs on Fixure.
              </p>
              {!verified && (
                <div className="mt-4 rounded-2xl border-2 border-orange/40 bg-orange/10 p-4 text-sm font-semibold text-orange-dark">
                  This artisan profile is still pending verification and is not
                  eligible to receive bookings yet.
                </div>
              )}
            </div>

            {/* Services */}
            <div className="rounded-[28px] border-2 border-navy bg-white p-6 sm:p-7">
              <h2 className="type-h3 text-navy">Available services</h2>
              {specialties.length > 0 ? (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {specialties.map((job) => (
                    <li
                      key={job}
                      className="flex items-center gap-3 rounded-2xl border-2 border-line bg-ivory/50 px-4 py-3 text-sm font-semibold text-navy"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal-dark">
                        <CheckCircle2 size={15} aria-hidden="true" />
                      </span>
                      {job}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-muted">
                  Service details for this artisan are managed by their Fixure
                  profile and will appear here once listed.
                </p>
              )}
            </div>

            {/* Reviews */}
            <div className="rounded-[28px] border-2 border-navy bg-white p-6 sm:p-7">
              <h2 className="type-h3 text-navy">Customer reviews</h2>
              {reviews.length > 0 ? (
                <div className="mt-4 space-y-4">
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border-2 border-line bg-ivory/50 p-4"
                    >
                      <p className="flex items-center gap-1.5 text-sm font-bold text-navy">
                        <Star size={15} className="fill-orange text-orange" aria-hidden="true" />
                        {r.rating}.0
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-ink/75">{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-ivory/50 p-5 text-sm leading-6 text-muted">
                  No reviews yet. Only customers who book and complete a job can
                  leave a review — so every review here is earned.
                </p>
              )}
            </div>
          </div>

          {/* Booking summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[28px] border-2 border-navy bg-white p-6 shadow-brutal">
              <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-muted">
                Starting price
              </p>
              <p className="mt-1 font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.04em] text-navy">
                {formatStartingPrice(artisan.startingPrice)}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Final cost depends on the job details. You&apos;ll review a
                clear quote before any work begins.
              </p>

              <div className="mt-5 rounded-2xl bg-teal-soft p-4 text-sm font-semibold text-navy">
                <span className="flex items-center gap-2">
                  <BadgeCheck size={17} className="text-teal-dark" aria-hidden="true" />
                  {categoryName}
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <MapPin size={17} className="text-teal-dark" aria-hidden="true" />
                  {artisan.serviceLocation || "Lagos"}
                </span>
              </div>

              {verified ? (
                <Link href={`/book/${artisan.id}`} className="btn btn-primary mt-5 w-full">
                  Request a service
                </Link>
              ) : (
                <button type="button" disabled className="btn btn-primary mt-5 w-full">
                  Verification pending
                </button>
              )}

              <ul className="mt-5 space-y-2 border-t-2 border-dashed border-navy/10 pt-4 text-xs leading-5 text-muted">
                <li className="flex gap-2">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
                  Verified identity and checked trade history
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
                  No payment is taken when you send a request
                </li>
              </ul>
            </div>

            <p className="mode-pill mt-4">
              Mode: {getMode()} —{" "}
              {getMode() === "mock" ? "Sample data only." : "Connected to backend."}
            </p>
          </aside>
        </div>
      </div>

      {/* Mobile sticky booking bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-navy bg-white p-3 lg:hidden">
        <div className="container-x flex items-center justify-between gap-4 px-0">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
              From
            </p>
            <p className="truncate font-display text-lg font-extrabold text-navy">
              {formatStartingPrice(artisan.startingPrice)}
            </p>
          </div>
          {verified ? (
            <Link href={`/book/${artisan.id}`} className="btn btn-primary !min-h-[46px] !py-2.5">
              Request a service
            </Link>
          ) : (
            <button type="button" disabled className="btn btn-primary !min-h-[46px] !py-2.5">
              Verification pending
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
