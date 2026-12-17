import {
  BadgeCheck,
  ClipboardCheck,
  IdCard,
  ReceiptText,
  ShieldCheck,
  Star,
} from "lucide-react";

const TRUST_ITEMS = [
  {
    Icon: IdCard,
    title: "Identity verification",
    description:
      "Government ID and a live selfie check, matched before an artisan can take a single job.",
  },
  {
    Icon: BadgeCheck,
    title: "Skill verification",
    description:
      "Trade experience is reviewed and tested, so expertise on a profile means something.",
  },
  {
    Icon: ReceiptText,
    title: "Transparent quotes",
    description:
      "Agree on a clear, itemised price before work starts. No cash surprises at the door.",
  },
  {
    Icon: ClipboardCheck,
    title: "Verified job history",
    description:
      "Every completed job is logged, so you can check a track record — not just promises.",
  },
  {
    Icon: Star,
    title: "Customer reviews",
    description:
      "Only customers who booked a job can leave a review. Ratings stay honest and earned.",
  },
  {
    Icon: ShieldCheck,
    title: "Accountability",
    description:
      "Clear standards and a dispute process that protects you long after the job is done.",
  },
];

export default function TrustSection() {
  return (
    <section id="trust" className="scroll-mt-20 bg-navy py-20 text-ivory sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:pt-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange">
              Trust by design
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.01em] sm:text-4xl lg:text-[2.75rem]">
              Trust isn&apos;t a badge.
              <br />
              It&apos;s how Fixure works.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-ivory/70">
              The hardest part of hiring a stranger isn&apos;t finding someone —
              it&apos;s knowing they&apos;ll show up and do the job properly.
              Every layer of Fixure is built to answer that worry.
            </p>

            <blockquote className="mt-8 max-w-md border-l-2 border-teal pl-4 text-sm leading-6 text-ivory/60">
              Every profile you see has passed the same checks. And if something
              goes wrong, we help make it right.
            </blockquote>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {TRUST_ITEMS.map(({ Icon, title, description }) => (
              <li
                key={title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors duration-200 hover:bg-white/[0.07]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/25 text-teal-soft">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-ivory">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ivory/60">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
