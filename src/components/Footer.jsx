"use client";

import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import FixureLogo from "./Logo";
import { useAuth } from "@/hooks/useAuth";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find an artisan", href: "/artisans" },
  { label: "Services", href: "/#services" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Trust & safety", href: "/#trust" },
];

const SERVICE_LINKS = [
  { label: "Plumbing", href: "/services/plumbing" },
  { label: "Electrical Repairs", href: "/services/electrical-repairs" },
  { label: "AC Repairs", href: "/services/ac-repairs" },
  { label: "Painting", href: "/services/painting" },
  { label: "Carpentry", href: "/services/carpentry" },
  { label: "Cleaning", href: "/services/cleaning" },
  { label: "Mechanics", href: "/services/mechanics" },
];

const LEGAL_LINKS = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

export default function Footer() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return null;

  return (
    <footer className="bg-navy text-ivory">
      {/* CTA band */}
      <div className="border-b border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-12 lg:flex-row lg:items-center lg:py-16">
          <div>
            <h2 className="type-h2 max-w-xl text-ivory">
              Got a job that needs doing?
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-7 text-ivory/65">
              Find a verified artisan in minutes — browse free, then request an
              itemized quote when you&apos;re ready.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/artisans" className="btn btn-orange">
              Find an artisan
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/register" className="btn btn-light">
              Get started
            </Link>
          </div>
        </div>
      </div>

      <div className="container-x py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          {/* Brand */}
          <div>
            <FixureLogo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-6 text-ivory/65">
              Good work. Right hands. Fixure connects homeowners with
              admin-verified, accountable artisans across Nigeria.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-[13px] font-extrabold text-teal-soft">Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/75 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-[13px] font-extrabold text-teal-soft">Services</h3>
            <ul className="mt-4 space-y-2.5">
              {SERVICE_LINKS.map((service) => (
                <li key={service.label}>
                  <Link
                    href={service.href}
                    className="text-sm text-ivory/75 transition-colors hover:text-white"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h3 className="text-[13px] font-extrabold text-teal-soft">Support &amp; Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <a
                  href="mailto:mynavioadmin@gmail.com"
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Mail size={14} aria-hidden="true" />
                  mynavioadmin@gmail.com
                </a>
              </li>
              <li className="inline-flex items-center gap-2 text-ivory/60">
                <MapPin size={14} aria-hidden="true" />
                Lagos, Nigeria
              </li>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/75 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-ivory/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fixure. All rights reserved.</p>
          <p>
            MVP direct settlement: customers pay artisans directly upon
            confirmed job completion.
          </p>
        </div>
      </div>
    </footer>
  );
}
