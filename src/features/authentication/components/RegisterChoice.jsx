import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import { AUTH_ROUTES } from "../constants/auth";

function CustomerArt() {
  return (
    <svg viewBox="0 0 200 130" className="h-auto w-full" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="188" height="118" rx="24" fill="#E5F4F0" stroke="#172B3A" strokeWidth="4" />
      <path d="M58 74l42-32 42 32v36H58z" fill="#FFFFFF" stroke="#172B3A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M46 78l54-42 54 42" stroke="#172B3A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="90" y="84" width="20" height="26" rx="4" fill="#1D9A8A" stroke="#172B3A" strokeWidth="4" />
      <circle cx="150" cy="40" r="16" fill="#F29A57" stroke="#172B3A" strokeWidth="4" />
      <path d="M144 40l4 4 8-8" stroke="#172B3A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#1D9A8A" stroke="#172B3A" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

function ArtisanArt() {
  return (
    <svg viewBox="0 0 200 130" className="h-auto w-full" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="188" height="118" rx="24" fill="#FCEBDD" stroke="#172B3A" strokeWidth="4" />
      {/* toolbox */}
      <rect x="46" y="62" width="108" height="50" rx="10" fill="#F29A57" stroke="#172B3A" strokeWidth="4" />
      <path d="M46 80h108" stroke="#172B3A" strokeWidth="4" />
      <path d="M82 62V50a18 18 0 0 1 36 0v12" stroke="#172B3A" strokeWidth="5" strokeLinecap="round" />
      <rect x="92" y="86" width="16" height="12" rx="3" fill="#F8F7F2" stroke="#172B3A" strokeWidth="3" />
      {/* wrench */}
      <g transform="rotate(28 150 54)">
        <rect x="143" y="28" width="14" height="52" rx="7" fill="#1D9A8A" stroke="#172B3A" strokeWidth="4" />
        <path d="M138 30a12 12 0 0 1 24 0l-4 12h-16z" fill="#1D9A8A" stroke="#172B3A" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="150" cy="30" r="4" fill="#F8F7F2" stroke="#172B3A" strokeWidth="3" />
      </g>
      {/* hard hat */}
      <path d="M34 52a24 24 0 0 1 48 0v8H34z" fill="#1D9A8A" stroke="#172B3A" strokeWidth="4" strokeLinejoin="round" />
      <rect x="44" y="38" width="28" height="8" rx="4" fill="#F8F7F2" stroke="#172B3A" strokeWidth="3" />
      <path d="M28 60h60" stroke="#172B3A" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const OPTIONS = [
  {
    role: "customer",
    title: "I need a professional.",
    subtitle: "Customer account",
    copy: "Find skilled, verified professionals for your home or business.",
    points: [
      "Search trusted artisans by service and location",
      "Compare ratings, experience and job history",
      "Keep your home and business jobs in one place",
    ],
    cta: "Create a customer account",
    href: AUTH_ROUTES.registerCustomer,
    accent: "text-teal-dark",
    Art: CustomerArt,
    card: "bg-teal-soft",
  },
  {
    role: "artisan",
    title: "I provide professional services.",
    subtitle: "Artisan account",
    copy: "Showcase your skills, connect with customers and grow your service business.",
    points: [
      "Build a professional profile that shows your craft",
      "Connect with customers who need your skills",
      "Earn a verified badge as your business grows",
    ],
    cta: "Join as an artisan",
    href: AUTH_ROUTES.registerArtisan,
    accent: "text-orange-dark",
    Art: ArtisanArt,
    card: "bg-[#FCEBDD]",
  },
];

export default function RegisterChoice() {
  return (
    <AuthShell
      wide
      eyebrow="Get started"
      title="How would you like to use Fixure?"
      description="Choose the account that fits you today. Both start with a verified email address."
    >
      <div className="mt-2">
        <AuthModeNotice />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const { Art } = option;
          return (
            <Link
              key={option.role}
              href={option.href}
              className="group flex flex-col rounded-[28px] border-2 border-navy bg-white p-4 shadow-brutal-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-brutal sm:p-5"
            >
              <div className={`overflow-hidden rounded-[20px] border-2 border-navy p-2 ${option.card}`}>
                <Art />
              </div>

              <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
                {option.subtitle}
              </p>
              <h2 className="mt-1 font-display text-[1.45rem] font-extrabold leading-tight tracking-[-0.03em] text-navy">
                {option.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">{option.copy}</p>

              <ul className="mt-4 space-y-2 border-t-2 border-dashed border-navy/10 pt-4">
                {option.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-[13px] leading-5 text-ink">
                    <Check
                      size={15}
                      strokeWidth={2.8}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 ${option.accent}`}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <span className={`mt-auto inline-flex items-center gap-2 pt-5 text-sm font-extrabold ${option.accent}`}>
                {option.cta}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-navy/10 bg-white px-4 py-3.5 text-[13px] leading-6 text-muted">
        <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
        <p>
          <span className="font-bold text-navy">Administrator accounts are not created here.</span>{" "}
          Fixure administrators are provisioned and managed by the Fixure team
          through the backend.
        </p>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={AUTH_ROUTES.login}
          className="font-extrabold text-navy underline decoration-teal decoration-[3px] underline-offset-4 transition-colors hover:text-teal-dark"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
