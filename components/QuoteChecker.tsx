"use client";

import { useId, useMemo, useState } from "react";
import { checkQuote, SAMPLE_QUOTE, type QuoteResult, type Severity } from "@/lib/quote-rules";
import { ACCEPTED_FILE_TYPES, MAX_FILE_BYTES, QuoteFileError, readQuoteFile } from "@/lib/quote-file";

type FileState =
  | { status: "idle" }
  | { status: "reading"; name: string }
  | { status: "done"; name: string; detail: string; warning?: string }
  | { status: "error"; name: string; message: string };

const MAX_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024));

const severityStyle: Record<Severity, string> = {
  high: "border-red-600/25 bg-red-600/5",
  medium: "border-helios-gold/50 bg-helios-gold/5",
  low: "border-helios-dark/15 bg-helios-dark/[0.02]",
};

const severityChip: Record<Severity, string> = {
  high: "bg-red-600/10 text-red-800 border-red-600/25",
  medium: "bg-helios-gold/20 text-helios-accentText border-helios-gold/50",
  low: "bg-helios-dark/5 text-helios-dark/70 border-helios-dark/15",
};

function ScoreDial({ score }: { score: number }) {
  const colour =
    score >= 75 ? "var(--helios-good)" : score >= 45 ? "var(--helios-warn)" : "var(--helios-bad)";
  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
      <div
        className="grid h-24 w-24 shrink-0 place-items-center rounded-full"
        style={{
          background: `conic-gradient(${colour} ${score * 3.6}deg, rgb(var(--helios-ink) / 0.08) 0)`,
        }}
        role="img"
        aria-label={`Evidence score ${score} out of 100`}
      >
        <div className="grid h-[76px] w-[76px] place-items-center rounded-full bg-helios-slate">
          <span aria-hidden className="font-serif text-2xl">
            {score}
          </span>
        </div>
      </div>
      <div className="max-w-prose">
        <h3 className="text-sm font-medium">Evidence score</h3>
        <p className="mt-1 text-sm leading-relaxed text-helios-dark/70">
          {score >= 75
            ? "Mostly defensible. Check the flagged wording before you sign."
            : score >= 45
              ? "Significant gaps. This quote cannot be compared with another as it stands."
              : "Written to persuade, not to be checked. Ask for it again in writing."}
        </p>
      </div>
    </div>
  );
}

