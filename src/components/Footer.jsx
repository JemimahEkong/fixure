"use client";

import FixureLogo from "./Logo";
import Link from "next/link";

const EXPLORE_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Explore Services", href: "#services" },
  { label: "Find Artisans", href: "#artisans" },
  { label: "How It Works", href: "#how-it-works" },
];

const SERVICE_LINKS = [
  { label: "Plumbing", href: "/services/plumbing" },
  { label: "Electrical Repairs", href: "/services/electrical" },
  { label: "AC Repairs", href: "/services/ac-repairs" },
  { label: "Painting", href: "/services/painting" },
  { label: "Carpentry", href: "/services/carpentry" },
  { label: "Cleaning", href: "/services/cleaning" },
  { label: "Mechanics", href: "/services/mechanics" },
];

const SOCIALS = ["Instagram", "Facebook", "LinkedIn"];

function SocialGlyph({ name }) {
  if (name === "Instagram") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "Facebook") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.2c0-.9.3-1.5 1.5-1.5h1.5V5.1C16.2 5.1 15.2 5 14.1 5c-2.3 0-3.8 1.4-3.8 3.9V11H8v3h2.3v7h3.2z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.76-2.05C20.2 8.65 22 10.6 22 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3-2 0-2.3 1.57-2.3 3.2V21H9z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          {/* Brand */}
          <div>
            <FixureLogo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-6 text-ivory/60">
              Skilled hands, verified before they arrive. Fixure connects you
              with accountable artisans for the jobs your home needs doing.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {SOCIALS.map((label) => (
                <a
                  key={label}
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  aria-label={`Fixure on ${label} (placeholder)`}
                  title={`${label} — placeholder`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-ivory/70 transition-colors hover:border-teal hover:text-white"
                >
                  <SocialGlyph name={label} />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-ivory/75 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Services
            </h3>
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

          {/* Contact placeholder */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>Support details coming soon</li>
              <li>
                hello@fixure.example{" "}
                <span className="text-ivory/40">(placeholder)</span>
              </li>
              <li className="text-ivory/50">Support hours to be confirmed</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-ivory/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fixure. All rights reserved.</p>
          <p>
            Preview milestone — accounts use mock authentication; search and
            booking are still visual placeholders.
          </p>
        </div>
      </div>
    </footer>
  );
}
