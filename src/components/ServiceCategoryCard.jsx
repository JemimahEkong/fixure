import { ArrowRight } from "lucide-react";

import Link from "next/link";

export default function ServiceCategoryCard({ category }) {
  const { name, description, Icon, slug } = category;

  return (
    <Link
      href={`/services/${slug}`}
      aria-label={`Find ${name} artisans`}
      className="group flex min-h-[168px] flex-col rounded-2xl border border-line bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-card"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-soft text-teal transition-colors duration-200 group-hover:bg-teal group-hover:text-white">
        <Icon size={20} strokeWidth={2} aria-hidden="true" />
      </span>

      <h3 className="mt-4 text-[15px] font-semibold text-navy sm:text-base">
        {name}
      </h3>
      <p className="mt-1 text-[13px] leading-5 text-muted">{description}</p>

      <span className="mt-auto pt-4">
        <ArrowRight
          size={16}
          className="text-muted/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-teal"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
