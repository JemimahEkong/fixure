"use client";

import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { SAMPLE_ARTISANS } from "@/data/artisans";
import ArtisanCard from "./ArtisanCard";

export default function FeaturedArtisans() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });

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

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="-ml-4 flex touch-pan-y">
            {SAMPLE_ARTISANS.map((artisan) => (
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

        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Sample profiles — these artisans are illustrative examples and do
            not represent real registered Fixure professionals.
          </span>
        </p>
      </div>
    </section>
  );
}
