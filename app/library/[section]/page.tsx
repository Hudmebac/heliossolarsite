import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SECTIONS, articleHref, articlesIn, sectionById } from "@/lib/library";

// No route segment config here: under output: export every path is generated at
// build time anyway, and dynamicParams trips a known Next 14 dev-only false error.

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section: section.id }));
}

export function generateMetadata({ params }: { params: { section: string } }): Metadata {
  const section = sectionById(params.section);
  if (!section) return {};
  return {
    title: `${section.label} - The Helios Library`,
    description: section.blurb,
    alternates: { canonical: `/library/${section.id}/` },
    openGraph: {
      title: `${section.label} - The Helios Library`,
      description: section.blurb,
      url: `/library/${section.id}/`,
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
  };
}

export default function SectionPage({ params }: { params: { section: string } }) {
  const section = sectionById(params.section);
  if (!section) notFound();

  const articles = articlesIn(section.id);

  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pb-12 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-xs text-helios-dark/60">
            <Link href="/library/" className="library-link">
              Library
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span aria-current="page">{section.label}</span>
          </nav>
          <h1 className="mt-5 max-w-3xl break-words font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08]">
            {section.title}
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-helios-dark/70">{section.blurb}</p>
        </div>
      </section>

      <section aria-label={`${section.label} articles`} className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-3 sm:grid-cols-2">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="flex flex-col border border-helios-dark/10 bg-helios-surface p-5"
            >
              <p className="text-[10px] uppercase tracking-wider text-helios-dark/60">
                {article.readMinutes} min read · updated 28 November 2026
              </p>
              <h2 className="mt-2 font-serif text-xl leading-snug tracking-tight">
                <Link href={articleHref(article)} className="library-link hover:text-helios-dark/70">
                  {article.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-helios-dark/70">{article.description}</p>
              <p className="mt-4 border-t border-helios-dark/10 pt-3 text-xs">
                <Link
                  href={articleHref(article)}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 text-helios-dark/80 transition hover:text-helios-dark"
                >
                  <span className="library-link">Read the page</span>
                  <span aria-hidden className="transition group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          <Link
            href="/library/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
          >
            All sections
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
