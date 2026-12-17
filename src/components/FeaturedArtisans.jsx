import { Info } from "lucide-react";

import { SAMPLE_ARTISANS } from "@/data/artisans";
import ArtisanCard from "./ArtisanCard";

export default function FeaturedArtisans() {
  return (
    <section id="artisans" className="bg-ivory py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
              Meet the professionals
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-navy sm:text-4xl lg:text-[2.6rem]">
              Featured artisans
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
              A glimpse of how verified Fixure professionals show up — starting
              rates, checked job history and clear credentials.
            </p>
          </div>

          <p className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted md:self-auto">
            <Info size={13} aria-hidden="true" />
            Sample profiles only
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_ARTISANS.map((artisan) => (
            <ArtisanCard key={artisan.id} artisan={artisan} />
          ))}
        </div>

        <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-muted">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Sample data — these profiles are illustrative and do not represent
            real registered Fixure artisans.
          </span>
        </p>
      </div>
    </section>
  );
}
