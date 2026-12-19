import { getArtisanAvatar, getArtisanDisplayName, getArtisanInitials } from "@/lib/avatar";

const SIZE_CLASSES = {
  sm: "h-10 w-10 text-sm rounded-xl",
  md: "h-16 w-16 text-lg rounded-2xl",
  lg: "h-24 w-24 text-2xl rounded-3xl",
  xl: "h-32 w-32 text-3xl rounded-[28px]",
};

const TONE_CLASSES = {
  teal: "bg-teal-soft text-teal-dark",
  orange: "bg-[#FCEBDD] text-[#B25E1F]",
  navy: "bg-[#E3E9EE] text-navy",
  amber: "bg-amber-soft text-orange-dark",
  sky: "bg-sky-soft text-teal-dark",
};

/**
 * ArtisanAvatar — uses the artisan's real profile image when present, then
 * a pre-generated local DiceBear SVG for known sample ids, then initials.
 */
export default function ArtisanAvatar({ artisan, size = "md", className = "" }) {
  const src = getArtisanAvatar(artisan);
  const name = getArtisanDisplayName(artisan);
  const initials = getArtisanInitials(artisan);
  const tone = TONE_CLASSES[artisan?.tone] || TONE_CLASSES.teal;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={128}
        height={128}
        aria-label={name}
        className={`shrink-0 border-2 border-navy bg-teal-soft object-cover ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border-2 border-navy font-display font-extrabold ${tone} ${sizeClass} ${className}`}
    >
      {initials}
    </span>
  );
}
