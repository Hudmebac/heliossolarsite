import HeroScene from "./HeroScene";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-helios-dark/10">
      {/* The scene is decorative and sits behind a scrim, so the copy keeps its
          contrast at every hour of the loop. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* Below the tablet breakpoint the copy fills the width, so the scene is
            left out rather than drawn through the paragraph. */}
        <HeroScene className="hero-scene-mask absolute inset-y-0 right-0 hidden h-full w-[46%] sm:block" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-helios-slate via-helios-slate/80 to-transparent sm:block" />
      </div>

      {/* The copy rises in from the stylesheet, so it is painted with the HTML
          rather than waiting for the script to hydrate. Keeping it out of the
          client bundle is the point: the words must not arrive late. */}
      <div className="hero-copy relative mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <p className="eyebrow">Independent energy intelligence · United Kingdom</p>

        <h1 className="mt-6 max-w-4xl font-serif text-[2.6rem] leading-[1.06] tracking-tight sm:text-6xl">
          Solar, batteries and EV charging,
          <span className="block text-helios-dark/50">decided on evidence -</span>
          not on a sales visit.
        </h1>

        <p className="mt-8 max-w-prose text-lg leading-relaxed text-helios-dark/70">
          Helios is an independent research layer for UK homeowners. We take the claims made about
          home energy - payback, export rates, battery value, charging cost - and hold them against
          primary sources, dated assumptions and honest ranges. Then we show you the working.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#method"
            className="rounded-full bg-helios-dark px-6 py-3 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90"
          >
            How we validate
          </a>
          <a
            href="#ethos"
            className="rounded-full border border-helios-dark/20 px-6 py-3 text-sm font-medium transition hover:border-helios-gold"
          >
            Read the ethos
          </a>
        </div>

        <div className="mt-14 gold-rule" />

        <dl className="mt-6 grid gap-6 text-sm sm:grid-cols-3">
          {[
            ["No commissions", "We take no payment from installers, at any point."],
            ["Dated evidence", "Every source we cite carries the date we read it."],
            ["Published ranges", "The assumption is shown, not buried."],
          ].map(([term, description]) => (
            <div key={term}>
              <dt className="font-medium">{term}</dt>
              <dd className="mt-1 text-helios-dark/60">{description}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-xs leading-relaxed text-helios-dark/60">
          Those sources are revisited regularly, so what you read here stays as current as we can
          make it.
        </p>
      </div>
    </section>
  );
}
