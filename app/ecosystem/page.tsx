import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import EcosystemSimulator from "@/components/EcosystemSimulator";
import SourcesPanel from "@/components/SourcesPanel";
import { SIMULATOR_ASSUMPTIONS, SIMULATOR_SOURCES } from "@/lib/tool-evidence";

export const metadata: Metadata = {
  title: "Ecosystem simulator - solar, battery, EV and tariff in one bill",
  description:
    "Model a full home energy system at half-hour resolution: how solar, battery, EV charging and a smart tariff combine, what they self-supply and what the annual bill becomes.",
  alternates: { canonical: "/ecosystem/" },
  openGraph: {
    title: "Ecosystem simulator",
    description:
      "Solar, battery, EV and tariff modelled together at half-hour resolution, with every assumption shown.",
    url: "/ecosystem/",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function EcosystemPage() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="min-h-screen bg-helios-slate pb-16 text-helios-dark lg:pb-0"
    >
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Ecosystem simulator · free · no account</p>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            The whole system, not the parts.
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">
            A panel on a roof is half the story. Add a battery and an EV and the economics change shape:
            when you import, when you export, and how much of your own generation you actually use. This
            models a full day, half an hour at a time, then a full year.
          </p>
        </div>
      </section>

      <section aria-label="Ecosystem simulator" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <EcosystemSimulator />
      </section>

      <SourcesPanel
        id="simulator-assumptions"
        assumptions={SIMULATOR_ASSUMPTIONS}
        sources={SIMULATOR_SOURCES}
      />

      <Footer />
    </main>
  );
}
