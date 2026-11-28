"use client";

import MailingForm from "./MailingForm";

export default function Footer() {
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

          <MailingForm source="footer" />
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
          <a href="/support/" className="link-underline">
            Support Helios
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
