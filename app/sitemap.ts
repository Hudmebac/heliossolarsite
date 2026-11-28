import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { ARTICLES, SECTIONS, articleHref } from "@/lib/library";

// output: "export" already emits this route statically. The explicit
// force-static flag trips a known Next 14 dev-only false error.

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/quote-checker/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/roof-designer/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/solar-calculator/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/ecosystem/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/library/`, changeFrequency: "monthly", priority: 0.8 },
    ...SECTIONS.map((section) => ({
      url: `${SITE_URL}/library/${section.id}/`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...ARTICLES.map((article) => ({
      url: `${SITE_URL}${articleHref(article)}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      lastModified: article.updated,
    })),
    { url: `${SITE_URL}/support/`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms/`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
