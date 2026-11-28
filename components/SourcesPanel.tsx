import type { EvidenceItem, EvidenceSource } from "@/lib/tool-evidence";

// The same panel the calculator page carries: what the model assumes on the
// left, and the documents behind it on the right, each with the day it was read.
export default function SourcesPanel({
  id,
  assumptions,
  sources,
}: {
  id: string;
  assumptions: EvidenceItem[];
  sources: EvidenceSource[];
}) {
  return (
    <section aria-labelledby={id} className="border-t border-helios-dark/10 bg-helios-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 id={id} className="font-serif text-2xl tracking-tight sm:text-3xl">
          What the numbers assume
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-helios-dark/70">
          Anything described as a model assumption is our own input, chosen to be defensible rather
          than flattering. Where a figure comes from a document, the document is in Sources with the
          day it was read.
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <ul className="space-y-3 text-sm leading-relaxed text-helios-dark/70">
            {assumptions.map((item) => (
              <li key={item.label}>
                <span className="font-medium text-helios-dark">{item.label}:</span> {item.text}
              </li>
            ))}
          </ul>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              Sources
            </h3>
            <ul className="mt-3 space-y-3">
              {sources.map((source) => (
                <li key={source.url} className="border-b border-helios-dark/10 pb-3 last:border-0">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm font-medium"
                  >
                    {source.label}
                  </a>
                  {source.detail && (
                    <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">
                      {source.detail}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-helios-dark/60">
                    {source.published ? `${source.published}, ` : ""}
                    {source.read}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
