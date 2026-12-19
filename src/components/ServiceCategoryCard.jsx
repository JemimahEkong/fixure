import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CategoryArt from "./illustrations/CategoryArt";

const TONE_BG = {
  teal: "bg-teal-soft",
  amber: "bg-amber-soft",
  sky: "bg-sky-soft",
  orange: "bg-[#FCEBDD]",
  navy: "bg-[#E3E9EE]",
};

export default function ServiceCategoryCard({ category, large = false }) {
  const { name, description, slug, href = `/services/${slug}`, tone = "teal" } = category;

  return (
    <Link
      href={href}
      aria-label={`Find ${name} artisans`}
      className={`group relative flex flex-col overflow-hidden rounded-[26px] border-2 border-navy p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-brutal ${
        TONE_BG[tone] || TONE_BG.teal
      } ${large ? "col-span-2 min-h-[250px] sm:min-h-[280px] p-6" : "min-h-[220px]"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="pr-2">
          <h3 className={`font-display font-extrabold leading-tight tracking-[-0.03em] text-navy ${large ? "text-2xl sm:text-3xl" : "text-lg"}`}>
            {name}
          </h3>
          <p className={`mt-1.5 leading-5 text-ink/65 ${large ? "max-w-[240px] text-sm" : "text-[13px]"}`}>
            {description}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-white text-navy transition-transform duration-200 group-hover:rotate-45">
          <ArrowUpRight size={17} strokeWidth={2.6} aria-hidden="true" />
        </span>
      </div>

      <div className="pointer-events-none mt-auto pt-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.04]">
        <CategoryArt slug={slug} className={large ? "ml-auto h-auto w-[74%]" : "ml-auto h-auto w-[88%]"} />
      </div>
    </Link>
  );
}
