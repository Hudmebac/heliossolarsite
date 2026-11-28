"use client";

import { useState, type FormEvent } from "react";
import { SITE_URL } from "@/lib/site";

type MailStatus = "idle" | "sending" | "sent" | "error";

export default function Footer() {
  const [status, setStatus] = useState<MailStatus>("idle");
  const [notice, setNotice] = useState("");

  // The form still posts natively without JavaScript. With JavaScript it goes
  // to FormSubmit's JSON endpoint so the result can be announced in place
  // instead of replacing the page with a thank-you screen.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const name = String(data.get("name") ?? "").trim();
    const postcode = String(data.get("postcode") ?? "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setNotice("Enter an email address, for example you@example.com.");
      return;
    }

    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("https://formsubmit.co/ajax/heliosheggie@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email,
          ...(name ? { name } : {}),
          ...(postcode ? { postcode } : {}),
          _subject: "New Helios mailing list signup",
        }),
      });
      const payload = (await response.json().catch(() => null)) as { success?: string } | null;
      if (!response.ok || payload?.success === "false") throw new Error("rejected");
      setStatus("sent");
      setNotice("Thanks. You are on the list, and you can leave with one click.");
      form.reset();
    } catch {
      setStatus("error");
      setNotice("That did not send. Check your connection, or email heliosheggie@gmail.com.");
    }
  }

  return (
    <footer className="border-t border-helios-dark/10 bg-helios-surface">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <img
          src="/brand/helios-logo.png"
          alt="Helios"
          width={148}
          height={117}
          className="mx-auto h-auto w-[132px] sm:w-[148px]"
        />

        <blockquote className="mx-auto mt-8 max-w-2xl text-center font-serif text-2xl leading-snug tracking-tight sm:text-3xl">
          “We don’t sell panels. We don’t take commissions.
          <span className="text-helios-dark/55"> We provide the truth.</span>”
        </blockquote>

        <div className="mx-auto mt-12 h-px w-16 bg-helios-gold" />

        <section
          id="mailing"
          aria-labelledby="mailing-heading"
          className="mt-12 grid gap-6 border-t border-helios-dark/10 pt-10 sm:grid-cols-2 sm:gap-10"
        >
          <div>
            <h2
              id="mailing-heading"
              className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
            >
              Mailing list
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-helios-dark/70">
              Occasional updates when a tool changes or a grant deadline moves. No sales, no installer
              referrals, and one click to leave.
            </p>
          </div>

          <form
            action="https://formsubmit.co/heliosheggie@gmail.com"
            method="POST"
            onSubmit={handleSubmit}
            className="space-y-2"
          >
            <input type="hidden" name="_subject" value="New Helios mailing list signup" />
            <input type="hidden" name="_captcha" value="false" />
            <input type="hidden" name="_next" value={`${SITE_URL}/`} />

            <label htmlFor="mailing-email" className="block text-xs text-helios-dark/70">
              Email
            </label>
            <input
              id="mailing-email"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              aria-describedby="mailing-status"
              aria-invalid={status === "error" ? true : undefined}
              className="h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none placeholder:text-helios-dark/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
            />

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="mailing-name" className="block text-xs text-helios-dark/70">
                  Name (optional)
                </label>
                <input
                  id="mailing-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  className="h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="mailing-postcode" className="block text-xs text-helios-dark/70">
                  Postcode (optional)
                </label>
                <input
                  id="mailing-postcode"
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
              id="mailing-status"
              role="status"
              aria-live="polite"
              className={`min-h-[1rem] text-xs leading-relaxed ${
                status === "sent" ? "text-emerald-800" : "text-helios-dark/60"
              }`}
            >
              {status === "sending" ? "Sending your address..." : status === "sent" ? notice : ""}
            </p>
            {status === "error" && (
              <p role="alert" className="text-xs leading-relaxed text-red-800">
                {notice}
              </p>
            )}
            <p className="text-xs text-helios-dark/60">
              We use it to send updates only. See the{" "}
              <a href="/privacy/" className="link-underline">
                privacy policy
              </a>
              .
            </p>
          </form>
        </section>

        <nav
          aria-label="Footer"
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-helios-dark/70"
        >
          <a href="/#ethos" className="link-underline">
            Ethos
          </a>
          <a href="/#method" className="link-underline">
            Method
          </a>
          <a href="/roof-designer/" className="link-underline">
            Roof designer
          </a>
          <a href="/solar-calculator/" className="link-underline">
            Solar calculator
          </a>
          <a href="/ecosystem/" className="link-underline">
            Ecosystem simulator
          </a>
          <a href="/quote-checker/" className="link-underline">
            Quote checker
          </a>
          <a href="/library/" className="link-underline">
            Library
          </a>
          <a href="/privacy/" className="link-underline">
            Privacy
          </a>
          <a href="/terms/" className="link-underline">
            Terms
          </a>
        </nav>

        <div className="mt-10 grid gap-6 border-t border-helios-dark/10 pt-8 text-xs text-helios-dark/60 sm:grid-cols-2">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              Contact
            </h2>
            <ul className="mt-2 space-y-1">
              <li>
                <a href="mailto:heliosheggie@gmail.com" className="link-underline">
                  heliosheggie@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/profile.php?id=61574386582215"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </div>
          <p className="text-center leading-relaxed sm:text-right">
            Research, not financial or installation advice. Verify current figures with your supplier and
            installer.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs text-helios-dark/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Helios. Independent energy intelligence, United Kingdom.</p>
          <p className="text-center sm:text-right">Last checked 28 November 2026.</p>
        </div>
      </div>
    </footer>
  );
}
