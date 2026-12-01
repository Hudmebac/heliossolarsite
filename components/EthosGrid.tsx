import Reveal from "./Reveal";

const principles = [
  {
    title: "Unbiased by construction",
    desc: "No installer commissions and no installer referral fees: no installer or manufacturer can buy a mention, a ranking or a lead. The one paid link on the site is the EDF referral, disclosed on the support page.",
  },
  {
    title: "Truth over convenience",
    desc: "If the evidence is thin, we say it is thin. We do not round an inconvenient finding into a tidy conclusion.",
  },
  {
    title: "Technical verification",
    desc: "Claims are checked against primary documents and the physics behind them, not against what the market repeats.",
  },
  {
    title: "Clarity over noise",
    desc: "Marketing language is stripped out. What remains is the decision you actually have to make.",
  },
  {
    title: "Evidence you can audit",
    desc: "Every figure carries its source and the date it was true, so you can check our work instead of trusting it.",
  },
  {
    title: "Corrections in public",
    desc: "When we are wrong we amend the page, log what changed, and date it. Silent edits are a form of lying.",
  },
];

export default function EthosGrid() {
  return (
    <section id="ethos" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">The Helios ethos</p>
          <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-tight">
            Six rules we do not trade away.
          </h2>
        </div>
        <p className="max-w-sm text-sm text-helios-dark/60">
          Written down so they can be held against us. A principle you will not publish is only a
          preference.
        </p>
      </div>

      <div className="mt-14 grid gap-px border-t border-helios-dark/10 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map((principle, index) => (
          <Reveal key={principle.title} delay={index * 0.05}>
            <article className="group h-full border-b border-helios-dark/10 p-6 transition-colors hover:bg-helios-surface sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0">
              <h3 className="font-serif text-lg leading-snug">{principle.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-helios-dark/65">{principle.desc}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <p className="mt-8 text-sm text-helios-dark/60">
        Helios takes no installer money. If it saved you time,{" "}
        <a href="/support/" className="link-underline">
          support the work
        </a>
        .
      </p>
    </section>
  );
}
