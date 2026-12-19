import { CheckCircle2, FileCheck, Search } from "lucide-react";
import Reveal from "./Reveal";

const STEPS = [
  {
    number: "01",
    Icon: Search,
    title: "Find a skilled artisan",
    description:
      "Tell us what needs fixing and where. Browse verified artisans by trade, location and honest starting rates.",
    tone: "bg-teal-soft",
  },
  {
    number: "02",
    Icon: FileCheck,
    title: "Request a service and agree a quote",
    description:
      "Share the details and compare clear, upfront quotes. No surprises, no haggling in the dark.",
    tone: "bg-[#FCEBDD]",
  },
  {
    number: "03",
    Icon: CheckCircle2,
    title: "Get the job done and confirm completion",
    description:
      "Your artisan arrives as agreed. Confirm the work is complete, then leave a review that helps the next homeowner.",
    tone: "bg-amber-soft",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section-pad bg-ivory">
      <div className="container-x">
        <Reveal className="mb-12 max-w-2xl sm:mb-14">
          <h2 className="type-h2 text-navy">How Fixure works</h2>
          <p className="mt-3 type-lead">
            From first search to final sign-off, three clear steps — no
            guesswork, no awkward phone tag.
          </p>
        </Reveal>

        <ol className="grid gap-5 md:grid-cols-3 md:gap-6">
          {STEPS.map(({ number, Icon, title, description, tone }, index) => (
            <Reveal
              as="li"
              key={number}
              delay={index * 0.08}
              className={`relative flex flex-col rounded-[28px] border-2 border-navy p-6 sm:p-7 ${tone}`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="font-display text-6xl font-extrabold leading-none tracking-[-0.06em] text-navy"
                >
                  {number}
                </span>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-navy bg-navy text-ivory">
                  <Icon size={21} aria-hidden="true" />
                </span>
              </div>

              <h3 className="mt-6 text-xl font-extrabold leading-snug tracking-[-0.02em] text-navy">
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-6 text-ink/75">{description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
