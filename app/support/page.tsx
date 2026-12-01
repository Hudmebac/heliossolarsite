import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MailingForm from "@/components/MailingForm";

// Stripe payment links, created in the Helios Stripe account. The micro link
// takes a one-off amount for coffee money; the support link is for larger,
// one-off contributions. Neither is a subscription.
const STRIPE_MICRO = "https://buy.stripe.com/8x23cvgl1cfm7xng4O8so00";
const STRIPE_SUPPORT = "https://buy.stripe.com/eVq00jfgXbbiaJz05Q8so01";
// EDF referral link. Credit terms are set by EDF; the page repeats the amounts
// EDF's referral page states and says who sets the terms.
const EDF_REFERRAL = "https://edfenergy.com/quote/refer-a-friend/playful-tuna-3754";

const CONTACT_EMAIL = "heliosheggie@gmail.com";

export const metadata: Metadata = {
  title: "Support Helios",
  description:
    "Helios is free and independent. Support the hosting, the data work and the next tool with a one-off donation, an EDF referral, or by joining the Helios Intel list.",
  alternates: { canonical: "/support/" },
};

function ExternalLink({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "outline";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-medium transition ${
        variant === "solid"
          ? "bg-helios-dark text-helios-slate hover:bg-helios-dark/90"
          : "border border-helios-dark/20 text-helios-dark hover:border-helios-gold hover:bg-helios-gold/10"
      }`}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function SupportPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Support Helios</p>
          <h1 className="mt-5 max-w-2xl font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl">
            Free to use. Not free to keep accurate.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-helios-dark/75">
            No installer commissions, no manufacturer advertising, no data sold on. If the tools here
            have saved you an afternoon, this is where you can put something back.
          </p>
        </div>
      </section>

      <section aria-labelledby="give-heading" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <h2 id="give-heading" className="eyebrow">
          Give once, not monthly
        </h2>

        <div className="mt-6 grid gap-px border border-helios-dark/10 bg-helios-dark/10 md:grid-cols-2">
          <article className="flex flex-col bg-helios-slate p-6">
            <p className="eyebrow">Micro-donation</p>
            <h3 className="mt-3 font-serif text-2xl leading-snug">Buy Helios a Coffee</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-helios-dark/70">
              Covers the running costs behind the tools: map tiles, Open-Meteo weather calls and the
              satellite imagery the roof designer uses. Small and one-off genuinely helps.
            </p>
            <div className="mt-6">
              <ExternalLink href={STRIPE_MICRO}>Buy Helios a Coffee</ExternalLink>
            </div>
            <p className="mt-3 text-xs text-helios-dark/60">
              One-off payment of £5 through Stripe.
            </p>
          </article>

          <article className="flex flex-col bg-helios-slate p-6">
            <p className="eyebrow">Helios support</p>
            <h3 className="mt-3 font-serif text-2xl leading-snug">Fund the next tool</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-helios-dark/70">
              Larger support pays for the work that never shows up in a screenshot: re-testing the
              calculation engine, tracking tariff and grant changes, and writing the library articles.
            </p>
            <div className="mt-6">
              <ExternalLink href={STRIPE_SUPPORT} variant="outline">
                Submit donation
              </ExternalLink>
            </div>
            <p className="mt-3 text-xs text-helios-dark/60">
              One-off payment through Stripe, amount of your choice. Not a subscription.
            </p>
          </article>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-helios-dark/60">
          Payments are processed by Stripe. We never see or store your card details, and Helios is not a
          charity, so contributions are not Gift Aid eligible.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <div className="grid gap-px border border-helios-dark/10 bg-helios-dark/10 lg:grid-cols-2">
          <article className="bg-helios-slate p-6">
            <p className="eyebrow">Energy switch</p>
            <h2 id="switch-heading" className="mt-3 font-serif text-2xl leading-snug">
              Switch to EDF
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-helios-dark/70">
              Join EDF with our referral link and you get £75, while Helios gets £100. That is EDF&apos;s
              boosted rate for switches begun between 16 November 2026 and 5 January 2027; £50 each
              side is its standard rate. You switch on EDF&apos;s own terms; the credit is the only
              difference.
            </p>
            <div className="mt-6">
              <ExternalLink href={EDF_REFERRAL}>Claim £75 credit</ExternalLink>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-helios-dark/60">
              The amount, eligibility and timing of the credit are set by EDF, not by Helios, and were
              read from its refer-a-friend page on 1 December 2026. Check EDF&apos;s terms before you
              switch.
            </p>
          </article>

          <article className="bg-helios-slate p-6">
            <p className="eyebrow">Helios Intel</p>
            <h2 className="mt-3 font-serif text-2xl leading-snug">Join the Helios Intel</h2>
            <p className="mt-3 text-sm leading-relaxed text-helios-dark/70">
              Early access to technical reports, tariff alerts and UK energy policy notes. No spam,
              just data, and you can unsubscribe with one email.
            </p>
            <div className="mt-5">
              <MailingForm source="support" />
            </div>
            <p className="mt-3 text-xs text-helios-dark/60">
              We use your address to send updates only. See the{" "}
              <a href="/privacy/" className="link-underline">
                privacy policy
              </a>
              .
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="grid gap-8 border-t border-helios-dark/10 pt-10 lg:grid-cols-[1fr_18rem]">
          <div>
            <h2 id="why-heading" className="font-serif text-3xl leading-tight tracking-tight">
              Why support us?
            </h2>
            <ul className="mt-6 space-y-4 text-sm leading-relaxed text-helios-dark/75">
              <li className="border-l-2 border-helios-gold pl-4">
                No advertising from installers or manufacturers. A recommendation here cannot be bought.
              </li>
              <li className="border-l-2 border-helios-gold pl-4">
                Every constant and formula in the calculation engine is published, so you can audit the
                numbers instead of trusting them.
              </li>
              <li className="border-l-2 border-helios-gold pl-4">
                Built by owners, for owners. Truth over convenience.
              </li>
            </ul>
          </div>

          <div className="border border-helios-dark/10 p-6">
            <p className="eyebrow">Direct inquiries</p>
            <p className="mt-3 text-sm leading-relaxed text-helios-dark/70">
              Questions, corrections, or a quote you want a second pair of eyes on.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 inline-block text-sm link-underline">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
