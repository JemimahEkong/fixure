import { CheckCircle2, FileCheck, Search } from "lucide-react";

const STEPS = [
  {
    number: "01",
    Icon: Search,
    title: "Find a skilled artisan",
    description:
      "Tell us what needs fixing and where. Browse verified artisans by trade, location and honest starting rates.",
  },
  {
    number: "02",
    Icon: FileCheck,
    title: "Request a service and agree a quote",
    description:
      "Share the details and compare clear, upfront quotes. No surprises, no haggling in the dark.",
  },
  {
    number: "03",
    Icon: CheckCircle2,
    title: "Get the job done and confirm completion",
    description:
      "Your artisan arrives as agreed. Confirm the work is complete, then leave a review that helps the next homeowner.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-teal-soft py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-dark">
            Simple by design
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-navy sm:text-4xl lg:text-[2.6rem]">
            How Fixure works
          </h2>
          <p className="mt-3 text-[15px] leading-7 text-muted">
            From first search to final sign-off, three clear steps — no
            guesswork, no awkward phone tag.
          </p>
        </div>

        <ol className="grid gap-5 md:grid-cols-3 md:gap-6">
          {STEPS.map(({ number, Icon, title, description }) => (
            <li
              key={number}
              className="relative flex flex-col rounded-2xl border border-white bg-white/85 p-6 shadow-card sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="font-display text-5xl font-semibold leading-none text-teal/35"
                >
                  {number}
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-ivory">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold leading-snug text-navy">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
