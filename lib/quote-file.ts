// Reading a quote from a file, in the browser.
//
// The quote checker has no server: the site is a static export, and the promise
// on the page is that nothing is uploaded. So the file is read with the File
// API and, for PDFs, with pdf.js running from a worker served out of /public.
//
// The worker is a copy of node_modules/pdfjs-dist/build/pdf.worker.min.mjs. If
// pdfjs-dist is upgraded, re-copy that file to public/pdf.worker.min.mjs, or the
// version check inside pdf.js will refuse to run it.

export const MAX_FILE_BYTES = 15 * 1024 * 1024;
export const MAX_PDF_PAGES = 40;
export const MAX_TEXT_CHARS = 120_000;

export const ACCEPTED_FILE_TYPES =
  ".pdf,.txt,.md,.csv,application/pdf,text/plain,text/markdown,text/csv";

export type QuoteFileResult = {
  text: string;
  kind: "text" | "pdf";
  pages?: number;
  words: number;
  /** Set when the file was readable but something about the extraction is worth saying. */
  warning?: string;
};

export class QuoteFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuoteFileError";
  }
}

const TEXT_EXTENSIONS = [".txt", ".md", ".csv", ".text", ".tsv"];

function extensionOf(name: string): string {
  const index = name.lastIndexOf(".");
  return index === -1 ? "" : name.slice(index).toLowerCase();
}

function countWords(text: string): number {
  return (text.match(/\S+/g) ?? []).length;
}

function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function looksLikeGarbage(text: string): boolean {
  if (!text) return false;
  // Private-use characters and replacement glyphs are what a PDF produces when
  // its font encoding cannot be mapped back to Unicode.
  const suspicious = (text.match(/[\uE000-\uF8FF\uFFFD]/g) ?? []).length;
  return suspicious / text.length > 0.15;
}

async function readPdf(file: File): Promise<QuoteFileResult> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  let doc: Awaited<ReturnType<typeof pdfjs.getDocument>["promise"]> | undefined;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      isEvalSupported: false,
      useSystemFonts: true,
    }).promise;

    const pageCount = doc.numPages;
    const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES);
    const parts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pagesToRead; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      const content = await page.getTextContent();
      let pageText = "";
      for (const item of content.items as Array<{ str?: string; hasEOL?: boolean }>) {
        if (typeof item.str !== "string") continue;
        pageText += item.str;
        if (item.hasEOL) pageText += "\n";
        else if (!item.str.endsWith(" ")) pageText += " ";
      }
      parts.push(pageText);
      page.cleanup();
    }

    let text = tidy(parts.join("\n\n"));
    const warnings: string[] = [];

    if (text.length > MAX_TEXT_CHARS) {
      text = text.slice(0, MAX_TEXT_CHARS);
      warnings.push("The file is long, so only the first part was read.");
    }
    if (pageCount > pagesToRead) {
      warnings.push(`Only the first ${pagesToRead} of ${pageCount} pages were read.`);
    }

    if (countWords(text) < 5) {
      throw new QuoteFileError(
        "This PDF has no readable text. It is probably a scan or a photo of a page, so there is nothing to check. Ask the installer for the PDF version, or paste the text yourself.",
      );
    }
    if (looksLikeGarbage(text)) {
      throw new QuoteFileError(
        "The text in this PDF could not be decoded, because its fonts do not carry a readable character map. Paste the text from the document instead.",
      );
    }

    return {
      text,
      kind: "pdf",
      pages: pageCount,
      words: countWords(text),
      warning: warnings.length > 0 ? warnings.join(" ") : undefined,
    };
  } catch (error) {
    if (error instanceof QuoteFileError) throw error;
    const name = (error as { name?: string })?.name;
    if (name === "PasswordException") {
      throw new QuoteFileError(
        "This PDF is password protected, so it cannot be read here. Open it, remove the password, and try again.",
      );
    }
    if (name === "InvalidPDFException") {
      throw new QuoteFileError("This file is not a valid PDF, or it is damaged.");
    }
    throw new QuoteFileError("The PDF could not be read in this browser. Try a text version, or paste the text.");
  } finally {
    await doc?.destroy();
  }
}

export async function readQuoteFile(file: File): Promise<QuoteFileResult> {
  if (file.size === 0) {
    throw new QuoteFileError("That file is empty.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new QuoteFileError("That file is larger than 15 MB. Try exporting just the quote pages.");
  }

  const extension = extensionOf(file.name);
  const isPdf = file.type === "application/pdf" || extension === ".pdf";
  const isText =
    file.type.startsWith("text/") || TEXT_EXTENSIONS.includes(extension) || file.type === "application/csv";

  if (isPdf) return readPdf(file);

  if (isText) {
    const raw = await file.text();
    const text = tidy(raw);
    if (countWords(text) < 5) {
      throw new QuoteFileError("That file has almost no text in it to check.");
    }
    return textResult(text);
  }

  throw new QuoteFileError(
    "That file type is not supported here. Add a PDF, TXT, MD or CSV file, or paste the text.",
  );
}

function textResult(text: string): QuoteFileResult {
  const words = countWords(text);
  return {
    text,
    kind: "text",
    words,
    warning: words < 40 ? "Very little text was found. Add the rest of the quote if you have it." : undefined,
  };
}
