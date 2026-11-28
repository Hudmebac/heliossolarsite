import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import RoofDesigner from "@/components/RoofDesigner";
import SourcesPanel from "@/components/SourcesPanel";
import { ROOF_DESIGNER_ASSUMPTIONS, ROOF_DESIGNER_SOURCES } from "@/lib/tool-evidence";

export const metadata: Metadata = {
  title: "Roof and panel designer - test a solar layout before you buy",
  description:
    "Search a UK postcode and detect your roof, draw the plane yourself, size a made-up roof in metres such as 10 m by 4 m, or type the panel count. See the drawn layout, array size, annual generation and payback estimate.",
  alternates: { canonical: "/roof-designer/" },
  openGraph: {
    title: "Roof and panel designer",
    description:
      "Draw your roof, test panel layouts, and see the array size, annual generation and payback estimate behind each choice.",
    url: "/roof-designer/",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function RoofDesignerPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Roof designer · free · no account</p>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            See your roof, then test the layout.
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">
            Search a postcode, detect the mapped building and snap to its outline, or draw the plane
            yourself. No map to hand? Enter the size of the plane, such as 10 m by 4 m facing south, and
            watch the panels lay themselves out. Every assumption is listed underneath.
          </p>
        </div>
      </section>

      <section aria-label="Roof and panel designer" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <RoofDesigner />
      </section>

      <SourcesPanel
        id="roof-assumptions"
        assumptions={ROOF_DESIGNER_ASSUMPTIONS}
        sources={ROOF_DESIGNER_SOURCES}
      />

      <Footer />
    </main>
  );
}
