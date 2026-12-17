import { BadgeCheck, CheckCircle2, ShieldCheck, Star } from "lucide-react";

import ServiceSearch from "./ServiceSearch";
import VerificationBadge from "./VerificationBadge";

const TRUST_POINTS = [
  { label: "ID verified", Icon: ShieldCheck },
  { label: "Skill tested", Icon: BadgeCheck },
  { label: "Rated by real customers", Icon: Star },
];

export default function HeroSection() {
  return (
    <section id="top" className="relative overflow-hidden bg-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_60%_at_88%_8%,#E5F4F0_0%,transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-10 lg:py-24">
        {/* Copy + search */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal-soft px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-dark">
            <ShieldCheck size={14} aria-hidden="true" />
            Trusted artisans, verified first
          </p>

          <h1 className="mt-6 font-display text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-6xl lg:text-[4.1rem]">
            Find skilled hands.
            <br />
            Get the job done <span className="italic text-teal">right.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-8 text-muted sm:text-lg">
            Fixure connects you with artisans who&apos;ve been ID-checked,
            skill-tested and held accountable — so inviting someone into your
            home never feels like a gamble.
          </p>

          <ServiceSearch />

          <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            {TRUST_POINTS.map(({ label, Icon }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 text-sm font-medium text-muted"
              >
                <Icon size={16} className="text-teal" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Product preview */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-[2.25rem] border border-teal/15 sm:-inset-3"
          />

          <div className="relative overflow-hidden rounded-[2rem] bg-navy p-5 shadow-lift sm:p-7">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] opacity-[0.07] [background-size:18px_18px]"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory/60">
                  Artisan match
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-ivory/70">
                  Sample preview
                </span>
              </div>

              {/* Artisan profile card */}
              <div className="mt-4 rounded-2xl bg-white p-5 shadow-card">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-soft font-display text-xl font-semibold text-teal-dark"
                  >
                    AO
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-navy">Amara Okafor</p>
                      <VerificationBadge />
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      Electrical Repairs · Austin, TX
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <div className="flex items-center gap-1.5">
                    <Star
                      size={15}
                      className="fill-orange text-orange"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-navy">4.9</span>
                    <span className="text-xs text-muted">· 128 jobs</span>
                  </div>
                  <p className="text-sm font-semibold text-navy">
                    From $85
                    <span className="font-normal text-muted">/hr</span>
                  </p>
                </div>

                <div className="mt-4 rounded-xl bg-teal py-2.5 text-center text-sm font-semibold text-white">
                  Request a quote
                </div>
              </div>

              {/* Job status cards */}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal/25 text-[#8FE0D3]">
                      <CheckCircle2 size={15} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-medium text-ivory/70">
                      Quote approved
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-2xl font-semibold text-ivory">
                    $180
                  </p>
                  <p className="mt-0.5 text-[11px] text-ivory/50">
                    Sat · 9:00 AM
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange/20 text-orange">
                      <Star size={15} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-medium text-ivory/70">
                      Job completed
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-2xl font-semibold text-ivory">
                    5.0
                  </p>
                  <p className="mt-0.5 text-[11px] text-ivory/50">
                    Review verified
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
