import {
  BadgeCheck,
  ClipboardCheck,
  IdCard,
  ReceiptText,
  ShieldCheck,
  Star,
} from "lucide-react";
import Reveal from "./Reveal";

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
    <section id="trust" className="section-pad bg-navy text-ivory">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ivory/25 px-4 py-1.5 text-[13px] font-bold text-teal-soft">
              <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
              Trust by design
            </p>
            <h2 className="mt-5 type-h2 text-ivory">
              Trust isn&apos;t a badge.
              <br />
              <span className="text-orange">It&apos;s how Fixure works.</span>
            </h2>
            <p className="mt-5 max-w-md text-[16px] leading-7 text-ivory/70">
              The hardest part of hiring a stranger isn&apos;t finding someone —
              it&apos;s knowing they&apos;ll show up and do the job properly.
              Every layer of Fixure is built to answer that worry.
            </p>

            <blockquote className="mt-8 max-w-md border-l-4 border-teal pl-5 text-[15px] font-medium leading-7 text-teal-soft">
              Every profile you see has passed the same checks. And if something
              goes wrong, we help make it right.
            </blockquote>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {TRUST_ITEMS.map(({ Icon, title, description }, index) => (
              <Reveal
                key={title}
                delay={index * 0.04}
                className="rounded-[24px] border-2 border-ivory/15 bg-white/[0.05] p-5 transition-colors duration-200 hover:border-teal/60 hover:bg-white/[0.08]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal text-navy">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[16px] font-extrabold tracking-[-0.02em] text-ivory">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ivory/65">
                  {description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
