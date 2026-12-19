"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, ShieldCheck, Star } from "lucide-react";
import ServiceSearch from "./ServiceSearch";
import HeroArt from "./illustrations/HeroArt";

const TRUST_POINTS = [
  { label: "ID verified", Icon: ShieldCheck },
  { label: "Skill tested", Icon: BadgeCheck },
  { label: "Rated by real customers", Icon: Star },
];

const EASE = [0.22, 1, 0.36, 1];

export default function HeroSection() {
  const reduce = useReducedMotion();

  const line = (delay) =>
    reduce
      ? { initial: false, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 36 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.62, delay, ease: EASE },
        };

  return (
    <section id="top" className="relative overflow-hidden bg-ivory">
      {/* Decorative background shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-teal-soft/80 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-10 hidden h-24 w-24 rounded-[28px] border-2 border-navy/15 bg-orange/20 lg:block"
      />

      <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,55%)_minmax(0,45%)] lg:gap-8 lg:py-20">
        {/* Copy + search */}
        <div className="relative z-10 w-full">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-navy bg-teal-soft px-4 py-1.5 text-[13px] font-bold text-navy shadow-brutal-sm"
          >
            <span className="h-2 w-2 rounded-full bg-teal" aria-hidden="true" />
            Verified artisans, Lagos-wide
          </motion.div>

          <h1 className="mt-5 type-hero text-navy">
            <motion.span {...line(0.08)} className="block">
              Good work.
            </motion.span>
            <motion.span
              {...line(0.2)}
              className="block text-teal"
            >
              Right hands.
            </motion.span>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: EASE }}
            className="mt-5 max-w-xl text-[16px] leading-7 text-ink/75 sm:text-[17px]"
          >
            From everyday repairs to bigger projects, find skilled professionals
            you can trust to get the job done right.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.44, ease: EASE }}
          >
            <ServiceSearch className="mt-7" />
          </motion.div>

          <motion.ul
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            {TRUST_POINTS.map(({ label, Icon }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink/80"
              >
                <Icon size={17} className="text-teal-dark" aria-hidden="true" />
                {label}
              </li>
            ))}
          </motion.ul>

          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-4 text-[13px] text-muted"
          >
            No account needed to browse. Upfront quotes before any work starts.
          </motion.p>
        </div>

        {/* Illustration */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <HeroArt className="anim-float-slow h-auto w-full" />
        </motion.div>
      </div>
    </section>
  );
}
