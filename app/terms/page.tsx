import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "The terms that apply to Helios: informational tools, figures provided as-is, and no guarantee of accuracy or financial outcome.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Terms of service</p>
          <h1 className="mt-5 font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl">
            The terms you are using these tools under.
          </h1>
          <p className="mt-4 text-xs uppercase tracking-wider text-helios-dark/60">
            Last updated 28 November 2026
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="space-y-5 text-base leading-relaxed text-helios-dark/80">
          <p>
            Helios provides informational tools and insights to help UK homeowners understand solar,
            battery, and energy systems. All information is provided “as-is” without guarantees of
            accuracy or financial outcome.
          </p>
          <p>
            By using this website, you agree not to misuse the platform, attempt to access restricted
            systems, or redistribute content without permission. We may update these terms as the
            platform evolves.
          </p>
          <p>
            Figures are arithmetic on the inputs you give and the assumptions stated beside each tool.
            Costs, tariffs, grants and tax treatment change; the date each source was read is shown with
            it. Nothing here is a quote, a financial recommendation or installation advice.
          </p>
        </div>

        <div className="mt-10 border-t border-helios-dark/10 pt-6 text-sm text-helios-dark/60">
          <p>
            Read the{" "}
            <a href="/privacy/" className="link-underline">
              privacy policy
            </a>{" "}
            or go back to the{" "}
            <a href="/" className="link-underline">
              home page
            </a>
            .
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
