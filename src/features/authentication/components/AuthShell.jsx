import Link from "next/link";
import { ArrowLeft, BadgeCheck, LockKeyhole, ShieldCheck } from "lucide-react";
import FixureLogo from "@/components/Logo";

const BRAND_POINTS = [
  {
    Icon: ShieldCheck,
    title: "Verified identities",
    copy: "Artisans are checked before they can be matched with customers.",
  },
  {
    Icon: BadgeCheck,
    title: "Accountability built in",
    copy: "Clear profiles, upfront quotes and a job history you can rely on.",
  },
  {
    Icon: LockKeyhole,
    title: "Your account stays yours",
    copy: "Sessions are designed around secure, server-managed cookies.",
  },
];

function getBrandMessage(eyebrow, brandMessage) {
  if (brandMessage) return brandMessage;
  const text = String(eyebrow || "").toLowerCase();
  if (text.includes("artisan")) return "Good skills deserve good opportunities.";
  if (text.includes("customer")) return "Your next repair starts here.";
  return "Good work starts with the right hands.";
}

function BrandPanelArt() {
  return (
    <svg
      viewBox="0 0 420 340"
      className="h-auto w-full max-w-[420px]"
      role="img"
      aria-label="Illustration of a Fixure artisan tool kit and home"
      fill="none"
    >
      <rect x="20" y="20" width="380" height="300" rx="44" fill="#E5F4F0" stroke="#172B3A" strokeWidth="5" />
      <circle cx="332" cy="84" r="38" fill="#F29A57" stroke="#172B3A" strokeWidth="5" />
      {/* house */}
      <path d="M84 196l74-62 74 62v86H84z" fill="#FFFFFF" stroke="#172B3A" strokeWidth="6" strokeLinejoin="round" />
      <path d="M68 200l90-76 90 76" stroke="#172B3A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="140" y="222" width="36" height="60" rx="6" fill="#1D9A8A" stroke="#172B3A" strokeWidth="5" />
      <rect x="200" y="168" width="44" height="40" rx="8" fill="#E5F4F0" stroke="#172B3A" strokeWidth="5" />
      <path d="M222 168v40M200 188h44" stroke="#172B3A" strokeWidth="4" />
      {/* toolbox */}
      <rect x="248" y="228" width="120" height="66" rx="14" fill="#F29A57" stroke="#172B3A" strokeWidth="6" />
      <path d="M248 252h120" stroke="#172B3A" strokeWidth="5" />
      <path d="M286 228v-18a20 20 0 0 1 40 0v18" stroke="#172B3A" strokeWidth="6" strokeLinecap="round" />
      <rect x="298" y="260" width="18" height="14" rx="4" fill="#F8F7F2" stroke="#172B3A" strokeWidth="4" />
      {/* wrench */}
      <g transform="rotate(-24 300 150)">
        <rect x="292" y="96" width="14" height="78" rx="7" fill="#1D9A8A" stroke="#172B3A" strokeWidth="5" />
        <path d="M286 98a13 13 0 0 1 26 0l-5 16h-16z" fill="#1D9A8A" stroke="#172B3A" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="299" cy="98" r="5" fill="#F8F7F2" stroke="#172B3A" strokeWidth="3" />
      </g>
      <path d="M60 92l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#1D9A8A" stroke="#172B3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M368 196l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F8F7F2" stroke="#172B3A" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Shared split-screen frame for every authentication route.
 * Form on the left, branded illustration panel on the right (desktop).
 * On mobile the decorative panel is hidden so the form leads.
 */
export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  wide = false,
  asideNote,
  brandMessage,
}) {
  const message = getBrandMessage(eyebrow, brandMessage);

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[minmax(0,55%)_minmax(0,45%)]">
      {/* Form side */}
      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-8 xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <FixureLogo />
          </div>
          <div className="ml-auto">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-muted transition-colors hover:bg-navy/5 hover:text-navy"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </div>

        <main className="flex flex-1 items-center py-8 sm:py-10">
          <div className={`mx-auto w-full ${wide ? "max-w-2xl" : "max-w-[30rem]"}`}>
            <header>
              {eyebrow && (
                <p className="inline-flex items-center gap-2 rounded-full border-2 border-navy bg-teal-soft px-3.5 py-1 text-xs font-extrabold text-navy">
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-4 font-display text-[2.2rem] font-extrabold leading-[1.02] tracking-[-0.045em] text-navy sm:text-[2.75rem]">
                {title}
              </h1>
              {description && (
                <p className="mt-4 max-w-lg text-[15px] leading-7 text-muted">
                  {description}
                </p>
              )}
            </header>

            <div className="mt-8">{children}</div>
          </div>
        </main>

        <p className="mx-auto w-full max-w-2xl text-center text-xs leading-5 text-muted/80 lg:mx-0 lg:max-w-none lg:text-left">
          Fixure accounts are protected by server-managed sessions. We never ask
          you to share your password by email or message.
        </p>
      </div>

      {/* Brand side */}
      <aside className="relative hidden overflow-hidden bg-navy text-ivory lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-teal/20 blur-3xl"
        />
        <div className="relative flex items-center justify-between gap-4">
          <FixureLogo variant="light" />
          <span className="rounded-full border-2 border-white/20 px-3 py-1 text-[11px] font-extrabold text-ivory/70">
            Accounts
          </span>
        </div>

        <div className="relative my-8 max-w-md">
          <BrandPanelArt />
          <p className="mt-8 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-ivory xl:text-[3rem]">
            {message}
          </p>
          <p className="mt-4 text-[15px] leading-7 text-ivory/65">
            Whether you need a repair done properly or you&apos;re ready to grow
            your trade, your Fixure account starts here.
          </p>
        </div>

        <ul className="relative space-y-4">
          {BRAND_POINTS.map(({ Icon, title: pointTitle, copy }) => (
            <li key={pointTitle} className="flex gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-teal-soft ring-1 ring-white/10">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-ivory">{pointTitle}</span>
                <span className="mt-0.5 block text-sm leading-6 text-ivory/55">{copy}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="relative mt-8 flex items-center justify-between gap-6 border-t border-white/10 pt-6 text-xs leading-5 text-ivory/45">
          <p>{asideNote || "For customers who expect more, and artisans who deliver it."}</p>
          <p className="shrink-0">© {new Date().getFullYear()} Fixure</p>
        </div>
      </aside>
    </div>
  );
}
