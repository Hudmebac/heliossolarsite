import Reveal from "./Reveal";

const steps = [
  {
    n: "01",
    title: "Source",
    body: "Every figure traces to a primary document: an Ofgem decision, a distribution network statement, a manufacturer datasheet, a published standard. Not a blog, not a brochure.",
  },
  {
    n: "02",
    title: "Date",
    body: "Energy figures expire. Each claim carries the date it was true, and we re-check on a schedule - not when it becomes convenient.",
  },
  {
    n: "03",
    title: "Assumption",
    body: "Self-consumption, export rate, tariff, roof orientation, degradation. These are stated up front, because they decide the answer far more than any product review does.",
  },
  {
    n: "04",
    title: "Sensitivity",
    body: "We publish the range, not the flattering end of it. If a case only works at one assumption, we say so - plainly, and in the same breath as the number.",
  },
];

const never = [
  "Take a commission or referral fee from an installer.",
  "Rank installers by who pays us.",
  "Publish a payback figure without its assumptions.",
  "Quietly correct an error.",
];

export default function Method() {
  return (
    <section id="method" className="border-y border-helios-dark/10 bg-helios-surface">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="eyebrow">The method</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight">
              How a claim becomes a Helios figure.
            </h2>
            <p className="mt-6 max-w-prose text-helios-dark/65">
              The energy market is not short of confident numbers. It is short of numbers you can
              interrogate. Four things happen before anything is published here.
            </p>

            <div className="mt-10 border border-helios-dark/10 p-6">
              <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
                What we never do
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                {never.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-helios-gold" />
                    <span className="text-helios-dark/75">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ol className="space-y-10">
            {steps.map((step, index) => (
              <Reveal key={step.n} delay={index * 0.06}>
                <li className="grid grid-cols-[3rem_1fr] gap-4 border-b border-helios-dark/10 pb-8 last:border-0 last:pb-0">
                  <span className="font-serif text-3xl text-helios-gold">{step.n}</span>
                  <div>
                    <h3 className="font-medium">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-helios-dark/65">{step.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
