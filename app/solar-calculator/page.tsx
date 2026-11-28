import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SolarCalculator from "@/components/SolarCalculator";
import SourcesPanel from "@/components/SourcesPanel";
import { GRANTS } from "@/lib/solar-calculator";
import { CALCULATOR_ASSUMPTIONS, CALCULATOR_SOURCES } from "@/lib/tool-evidence";

export const metadata: Metadata = {
  title: "Solar and grant calculator - cost, savings, payback and grants",
  description:
    "Size an array, add a battery, set the direction, pitch and local irradiance, and see the system cost, annual savings, payback, return and carbon saved. Grant eligibility and the 0% VAT deadline included.",
  alternates: { canonical: "/solar-calculator/" },
  openGraph: {
    title: "Solar and grant calculator",
    description:
      "Clear, unbiased financial modelling for a UK solar system: cost, savings, payback, return, carbon and grant eligibility.",
    url: "/solar-calculator/",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function SolarCalculatorPage() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="min-h-screen bg-helios-slate pb-16 text-helios-dark lg:pb-0"
    >
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Solar and grants · free · no account</p>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            Clear, unbiased financial modelling for your system.
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">
            Set the array, the battery, the direction, the pitch and the sun where you live. Every
            figure below is arithmetic on those inputs and the stated assumptions underneath, with the
            grant position checked against each scheme's own page.
          </p>
        </div>
      </section>

      <section aria-label="Solar and grant calculator" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <SolarCalculator />
      </section>

      <section aria-labelledby="grants-included" className="border-t border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="grants-included" className="font-serif text-2xl tracking-tight sm:text-3xl">
            Grants included
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-helios-dark/70">
            None of these pays for solar panels. The schemes below are for heating, insulation and
            energy performance, and the one that touches solar directly is VAT. Amounts and deadlines
            were read from each scheme's own page on 24 November 2026.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {GRANTS.map((grant) => (
              <article key={grant.id} className="border border-helios-dark/10 bg-helios-surface p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg tracking-tight">{grant.name}</h3>
                  <p className="text-[10px] uppercase tracking-wider text-helios-dark/60">{grant.scope}</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-helios-dark/70">{grant.pays}</p>
                <dl className="mt-4 space-y-2 border-t border-helios-dark/10 pt-3 text-xs">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      What it pays
                    </dt>
                    <dd className="mt-0.5 text-helios-dark/80">{grant.amount}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Status
                    </dt>
                    <dd className="mt-0.5 text-helios-dark/80">{grant.deadline}</dd>
                  </div>
                </dl>
                <a
                  href={grant.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mt-4 inline-block text-xs text-helios-dark/70 hover:text-helios-dark"
                >
                  Scheme page
                </a>
              </article>
            ))}
          </div>

          <p className="mt-6 max-w-2xl text-xs leading-relaxed text-helios-dark/60">
            0% VAT applies to installed solar and batteries until 31 March 2027. From 1 April 2027 the
            rate goes back to 5%, so the same system costs about 5% more, which is the figure shown
            against the cost above.
          </p>
        </div>
      </section>

      <SourcesPanel
        id="calc-assumptions"
        assumptions={CALCULATOR_ASSUMPTIONS}
        sources={CALCULATOR_SOURCES}
      />

      <Footer />
    </main>
  );
}
