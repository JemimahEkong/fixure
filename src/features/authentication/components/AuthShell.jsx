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

/**
 * Shared split-screen frame for every authentication route. The navy brand
 * panel carries the Fixure identity; the warm ivory panel holds the task.
 */
export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  wide = false,
  asideNote,
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ivory lg:grid lg:grid-cols-[minmax(0,45%)_minmax(0,55%)]">
      <aside className="relative isolate flex flex-col overflow-hidden bg-navy px-6 pb-8 pt-6 text-ivory sm:px-10 lg:sticky lg:top-0 lg:h-screen lg:justify-between lg:px-12 lg:py-10 xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(248,247,242,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(248,247,242,0.22) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "linear-gradient(to bottom, black, transparent 78%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 -z-10 h-80 w-80 rounded-full bg-teal/25 blur-3xl"
        />

        <div className="flex items-center justify-between gap-4">
          <FixureLogo variant="light" />
          <span className="hidden rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/60 sm:inline-flex">
            Accounts
          </span>
        </div>

        <div className="mt-10 max-w-md lg:my-auto lg:py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange">
            One trusted home for good work
          </p>
          <p className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-ivory sm:text-5xl xl:text-[3.4rem]">
            Good work starts with the{" "}
            <em className="font-medium italic text-[#7AD5C8]">right hands.</em>
          </p>
          <p className="mt-5 hidden max-w-sm text-[15px] leading-7 text-ivory/65 sm:block">
            Whether you need a repair done properly or you&apos;re ready to grow
            your trade, your Fixure account starts here.
          </p>

          <ul className="mt-10 hidden space-y-5 lg:block">
            {BRAND_POINTS.map(({ Icon, title: pointTitle, copy }) => (
              <li key={pointTitle} className="flex gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#7AD5C8] ring-1 ring-white/10">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ivory">
                    {pointTitle}
                  </span>
                  <span className="mt-0.5 block text-sm leading-6 text-ivory/55">
                    {copy}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 hidden border-t border-white/10 pt-6 text-xs leading-5 text-ivory/45 lg:flex lg:items-center lg:justify-between lg:gap-6">
          <p>{asideNote || "For customers who expect more, and artisans who deliver it."}</p>
          <p className="shrink-0">© {new Date().getFullYear()} Fixure</p>
        </div>
      </aside>

      <div className="relative flex min-h-[70vh] flex-col px-5 py-6 sm:px-8 lg:min-h-screen lg:px-12 lg:py-8 xl:px-16">
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-navy/5 hover:text-navy"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <main className="flex flex-1 items-center py-8 sm:py-10 lg:py-12">
          <div className={`mx-auto w-full ${wide ? "max-w-2xl" : "max-w-[30rem]"}`}>
            <header>
              {eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-dark">
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-2.5 font-display text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.025em] text-navy sm:text-[2.65rem]">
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

        <p className="mx-auto w-full max-w-2xl text-center text-xs leading-5 text-muted/80 lg:max-w-none lg:text-left">
          Fixure accounts are protected by server-managed sessions. We never ask
          you to share your password by email or message.
        </p>
      </div>
    </div>
  );
}
