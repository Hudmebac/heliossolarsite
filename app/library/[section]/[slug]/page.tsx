import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import {
  ARTICLES,
  articleBySlug,
  articleHref,
  relatedArticles,
  sectionById,
  type Article,
  type Block,
} from "@/lib/library";

// No route segment config here: under output: export every path is generated at
// build time anyway, and dynamicParams trips a known Next 14 dev-only false error.

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ section: article.section, slug: article.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { section: string; slug: string };
}): Metadata {
  const article = articleBySlug(params.section, params.slug);
  if (!article) return {};
  return {
    title: `${article.title} - Helios Library`,
    description: article.description,
    alternates: { canonical: articleHref(article) },
    openGraph: {
      title: article.title,
      description: article.description,
      url: articleHref(article),
      type: "article",
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
  };
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h":
      return (
        <h2 className="mt-10 font-serif text-xl tracking-tight sm:text-2xl">{block.text}</h2>
      );
    case "p":
      return <p className="mt-4 leading-relaxed text-helios-dark/80">{block.text}</p>;
    case "list":
      return (
        <ul className="mt-4 space-y-2.5 leading-relaxed text-helios-dark/80">
          {block.items.map((item) => (
            <li key={item} className="relative pl-5">
              <span
                aria-hidden
                className="absolute left-0 top-[0.65em] h-1.5 w-1.5 rounded-full bg-helios-gold"
              />
              {item}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="mt-5 overflow-x-auto border border-helios-dark/10 bg-helios-surface">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-helios-dark/10">
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-helios-dark/5 last:border-0">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`px-3 py-2 align-top ${
                        cellIndex === 0 ? "font-medium text-helios-dark" : "text-helios-dark/75"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "links":
      return (
        <ul className="mt-5 divide-y divide-helios-dark/10 border-y border-helios-dark/10">
          {block.items.map((item) => (
            <li key={item.url} className="py-3">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="library-link text-sm font-medium"
              >
                {item.label}{" "}
                <span aria-hidden className="inline-block text-xs">
                  ↗
                </span>
              </a>
              {item.note && (
                <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">{item.note}</p>
              )}
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <aside className="mt-8 border-l-2 border-helios-gold bg-helios-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            {block.title}
          </p>
          <p className="mt-2 leading-relaxed text-helios-dark/80">{block.text}</p>
        </aside>
      );
  }
}

function ArticleBody({ article }: { article: Article }) {
  const section = sectionById(article.section);
  const related = relatedArticles(article);

  return (
    <>
      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-xs text-helios-dark/60">
            <Link href="/library/" className="library-link">
              Library
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <Link href={`/library/${article.section}/`} className="library-link">
              {section?.label ?? article.section}
            </Link>
          </nav>
          <h1 className="mt-5 break-words font-serif text-[1.9rem] leading-[1.15] tracking-tight sm:text-4xl sm:leading-[1.12]">
            {article.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-helios-dark/70">{article.description}</p>
          <p className="mt-6 text-[10px] uppercase tracking-wider text-helios-dark/60">
            Updated 28 November 2026 · {article.readMinutes} min read
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        {article.blocks.map((block, index) => (
          <BlockView key={index} block={block} />
        ))}

        {article.sources && article.sources.length > 0 && (
          <section aria-labelledby="sources" className="mt-12 border-t border-helios-dark/10 pt-6">
            <h2
              id="sources"
              className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
            >
              Sources
            </h2>
            <ul className="mt-3 space-y-3">
              {article.sources.map((source) => (
                <li key={source.url} className="border-b border-helios-dark/10 pb-3 last:border-0">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="library-link text-sm font-medium"
                  >
                    {source.label}{" "}
                    <span aria-hidden className="inline-block text-xs">
                      ↗
                    </span>
                  </a>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-helios-dark/60">
                    {source.read}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {article.tool && (
          <section
            aria-labelledby="article-tool"
            className="mt-10 border border-helios-dark/10 bg-helios-dark p-6 text-helios-slate"
          >
            <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-slate/60">
              Test it
            </p>
            <h2 id="article-tool" className="mt-2 font-serif text-xl tracking-tight">
              Put this page through the arithmetic.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-helios-slate/70">
              Every tool on Helios runs the same model, with the assumptions printed beside the result.
            </p>
            <Link
              href={article.tool.href}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-helios-gold px-5 text-sm text-helios-gold transition hover:bg-helios-gold hover:text-helios-dark"
            >
              {article.tool.label}
            </Link>
          </section>
        )}

        <p className="mt-8 text-xs leading-relaxed text-helios-dark/60">
          This page explains how the technology works. It is not financial or installation advice, and
          it is not a quote. Check current figures with your supplier and installer.
        </p>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-10 border-t border-helios-dark/10 pt-6">
            <h2 id="related" className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              Read next
            </h2>
            <ul className="mt-3 space-y-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={articleHref(item)}
                    className="group flex min-h-[44px] items-center justify-between gap-3 text-sm text-helios-dark/80 transition hover:text-helios-dark"
                  >
                    <span className="library-link">{item.title}</span>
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
          </section>
        )}

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href={`/library/${article.section}/`}
            className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
          >
            More in {section?.label ?? "the library"}
          </Link>
          <Link
            href="/library/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-5 text-sm transition hover:border-helios-gold"
          >
            All sections
          </Link>
        </div>
      </article>
    </>
  );
}

export default function ArticlePage({ params }: { params: { section: string; slug: string } }) {
  const article = articleBySlug(params.section, params.slug);
  if (!article) notFound();

  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />
      <ArticleBody article={article} />
      <Footer />
    </main>
  );
}