export default function QuoteChecker() {
  const id = useId();
  const textareaId = `${id}-quote`;
  const noteId = `${id}-note`;
  const fileId = `${id}-file`;
  const fileHeadingId = `${id}-file-heading`;
  const fileHintId = `${id}-file-hint`;
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fileState, setFileState] = useState<FileState>({ status: "idle" });
  const [dragging, setDragging] = useState(false);
  const result: QuoteResult = useMemo(() => checkQuote(text), [text]);

  async function handleFile(next: File | undefined | null) {
    if (!next) return;
    setFileState({ status: "reading", name: next.name });
    try {
      const read = await readQuoteFile(next);
      setText(read.text);
      setSubmitted(true);
      const detail =
        read.kind === "pdf"
          ? `Read ${read.pages} ${read.pages === 1 ? "page" : "pages"}, ${read.words.toLocaleString()} words.`
          : `Read ${read.words.toLocaleString()} words.`;
      setFileState({ status: "done", name: next.name, detail, warning: read.warning });
    } catch (error) {
      const message =
        error instanceof QuoteFileError
          ? error.message
          : "That file could not be read in this browser. Paste the text instead.";
      setFileState({ status: "error", name: next.name, message });
    }
  }

  const groups = useMemo(() => {
    const high = result.hits.filter((h) => h.severity === "high");
    const medium = result.hits.filter((h) => h.severity === "medium");
    const low = result.hits.filter((h) => h.severity === "low");
    return { high, medium, low };
  }, [result]);

  const tooShort = text.trim().length < 40;

  const status = !submitted
    ? ""
    : result.empty
      ? "That quote is too short to check."
      : `Result ready. Evidence score ${result.score} out of 100. ${groups.high.length} serious, ${groups.medium.length} worth asking about, ${groups.low.length} minor.`;

  return (
    <div>
      <div className="border border-helios-dark/10 bg-helios-surface">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-helios-dark/10 px-4 py-2 sm:px-5 sm:py-3">
          <label
            htmlFor={textareaId}
            className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
          >
            Paste the quote text
          </label>
          <button
            type="button"
            onClick={() => {
              setText(SAMPLE_QUOTE);
              setSubmitted(true);
              setFileState({ status: "idle" });
            }}
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-helios-dark/70 underline decoration-helios-gold underline-offset-4 hover:text-helios-dark sm:min-h-0 sm:py-1"
          >
            Load an example quote
          </button>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFile(event.dataTransfer.files?.[0]);
          }}
          className={`border-b px-4 py-4 transition-colors sm:px-5 ${
            dragging
              ? "border-helios-gold bg-helios-gold/10"
              : "border-helios-dark/10 bg-helios-dark/[0.02]"
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div>
              <p
                id={fileHeadingId}
                className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
              >
                Add the quote as a file
              </p>
              <p id={fileHintId} className="mt-1 text-xs leading-relaxed text-helios-dark/60">
                PDF, TXT, MD or CSV, up to {MAX_MB} MB. Drop it here or choose a file. It is read in
                this tab and never uploaded.
              </p>
            </div>
            <label
              htmlFor={fileId}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-helios-dark/20 bg-helios-surface px-5 text-sm transition hover:border-helios-gold"
            >
              Choose a file
            </label>
            <input
              id={fileId}
              type="file"
              accept={ACCEPTED_FILE_TYPES}
              aria-labelledby={fileHeadingId}
              aria-describedby={fileHintId}
              onChange={(event) => {
                const chosen = event.currentTarget.files?.[0];
                // Reset so choosing the same file twice fires again.
                event.currentTarget.value = "";
                void handleFile(chosen);
              }}
              className="sr-only"
            />
          </div>

          {fileState.status !== "idle" && (
            <p
              role={fileState.status === "error" ? "alert" : "status"}
              aria-live={fileState.status === "error" ? "assertive" : "polite"}
              className={`mt-3 break-words text-xs leading-relaxed ${
                fileState.status === "error"
                  ? "text-red-800"
                  : fileState.status === "done"
                    ? "text-emerald-800"
                    : "text-helios-dark/70"
              }`}
            >
              {fileState.status === "reading" && `Reading ${fileState.name}…`}
              {fileState.status === "done" &&
                `${fileState.detail} ${fileState.name} replaced the text below. Check the wording, and edit it if the extraction missed anything.`}
              {fileState.status === "error" && `${fileState.name}: ${fileState.message}`}
            </p>
          )}

          {fileState.status === "done" && fileState.warning && (
            <p className="mt-2 break-words text-xs leading-relaxed text-helios-accentText">
              {fileState.warning}
            </p>
          )}
        </div>

        <textarea
          id={textareaId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={12}
          spellCheck={false}
          autoComplete="off"
          aria-describedby={noteId}
          placeholder="Paste the whole quote - including the savings claims, the price and the small print. The more it contains, the more the checker can test."
          className="min-h-[200px] w-full resize-y bg-helios-surface px-4 py-4 text-base leading-relaxed text-helios-dark outline-none placeholder:text-helios-dark/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:px-5 sm:font-mono sm:text-[13px]"
        />

        <div className="border-t border-helios-dark/10 px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <p id={noteId} className="text-xs leading-relaxed text-helios-dark/60 sm:max-w-sm">
              Runs entirely in your browser. Nothing is uploaded, stored or sent anywhere, including
              a file you add. Paste or read at least a few sentences - about 40 characters - before
              checking.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={tooShort}
              aria-describedby={noteId}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-helios-dark px-6 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:py-2.5"
            >
              Check this quote
            </button>
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      {submitted && result.empty && (
        <p role="alert" className="mt-6 text-sm leading-relaxed text-helios-dark/70">
          That is too short to check. Paste at least a few sentences - the savings paragraph, the price
          and the assumptions are the useful parts.
        </p>
      )}

      {submitted && !result.empty && (
        <div className="mt-10">
          <h2 className="sr-only">Result of this quote check</h2>

          <div className="border border-helios-dark/10 bg-helios-surface p-5 sm:p-6">
            <ScoreDial score={result.score} />
            <div className="mt-6 flex flex-wrap gap-2 text-xs sm:gap-3">
              <span className="rounded-full border border-red-600/25 bg-red-600/10 px-3 py-1 text-red-800">
                {groups.high.length} serious
              </span>
              <span className="rounded-full border border-helios-gold/50 bg-helios-gold/15 px-3 py-1 text-helios-accentText">
                {groups.medium.length} worth asking about
              </span>
              <span className="rounded-full border border-helios-dark/15 bg-helios-dark/5 px-3 py-1 text-helios-dark/70">
                {groups.low.length} minor
              </span>
            </div>
          </div>

          {/* Assumption checklist */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
                Stated in the quote
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {result.present.length === 0 && <li className="text-helios-dark/60">Nothing yet.</li>}
                {result.present.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span className="break-words text-helios-dark/75">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
                Missing - ask before signing
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {result.missing.length === 0 && (
                  <li className="text-helios-dark/60">Nothing structural missing. Unusual - verify it anyway.</li>
                )}
                {result.missing.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                    <span className="break-words text-helios-dark/75">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Findings */}
          <div className="mt-10 space-y-4">
            {result.hits.map((hit, index) => (
              <article key={`${hit.ruleId}-${index}`} className={`border p-4 sm:p-5 ${severityStyle[hit.severity]}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${severityChip[hit.severity]}`}
                  >
                    <span className="sr-only">Severity: </span>
                    {hit.severity}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                    {hit.category} · {hit.ruleId}
                  </span>
                </div>

                <h3 className="mt-3 break-words font-serif text-lg leading-snug">{hit.title}</h3>

                {hit.excerpt && (
                  <blockquote className="mt-3 break-words border-l-2 border-helios-dark/20 pl-3 text-sm italic leading-relaxed text-helios-dark/70">
                    “{hit.excerpt}”
                  </blockquote>
                )}

                <p className="mt-3 break-words text-sm leading-relaxed text-helios-dark/70">{hit.why}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-[1.6fr_1fr]">
                  <div className="border border-helios-dark/10 bg-helios-surface p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-helios-gold">
                      Ask them
                    </p>
                    <p className="mt-1 break-words text-sm leading-relaxed text-helios-dark/80">{hit.ask}</p>
                  </div>
                  <div className="border border-helios-dark/10 bg-helios-surface p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Evidence basis
                    </p>
                    <p className="mt-1 break-words text-xs leading-relaxed text-helios-dark/70">{hit.evidence}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {result.hits.length === 0 && (
            <div className="mt-8 border border-emerald-600/25 bg-emerald-600/5 p-5 text-sm leading-relaxed text-helios-dark/75">
              Nothing tripped the rules. That means the quote is written to be checked - not that the
              product, the price or the installer are good. Those are separate questions.
            </div>
          )}

          <p className="mt-10 max-w-prose text-xs leading-relaxed text-helios-dark/60">
            This checker tests the wording and internal arithmetic of a quote. It does not price a
            system, judge a product or certify an installer, and it is not advice. Where it flags a
            missing assumption, only the installer can supply it - in writing.
          </p>
        </div>
      )}
    </div>
  );
}
