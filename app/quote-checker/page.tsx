import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import QuoteChecker from "@/components/QuoteChecker";

export const metadata: Metadata = {
  title: "Quote checker - flag the claims in an installer quote",
  description:
    "Paste a solar, battery or EV charging quote, or add the PDF, and Helios flags guarantees, 'up to' savings, missing assumptions and arithmetic that does not reconcile - with the question to ask.",
  alternates: { canonical: "/quote-checker/" },
  openGraph: {
    title: "Quote checker - flag the claims in an installer quote",
          description:
        "Flags guarantees, 'up to' savings, missing assumptions and arithmetic that does not reconcile. Add a PDF or paste the text; it all runs in your browser.",
    url: "/quote-checker/",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function QuoteCheckerPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Quote checker · free · no account</p>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            What is that quote actually claiming?
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">
            Paste an installer quote, or add the PDF the installer emailed you. Helios reads it, marks
            the sentences that cannot be checked, the assumptions that are missing, and the arithmetic
            that does not reconcile - then gives you the exact question to send back. It does not price
            the system or judge the installer, and your file never leaves the browser.
          </p>
        </div>
      </section>

      <section aria-label="Quote checker" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <QuoteChecker />
      </section>

      <Footer />
    </main>
  );
}
