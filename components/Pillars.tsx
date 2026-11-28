import Reveal from "./Reveal";

const pillars = [
  {
    label: "01 / Solar PV",
    title: "The panels are rarely the biggest line on the quote",
    body: "Scaffolding, inverter choice and network approval move the total more than the badge on the module. We separate the parts of a quote that buy you generation from the parts that buy you convenience.",
  },
  {
    label: "02 / Battery storage",
    title: "A battery is a bet on the evening, not the afternoon",
    body: "Its value depends on how much of your own generation you actually use before sunset, and what your supplier pays for export. Get that ratio wrong and payback moves by years - so we show the whole range.",
  },
  {
    label: "03 / EV charging",
    title: "Charging cost is a tariff question before a hardware question",
    body: "Most of the saving lives in the electricity plan and when you charge, not in the box on the wall. We start with the tariff and the timing, because that is where the money is.",
  },
];

export default function Pillars() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <p className="eyebrow">What we examine</p>
      <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-tight tracking-tight">
        Three decisions, one standard of proof.
      </h2>

      <div className="mt-14 grid gap-px border-y border-helios-dark/10 sm:grid-cols-3">
        {pillars.map((pillar, index) => (
          <Reveal key={pillar.label} delay={index * 0.08}>
            <article className="h-full border-helios-dark/10 px-0 py-8 sm:border-l sm:px-6 sm:first:border-l-0 sm:first:pl-0">
              <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">{pillar.label}</p>
              <h3 className="mt-4 font-serif text-xl leading-snug">{pillar.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-helios-dark/65">{pillar.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
