import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/data/service-categories";
import ServiceCategoryCard from "./ServiceCategoryCard";
import Reveal from "./Reveal";

export default function ServiceCategories() {
  return (
    <section id="services" className="section-pad bg-ivory">
      <div className="container-x">
        <Reveal className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="type-h2 text-navy">What needs fixing today?</h2>
            <p className="mt-3 type-lead">
              Find the right professional for the job — seven trades, one
              trusted place to book them.
            </p>
          </div>
          <Link
            href="/artisans"
            className="group inline-flex shrink-0 items-center gap-2 text-[15px] font-bold text-navy underline decoration-teal decoration-[3px] underline-offset-[6px] transition-colors hover:text-teal-dark"
          >
            Browse all artisans
            <ArrowRight
              size={17}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category, index) => (
            <Reveal
              key={category.id}
              delay={index * 0.05}
              className={index === 0 ? "col-span-2" : ""}
            >
              <div className="h-full [&>a]:h-full">
                <ServiceCategoryCard category={category} large={index === 0} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
