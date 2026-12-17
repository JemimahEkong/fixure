import Link from "next/link";
import { ArrowRight, Check, HardHat, House, ShieldCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import { AUTH_ROUTES } from "../constants/auth";

const OPTIONS = [
  {
    role: "customer",
    icon: House,
    iconWrap: "bg-teal-soft text-teal-dark",
    eyebrow: "For customers",
    title: "Customer",
    copy: "Find skilled, verified professionals for your home or business.",
    points: [
      "Search trusted artisans by service and location",
      "Compare ratings, experience and job history",
      "Keep your home and business jobs in one place",
    ],
    cta: "Create a customer account",
    href: AUTH_ROUTES.registerCustomer,
    hover: "hover:border-teal/40",
    accent: "text-teal-dark",
  },
  {
    role: "artisan",
    icon: HardHat,
    iconWrap: "bg-orange/15 text-orange-dark",
    eyebrow: "For artisans",
    title: "Artisan",
    copy: "Showcase your skills, connect with customers and grow your service business.",
    points: [
      "Build a professional profile that shows your craft",
      "Connect with customers who need your skills",
      "Earn a verified badge as your business grows",
    ],
    cta: "Join as an artisan",
    href: AUTH_ROUTES.registerArtisan,
    hover: "hover:border-orange/50",
    accent: "text-orange-dark",
  },
];

export default function RegisterChoice() {
  return (
    <AuthShell
      wide
      eyebrow="Create your account"
      title="How would you like to use Fixure?"
      description="Choose the account that fits you today. Both start with a verified email address."
    >
      <div className="mt-2">
        <AuthModeNotice />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <Link
              key={option.role}
              href={option.href}
              className={`group flex flex-col rounded-3xl border border-line bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift sm:p-6 ${option.hover}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${option.iconWrap}`}
                >
                  <Icon size={23} aria-hidden="true" />
                </span>
                <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {option.eyebrow}
                </span>
              </div>

              <h2 className="mt-5 font-display text-[1.65rem] font-semibold leading-none tracking-[-0.02em] text-navy">
                {option.title}
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-muted">{option.copy}</p>

              <ul className="mt-4 space-y-2.5 border-t border-line pt-4">
                {option.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-[13px] leading-5 text-ink">
                    <Check
                      size={15}
                      strokeWidth={2.6}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 ${option.accent}`}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <span
                className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold ${option.accent}`}
              >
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

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-navy/10 bg-white/70 px-4 py-3.5 text-[13px] leading-6 text-muted">
        <ShieldCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
        <p>
          <span className="font-semibold text-navy">Administrator accounts are not created here.</span>{" "}
          Fixure administrators are provisioned and managed by the Fixure team
          through the backend.
        </p>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={AUTH_ROUTES.login}
          className="font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
