import Link from "next/link";

const tools = [
  {
    href: "/roof-designer/",
    index: "01",
    title: "Roof designer",
    body: "Search your postcode, detect the mapped building or draw the roof, and see how many panels fit, what they generate and what they repay.",
    detail: "Map, panel count, payback",
  },
  {
    href: "/solar-calculator/",
    index: "02",
    title: "Solar and grant calculator",
    body: "Size the array and a battery, set the direction, pitch and local sun, and get cost, savings, payback and grant eligibility with every source dated.",
    detail: "Cost, grants, payback",
  },
  {
    href: "/ecosystem/",
    index: "03",
    title: "Ecosystem simulator",
    body: "Model solar, a battery, an EV and an electricity tariff together at half-hour resolution, and see what your annual bill actually becomes.",
    detail: "Half-hourly bill model",
  },
  {
    href: "/quote-checker/",
    index: "04",
    title: "Quote checker",
    body: "Paste a quote or add the PDF. It flags the claims that cannot be checked, the assumptions that are missing and the arithmetic that does not reconcile.",
    detail: "Runs in your browser",
  },
];

export default function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-heading" className="border-b border-helios-dark/10 bg-helios-surface">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">The tools</p>
            <h2
              id="tools-heading"
              className="mt-4 max-w-2xl font-serif text-4xl leading-tight tracking-tight"
            >
              Four ways to check the numbers before you sign.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-helios-dark/60">
            All four are free, need no account, and run on the same assumptions. The same system gives
            the same answer whichever one you start with.
          </p>
        </div>

        <ul className="mt-12 grid gap-px border border-helios-dark/10 bg-helios-dark/10 sm:grid-cols-2">
          {tools.map((tool) => (
            <li key={tool.href} className="bg-helios-slate">
              <Link
                href={tool.href}
                className="group flex h-full flex-col p-6 transition-colors hover:bg-helios-surface sm:p-8"
              >
                <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">
                  {tool.index}
                </span>
                <span className="mt-4 font-serif text-2xl leading-snug">{tool.title}</span>
                <span className="mt-3 flex-1 text-sm leading-relaxed text-helios-dark/65">
                  {tool.body}
                </span>
                <span className="mt-6 flex items-center justify-between gap-3 text-xs text-helios-dark/60">
                  {tool.detail}
                  <span className="font-medium text-helios-dark transition group-hover:text-helios-gold">
                    Open
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/library/"
          className="group mt-px flex flex-col justify-between gap-4 border border-helios-dark/10 bg-helios-slate p-6 transition-colors hover:bg-helios-slate/60 sm:flex-row sm:items-center sm:p-8"
        >
          <span>
            <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">
              The library
            </span>
            <span className="mt-2 block font-serif text-2xl leading-snug">
              The working knowledge, before the sales call.
            </span>
            <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-helios-dark/65">
              Eleven pages on how solar, batteries, EVs, tariffs and grants actually work, with every
              source dated and every assumption printed beside the number it produces.
            </span>
          </span>
          <span className="shrink-0 text-xs font-medium text-helios-dark transition group-hover:text-helios-gold">
            Open the library
          </span>
        </Link>
      </div>
    </section>
  );
}
