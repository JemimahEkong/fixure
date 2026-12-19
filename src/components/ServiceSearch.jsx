"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/data/service-categories";
import { SAMPLE_LOCATIONS } from "@/features/marketplace/constants/categories";

export default function ServiceSearch({ className = "" }) {
  const router = useRouter();
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service) params.set("category", service);
    if (location) params.set("location", location);
    const qs = params.toString();
    router.push(`/artisans${qs ? `?${qs}` : ""}`);
  }

  return (
    <div id="search" className={`scroll-mt-28 ${className}`}>
      <form
        onSubmit={handleSubmit}
        aria-label="Search for an artisan"
        className="rounded-[28px] border-2 border-navy bg-white p-2.5 shadow-brutal lg:p-3"
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
          {/* Service */}
          <div className="flex flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-ivory">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-dark">
              <Search size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="search-service"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-muted"
              >
                What do you need?
              </label>
              <div className="relative">
                <select
                  id="search-service"
                  value={service}
                  onChange={(event) => setService(event.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-[15px] font-semibold text-navy outline-none"
                >
                  <option value="">Any service</option>
                  {SERVICE_CATEGORIES.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className="hidden w-[2px] shrink-0 rounded-full bg-navy/10 lg:block" aria-hidden="true" />

          {/* Location */}
          <div className="flex flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-ivory">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCEBDD] text-orange-dark">
              <MapPin size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="search-location"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-muted"
              >
                Where?
              </label>
              <div className="relative">
                <select
                  id="search-location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-[15px] font-semibold text-navy outline-none"
                >
                  <option value="">Anywhere in Lagos</option>
                  {SAMPLE_LOCATIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full lg:w-auto lg:px-7">
            <Search size={17} aria-hidden="true" />
            Find an artisan
          </button>
        </div>
      </form>
    </div>
  );
}
