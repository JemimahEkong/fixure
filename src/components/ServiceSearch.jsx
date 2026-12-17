"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Info, MapPin, Search } from "lucide-react";

const SERVICES = [
  "Plumbing",
  "Electrical Repairs",
  "AC Repairs",
  "Painting",
  "Carpentry",
  "Cleaning",
  "Mechanics",
];

const POPULAR = ["Plumbing", "Electrical Repairs", "AC Repairs", "Carpentry"];

export default function ServiceSearch() {
  const router = useRouter();
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service) params.set("category", service);
    if (location.trim()) params.set("location", location.trim());
    const qs = params.toString();
    router.push(`/artisans${qs ? `?${qs}` : ""}`);
  }

  return (
    <div id="search" className="mt-8 scroll-mt-28">
      <form
        onSubmit={handleSubmit}
        aria-label="Search for an artisan"
        className="rounded-2xl border border-line bg-white p-2 shadow-lift"
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors focus-within:bg-ivory/70 hover:bg-ivory/50">
            <Search size={18} className="shrink-0 text-teal" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="search-service"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
              >
                Service
              </label>
              <div className="relative">
                <select
                  id="search-service"
                  value={service}
                  onChange={(event) => setService(event.target.value)}
                  className="w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium text-ink outline-none"
                >
                  <option value="">What do you need done?</option>
                  {SERVICES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className="hidden h-9 w-px bg-line md:block" aria-hidden="true" />

          <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors focus-within:bg-ivory/70 hover:bg-ivory/50">
            <MapPin size={18} className="shrink-0 text-teal" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="search-location"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
              >
                Location
              </label>
              <input
                id="search-location"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or postcode"
                autoComplete="address-level2"
                className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-teal-dark active:scale-[0.98]"
          >
            <Search size={17} aria-hidden="true" />
            Find Artisans
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
        <span className="text-xs font-medium text-muted">Popular:</span>
        {POPULAR.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setService(item);
              setMessage(null);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              service === item
                ? "border-teal bg-teal-soft text-teal-dark"
                : "border-line bg-white text-muted hover:border-teal/40 hover:text-navy"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 flex items-start gap-2 text-sm leading-6 text-teal-dark"
        >
          <Info size={16} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}
