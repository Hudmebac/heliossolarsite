import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { ARTICLES, SECTIONS, articleHref, articlesIn } from "@/lib/library";

export const metadata: Metadata = {
  title: "The Helios Library - solar, batteries, EVs, tariffs and grants explained",
  description:
    "Plain-English reference pages on how solar, batteries, electric vehicles, tariffs and grants actually work, with sources and dated assumptions.",
  alternates: { canonical: "/library/" },
  openGraph: {
    title: "The Helios Library",
    description:
      "Reference pages on home energy: how the technology works, what the numbers mean, and which claims are worth checking.",
    url: "/library/",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function LibraryPage() {
  const featured = ARTICLES.find((article) => article.slug === "solar-myths");

  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">The library · {ARTICLES.length} pages · updated 28 November 2026</p>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            The working knowledge, before the sales call.
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">
            How the technology works, what the numbers mean, and which claims to test. Every external
            fact carries its source and the date it was read, and every assumption is printed beside
            the figure it produces. No brand rankings, no affiliate links, no estimates presented as
            measurements.
          </p>
        </div>
      </section>

      <section aria-labelledby="sections" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 id="sections" className="sr-only">
          Library sections
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((section) => {
            const articles = articlesIn(section.id);
            return (
              <article
                key={section.id}
                className="flex flex-col border border-helios-dark/10 bg-helios-surface p-5"
              >
                <p className="text-[10px] uppercase tracking-wider text-helios-dark/60">
                  {articles.length} {articles.length === 1 ? "page" : "pages"}
                </p>
                <h3 className="mt-2 font-serif text-xl tracking-tight">
                  <Link href={`/library/${section.id}/`} className="library-link hover:text-helios-dark/70">
                    {section.label}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-helios-dark/70">{section.blurb}</p>
                <ul className="mt-4 space-y-2 border-t border-helios-dark/10 pt-3 text-sm">
                  {articles.map((article) => (
                    <li key={article.slug}>
                      <Link
                        href={articleHref(article)}
                        className="group flex min-h-[44px] items-center justify-between gap-3 text-helios-dark/80 transition hover:text-helios-dark"
                      >
                        <span className="library-link">{article.title}</span>
                        <span
                          aria-hidden
                          className="shrink-0 text-helios-dark/40 transition group-hover:translate-x-0.5 group-hover:text-helios-dark"
                        >
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {featured && (
        <section aria-labelledby="start-here" className="border-t border-helios-dark/10 bg-helios-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
              <div>
                <p className="eyebrow">Start here</p>
                <h2 id="start-here" className="mt-4 font-serif text-2xl tracking-tight sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-4 leading-relaxed text-helios-dark/70">{featured.description}</p>
                <Link
                  href={articleHref(featured)}
                  className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-helios-dark px-5 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90"
                >
                  Read the myths page
                </Link>
              </div>
              <div className="border border-helios-dark/10 bg-helios-slate p-6">
                <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
                  What the library will not do
                </p>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-helios-dark/75">
                  <li>It will not rank installers or brands, or take a fee for a referral.</li>
                  <li>It will not publish a market statistic without a dated source.</li>
                  <li>It will not pretend a model is a measurement.</li>
                  <li>It will not sell you a system. The tools do the arithmetic; you decide.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="library-tools" className="border-t border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="library-tools" className="font-serif text-2xl tracking-tight sm:text-3xl">
            Put the reading to work
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-helios-dark/70">
            Each page links to the tool that tests it. All four tools share one model, so the same
            system gives the same payback on any of them.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/roof-designer/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Roof designer
            </Link>
            <Link
              href="/solar-calculator/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Solar calculator
            </Link>
            <Link
              href="/ecosystem/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Ecosystem simulator
            </Link>
            <Link
              href="/quote-checker/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
            >
              Quote checker
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
