// Checks every external data source the site cites.
//
// The site's rule is that no figure appears without a document behind it and a
// day it was read. That rule is only worth anything if the documents still
// resolve, so this script collects every URL the published copy can link to and
// asks each one for a response.
//
// It reads the same modules the pages render from, rather than a list kept
// beside them, so a source added to the library or to an evidence panel is
// checked without anyone remembering to register it here.
//
// Run: bun scripts/check-sources.ts
//
// Exit code 1 means at least one source is broken or unreachable. A site that
// refuses automated requests (403, 429, a bot wall) is reported as blocked and
// does not fail the run, because a block is not evidence that the page is gone;
// a human should open those and confirm.

import { ARTICLES } from "../lib/library";
import { GRANTS } from "../lib/solar-calculator";
import { OFGEM_TDCV_URL } from "../lib/energy";
import * as evidence from "../lib/tool-evidence";

type Found = { url: string; label: string; where: string; read?: string };

const found: Found[] = [];

function add(url: string, label: string, where: string, read?: string) {
  if (!url) return;
  found.push({ url, label, where, read });
}

// ---------- the three evidence panels ----------

for (const [name, value] of Object.entries(evidence)) {
  if (!Array.isArray(value)) continue;
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const source = item as { url?: unknown; label?: unknown; read?: unknown };
    if (typeof source.url !== "string") continue;
    add(
      source.url,
      typeof source.label === "string" ? source.label : name,
      `tool-evidence ${name}`,
      typeof source.read === "string" ? source.read : undefined,
    );
  }
}

// ---------- the library ----------

for (const article of ARTICLES) {
  for (const source of article.sources ?? []) {
    add(source.url, source.label, `library ${article.slug}`, source.read);
  }
  for (const block of article.blocks) {
    if (block.type !== "links") continue;
    for (const item of block.items) {
      add(item.url, item.label, `library ${article.slug} links`);
    }
  }
}

// ---------- grants and the household consumption reference ----------

for (const grant of GRANTS) {
  add(grant.url, grant.name, "solar-calculator grants");
}
add(OFGEM_TDCV_URL, "Ofgem, review of typical domestic consumption values", "energy");

// ---------- dedupe ----------

const unique = new Map<string, Found>();
for (const entry of found) {
  const existing = unique.get(entry.url);
  if (existing) {
    if (!existing.where.includes(entry.where)) existing.where += `, ${entry.where}`;
    existing.read = existing.read ?? entry.read;
    continue;
  }
  unique.set(entry.url, { ...entry });
}

const sources = [...unique.values()].sort((a, b) => a.url.localeCompare(b.url));

// ---------- fetch ----------

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 HeliosSourceCheck/1.0";

type Result = {
  url: string;
  status: number | null;
  note: string;
  verdict: "ok" | "blocked" | "failed";
};

async function probe(url: string): Promise<Result> {
  const attempt = async (): Promise<Result> => {
    const response = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": UA, accept: "text/html,application/pdf,*/*" },
      signal: AbortSignal.timeout(25_000),
    });
    const status = response.status;
    // Read and discard a little so the connection closes cleanly.
    try {
      await response.body?.cancel();
    } catch {
      /* nothing to release */
    }
    if (status >= 200 && status < 400) return { url, status, note: "ok", verdict: "ok" };
    if (status === 403 || status === 429 || status === 401 || status === 406) {
      return { url, status, note: "refused automated request, open it by hand", verdict: "blocked" };
    }
    return { url, status, note: `HTTP ${status}`, verdict: "failed" };
  };

  try {
    const first = await attempt();
    if (first.verdict !== "failed" || first.status === null) return first;
    // One retry: 5xx and rate limits are often transient.
    if (first.status >= 500 || first.status === 408) {
      await new Promise((resolve) => setTimeout(resolve, 2_000));
      return await attempt();
    }
    return first;
  } catch (error) {
    return {
      url,
      status: null,
      note: error instanceof Error ? `${error.name}: ${error.message}` : "unreachable",
      verdict: "failed",
    };
  }
}

const results: Result[] = [];
const concurrency = 6;
for (let i = 0; i < sources.length; i += concurrency) {
  const batch = sources.slice(i, i + concurrency);
  results.push(...(await Promise.all(batch.map((entry) => probe(entry.url)))));
}

// ---------- report ----------

const byUrl = new Map(results.map((result) => [result.url, result]));
const failed = results.filter((result) => result.verdict === "failed");
const blocked = results.filter((result) => result.verdict === "blocked");

const pad = (text: string, width: number) => text.padEnd(width).slice(0, width);

console.log(`Checked ${sources.length} distinct sources.\n`);
for (const source of sources) {
  const result = byUrl.get(source.url)!;
  const mark = result.verdict === "ok" ? "ok   " : result.verdict === "blocked" ? "block" : "FAIL ";
  console.log(`${mark} ${pad(result.status === null ? "-" : String(result.status), 4)} ${source.label}`);
  console.log(`      ${source.url}`);
  if (result.verdict !== "ok") console.log(`      ${result.note} (${source.where})`);
}

// A source the page quotes must carry the day it was read.
const undated = sources.filter(
  (source) =>
    !source.read &&
    (source.where.startsWith("tool-evidence") ||
      (source.where.startsWith("library") && !source.where.includes(" links"))),
);
if (undated.length > 0) {
  console.log(`\nSources with no read date:`);
  for (const source of undated) console.log(`  ${source.label} - ${source.where}`);
}

console.log(
  `\n${results.length - failed.length - blocked.length} ok, ${blocked.length} blocked, ${failed.length} broken.`,
);
if (blocked.length > 0) {
  console.log("Blocked sources could not be verified automatically; open them once by hand.");
}
if (failed.length > 0 || undated.length > 0) process.exit(1);
