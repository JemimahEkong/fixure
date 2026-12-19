import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import ArtisanAvatar from "./ArtisanAvatar";
import VerificationBadge from "./VerificationBadge";
import { getArtisanDisplayName } from "@/lib/avatar";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import { formatStartingPrice } from "@/lib/currency";

export default function ArtisanCard({ artisan }) {
  const name = getArtisanDisplayName(artisan);
  const specialty =
    artisan.specialty ||
    getCategoryName(artisan.primaryServiceCategory) ||
    "Home services";
  const location = artisan.location || artisan.serviceLocation || "Lagos";
  const verified = artisan.verified ?? artisan.artisanVerified ?? false;
  const rating = Number(artisan.rating || 0);
  const completedJobs = artisan.completedJobs || 0;
  const startingPrice = formatStartingPrice(artisan.startingPrice);

  return (
    <article className="group flex h-full flex-col rounded-[26px] border-2 border-navy bg-white p-5 shadow-brutal-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-brutal">
      <div className="flex items-start gap-4">
        <ArtisanAvatar artisan={artisan} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[1.05rem] font-extrabold tracking-[-0.02em] text-navy">
            {name}
          </h3>
          <p className="mt-0.5 truncate text-sm font-medium text-muted">{specialty}</p>
          <div className="mt-2">
            {verified ? (
              <VerificationBadge />
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange/15 px-2 py-0.5 text-[11px] font-bold text-orange-dark">
                Pending verification
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-muted">
        <MapPin size={14} className="shrink-0 text-teal-dark" aria-hidden="true" />
        {location}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-dashed border-navy/10 pt-4">
        <div className="flex items-center gap-1.5">
          <Star size={15} className="fill-orange text-orange" aria-hidden="true" />
          <span className="text-sm font-extrabold text-navy">
            {rating ? rating.toFixed(1) : "New"}
          </span>
          <span className="text-xs text-muted">· {completedJobs} jobs</span>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
            From
          </p>
          <p className="text-sm font-extrabold text-navy">{startingPrice}</p>
        </div>
      </div>

      <Link
        href={`/artisans/${artisan.id}`}
        className="btn btn-outline mt-4 w-full !min-h-[44px] !py-2.5 text-sm group-hover:bg-navy group-hover:text-ivory"
      >
        View profile
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </article>
  );
}
