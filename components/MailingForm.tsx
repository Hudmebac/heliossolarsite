"use client";

import { useId, useState, type FormEvent } from "react";

// Netlify Forms owns this pipeline: the markup below is detected at deploy
// time, submissions are stored in the site's Netlify account and a
// notification goes to the address set under Forms in the dashboard. Nothing
// is posted to a third-party form service and no API key is needed.
const FORM_NAME = "mailing-list";
const CONTACT_EMAIL = "heliosheggie@gmail.com";

type Status = "idle" | "sending" | "sent" | "error";

// Netlify Forms exist only on the deployed Netlify site. Local dev and the
// Freebuff preview serve the same markup from a plain server, which answers a
// POST with the page itself, so a signup there can never be stored. Saying so
// is kinder than telling someone to try again when retrying cannot work.
function isPreviewCopy() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".freebuff.site") ||
    host.endsWith(".local")
  );
}

type Props = {
  // Where the signup came from, stored with the submission so list sources
  // can be told apart later.
  source?: string;
  // Extra classes for the form element, used to fit it into a card or a footer.
  className?: string;
};

export default function MailingForm({ source = "site", className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState(`mailto:${CONTACT_EMAIL}`);
  const [previewOnly, setPreviewOnly] = useState(false);

  const emailId = `mailing-email-${uid}`;
  const nameId = `mailing-name-${uid}`;
  const postcodeId = `mailing-postcode-${uid}`;
  const statusId = `mailing-status-${uid}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setNotice("Enter an email address, for example you@example.com.");
      return;
    }

    setFallback(
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        "Mailing list signup",
      )}&body=${encodeURIComponent(`Please add ${email} to the Helios Intel mailing list.`)}`,
    );

    if (isPreviewCopy()) {
      setPreviewOnly(true);
      setStatus("error");
      setNotice(
        "This preview copy cannot store signups. Join on the live site, or email us and we will add you by hand.",
      );
      return;
    }

    setStatus("sending");
    setNotice("");
    try {
      const body = new URLSearchParams();
      for (const [key, value] of Array.from(data.entries())) body.append(key, String(value));
      body.set("form-name", FORM_NAME);

      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      // A static host or the dev server can answer a POST with the page itself
      // and a 200. Netlify Forms is the only thing that should count as a
      // signup, so require Netlify's response headers as well as a 200.
      const fromNetlify =
        /netlify/i.test(response.headers.get("server") ?? "") ||
        response.headers.has("x-nf-request-id");
      if (!response.ok || !fromNetlify) throw new Error(`not handled ${response.status}`);

      setStatus("sent");
      setNotice("Thanks. You are now on the mailing list.");
      form.reset();
    } catch {
      setStatus("error");
      setNotice("That did not send. Try again, or email us and we will add you by hand.");
    }
  }

  return (
    <form
      name={FORM_NAME}
      method="POST"
      action="/"
      data-netlify="true"
      {...{ "netlify-honeypot": "bot-field" }}
      onSubmit={handleSubmit}
      className={`space-y-2 ${className}`}
    >
      <input type="hidden" name="form-name" value={FORM_NAME} />
      <input type="hidden" name="source" value={source} />

      {/* Netlify drops any submission that fills this. Hidden from people. */}
      <p hidden>
        <label>
          Do not fill this out if you are human
          <input name="bot-field" />
        </label>
      </p>

      <div>
        <label htmlFor={emailId} className="block text-xs text-helios-dark/70">
          Email
        </label>
        <input
          id={emailId}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-describedby={statusId}
          aria-invalid={status === "error" ? true : undefined}
          className="h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none placeholder:text-helios-dark/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={nameId} className="block text-xs text-helios-dark/70">
            Name (optional)
          </label>
          <input
            id={nameId}
            type="text"
            name="name"
            autoComplete="name"
            className="h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor={postcodeId} className="block text-xs text-helios-dark/70">
            Postcode (optional)
          </label>
          <input
            id={postcodeId}
            type="text"
            name="postcode"
            autoComplete="postal-code"
            className="h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-helios-dark px-5 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Joining..." : "Join the list"}
      </button>

      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`min-h-[1rem] text-xs leading-relaxed ${
          status === "sent" ? "text-emerald-800" : "text-helios-dark/60"
        }`}
      >
        {status === "sending" ? "Sending your address..." : status === "sent" ? notice : ""}
      </p>
      {status === "error" && (
        <div role="alert" className="border border-helios-dark/15 bg-helios-surface p-3">
          <p className="text-xs leading-relaxed text-red-800">{notice}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {previewOnly && (
              <a
                href="https://heliosuk.netlify.app/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-helios-dark px-4 text-xs font-medium text-helios-slate hover:bg-helios-dark/90"
              >
                Join on the live site
              </a>
            )}
            <a
              href={fallback}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-helios-dark/25 px-4 text-xs font-medium text-helios-dark hover:bg-helios-dark/5"
            >
              Email us instead
            </a>
          </div>
        </div>
      )}
    </form>
  );
}
