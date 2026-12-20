"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { SAMPLE_ARTISANS } from "@/data/artisans";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import ArtisanCard from "./ArtisanCard";

export default function FeaturedArtisans() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const isApiMode = getMode() === "api";
  const [artisans, setArtisans] = useState(isApiMode ? [] : SAMPLE_ARTISANS);
  const [loading, setLoading] = useState(isApiMode);

  useEffect(() => {
    if (!isApiMode) return;
    let active = true;
    marketplace
      .getArtisans()
      .then((list) => {
        if (active) setArtisans(list.slice(0, 7));
      })
      .catch(() => {
        if (active) setArtisans([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isApiMode]);

  return (
    <section id="artisans" className="section-pad bg-[#F1EFE6]">
      <div className="container-x">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="type-h2 text-navy">Meet the hands behind the work.</h2>
            <p className="mt-3 type-lead">
              A glimpse of the professionals you&apos;ll find on Fixure — real
              trades, clear rates and a track record you can check.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                aria-label="Previous artisans"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-navy bg-white text-navy transition-colors hover:bg-navy hover:text-ivory"
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                aria-label="Next artisans"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-navy bg-white text-navy transition-colors hover:bg-navy hover:text-ivory"
              >
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
            <Link href="/artisans" className="btn btn-navy">
              View all artisans
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-[28px] border-2 border-navy/10 bg-white"
              />
            ))}
          </div>
        ) : artisans.length === 0 ? (
          <div className="rounded-[28px] border-2 border-dashed border-navy/25 bg-white/80 p-8 text-center">
            <p className="type-h3 text-navy">Verified artisans onboarding now</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Only real, admin-verified artisans appear on Fixure. Are you a skilled tradesperson? Register and upload your ID to be featured here.
            </p>
            <Link href="/register/artisan" className="btn btn-primary mt-5">
              Register as an artisan
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="-ml-4 flex touch-pan-y">
              {artisans.map((artisan) => (
                <div
                  key={artisan.id}
                  className="min-w-0 shrink-0 grow-0 basis-[86%] pl-4 sm:basis-[48%] lg:basis-[31.5%]"
                >
                  <div className="h-full pb-3">
                    <ArtisanCard artisan={artisan} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
          <span>
            {isApiMode
              ? "Every artisan listed here has been verified by the Fixure team before becoming eligible for bookings."
              : "Sample profiles — switch to API mode to browse live verified Fixure professionals."}
          </span>
        </p>
      </div>
    </section>
  );
}
