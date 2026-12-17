import { MapPin, Star } from "lucide-react";

import VerificationBadge from "./VerificationBadge";

const TONE_STYLES = {
  teal: "bg-teal-soft text-teal-dark",
  orange: "bg-[#FCEBDD] text-[#B25E1F]",
  navy: "bg-[#E3E9EE] text-navy",
};

import Link from "next/link";

export default function ArtisanCard({ artisan }) {
  const {
    name,
    specialty,
    location,
    rating,
    completedJobs,
    startingPrice,
    verified,
    initials,
    image,
    tone = "teal",
    reviews = [],
  } = artisan;

  return (
    <article className="group flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-3">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={`${name}, ${specialty}`}
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-semibold ${
              TONE_STYLES[tone] || TONE_STYLES.teal
            }`}
          >
            {initials}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-navy">{name}</h3>
          <p className="mt-0.5 truncate text-xs text-muted">{specialty}</p>
          {verified && <VerificationBadge className="mt-1.5" />}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
        <MapPin size={14} className="shrink-0 text-muted/70" aria-hidden="true" />
        {location}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <div className="flex items-center gap-1.5">
          <Star
            size={15}
            className="fill-orange text-orange"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-navy">
            {rating.toFixed(1)}
          </span>
          <span className="text-xs text-muted">· {completedJobs} jobs</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Starting at
          </p>
          <p className="mt-0.5 text-sm font-semibold text-navy">
            {startingPrice}
          </p>
        </div>
        <Link
          href={`/artisans/${artisan.id}`}
          className="rounded-full border border-navy/15 px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-teal hover:bg-teal hover:text-white"
        >
          View Profile
        </Link>
      </div>
    </article>
  );
}
