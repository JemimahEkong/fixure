import { ArrowRight, Sparkles } from "lucide-react";

import { SERVICE_CATEGORIES } from "@/data/service-categories";
import ServiceCategoryCard from "./ServiceCategoryCard";

export default function ServiceCategories() {
  return (
    <section id="services" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
              Explore services
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-navy sm:text-4xl lg:text-[2.6rem]">
              What service do you need?
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
              From a dripping tap to a full repaint, pick a trade and we&apos;ll
              show you verified artisans who do that work well.
            </p>
          </div>

          <a
            href="#artisans"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-teal"
          >
            See featured artisans
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => (
            <ServiceCategoryCard key={category.id} category={category} />
          ))}

          {/* Helper card completes the grid */}
          <a
            href="#search"
            className="group flex min-h-[168px] flex-col rounded-2xl bg-navy p-5 text-ivory transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-orange">
              <Sparkles size={20} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[15px] font-semibold sm:text-base">
              Not sure where to start?
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] leading-5 text-ivory/60">
              Describe your job
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </p>
          </a>
        </div>
      </div>
    </section>
  );
}
