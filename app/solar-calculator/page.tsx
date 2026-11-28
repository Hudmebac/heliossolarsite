import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SolarCalculator from "@/components/SolarCalculator";
import { GRANTS, RATES } from "@/lib/solar-calculator";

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

// Each row shows the day we read the source, and the document's own publication
// date where it has one, so a publication date is never passed off as a read
// date.
type CalculatorSource = {
  label: string;
  detail: string;
  url: string;
  published?: string;
  read: string;
};

const SOURCES: CalculatorSource[] = [
  {
    label: "Ofgem, Boiler Upgrade Scheme: property owner guidance",
    detail: "£7,500 air or ground source, £2,500 air-to-air, £5,000 biomass, £9,000 off-gas oil or LPG homes to 31 March 2027.",
    url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/boiler-upgrade-scheme-bus/property-owners",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Apply for the Boiler Upgrade Scheme",
    detail: "Grant values and the extra £1,500 for oil and LPG homes until March 2027.",
    url: "https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get",
    read: "read 24 November 2026",
  },
  {
    label: "Home Energy Scotland, Grant and Loan",
    detail: "Heat pump grant and loan, and the loan-only position for solar thermal and hybrid PV.",
    url: "https://www.homeenergyscotland.org/home-energy-scotland-grant-loan",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Extending the ECO4 end date: government response",
    detail: "ECO4 ends 31 December 2026 with no successor obligation.",
    url: "https://www.gov.uk/government/consultations/extending-the-eco4-end-date/outcome/extending-the-eco4-end-date-government-response-html",
    published: "published 23 January 2026",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Apply for the Warm Homes: Local Grant",
    detail: "England, privately owned homes rated D to G, household income usually £36,000 or less.",
    url: "https://www.gov.uk/apply-warm-homes-local-grant",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Warm Homes Loan Scheme factsheet",
    detail: "Loans up to £15,000 for solar and £15,000 for a battery, open since 26 October 2026.",
    url: "https://www.gov.uk/government/news/warm-homes-loan-scheme-factsheet",
    published: "published 27 October 2026",
    read: "read 24 November 2026",
  },
  {
    label: "HMRC, Energy-saving materials and heating equipment (VAT Notice 708/6)",
    detail: "0% to 31 March 2027, then 5% from 1 April 2027.",
    url: "https://www.gov.uk/guidance/vat-on-energy-saving-materials-and-heating-equipment-notice-7086",
    read: "read 24 November 2026",
  },
  {
    label: "DESNZ, Greenhouse gas reporting: conversion factors 2026",
    detail: `UK grid electricity, generated: ${RATES.carbonFactor} kg CO2e per kWh.`,
    url: "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026",
    published: "published 11 June 2026",
    read: "read 24 November 2026",
  },
];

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

      <section aria-labelledby="calc-assumptions" className="border-t border-helios-dark/10 bg-helios-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="calc-assumptions" className="font-serif text-2xl tracking-tight sm:text-3xl">
            What the numbers assume
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <ul className="space-y-3 text-sm leading-relaxed text-helios-dark/70">
              <li>
                <span className="font-medium text-helios-dark">Generation:</span>{" "}
                {RATES.specificYield} kWh per kWp a year at due south and 35° pitch, scaled for your
                direction, pitch and local irradiance, then simulated half an hour at a time across a
                year. Shading, soiling and snow are not modelled.
              </li>
              <li>
                <span className="font-medium text-helios-dark">Self-consumption:</span> simulated rather
                than assumed. A standard daily load shape is set against the array half an hour at a
                time, and any battery absorbs the surplus before it is exported. More use at home keeps
                more of the generation.
              </li>
              <li>
                <span className="font-medium text-helios-dark">Rates:</span> 24.5p per kWh avoided on
                import and 15p per kWh exported, the standard-tariff assumptions shared with the roof
                designer and the simulator. Assumptions, not published findings.
              </li>
              <li>
                <span className="font-medium text-helios-dark">Cost:</span> £1,150 per kWp installed with
                a £2,500 floor, £750 per kWh of battery, £200 per kWp of inverter above the array size.
                A grant never reduces this figure, because none applies to solar, and the same figures
                price the roof designer and the simulator.
              </li>
              <li>
                <span className="font-medium text-helios-dark">Carbon:</span> {RATES.carbonFactor} kg CO2e
                per kWh, the DESNZ 2026 factor for UK grid electricity generated, held flat for{" "}
                {RATES.lifetimeYears} years. A cleaner grid would lower the saving.
              </li>
              <li>
                <span className="font-medium text-helios-dark">Payback and return:</span> cost divided by
                the first-year saving. No inflation, degradation, tariff change or finance cost.
              </li>
              <li>
                <span className="font-medium text-helios-dark">One model:</span> this page, the roof
                designer and the ecosystem simulator run these same assumptions and the same simulation.
                Enter the same system on any of the three and the payback matches.
              </li>
            </ul>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
                Sources
              </h3>
              <ul className="mt-3 space-y-3">
                {SOURCES.map((source) => (
                  <li key={source.url} className="border-b border-helios-dark/10 pb-3 last:border-0">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-sm font-medium"
                    >
                      {source.label}
                    </a>
                    <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">{source.detail}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-helios-dark/60">
                      {source.published ? `${source.published}, ` : ""}
                      {source.read}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            <Link
              href="/roof-designer/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Count the panels on your roof
            </Link>
            <Link
              href="/ecosystem/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Add a battery, EV and tariff
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
