import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What Helios collects when you join the mailing list, what it is used for, and how to have it removed.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
          <p className="eyebrow">Privacy policy</p>
          <h1 className="mt-5 font-serif text-[2rem] leading-[1.12] tracking-tight sm:text-5xl">
            What we do with your details.
          </h1>
          <p className="mt-4 text-xs uppercase tracking-wider text-helios-dark/60">
            Last updated 28 November 2026
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="space-y-5 text-base leading-relaxed text-helios-dark/80">
          <p>
            We collect only the information you choose to provide, such as your email, name, postcode,
            or phone number when joining the mailing list. This information is used solely to deliver
            updates, insights, and platform announcements.
          </p>
          <p>
            We do not sell, trade, or share your data with third parties. Your information is stored
            securely and can be removed at any time by contacting us at{" "}
            <a href="mailto:heliosheggie@gmail.com" className="link-underline">
              heliosheggie@gmail.com
            </a>
            .
          </p>
          <p>
            The tools on this site run in your browser. A roof you draw, a postcode you search or a
            system you size is not sent to us for storage. Postcode searches go to OpenStreetMap's
            Nominatim service and building outlines come from the OpenStreetMap Overpass API; neither
            receives an account or a profile from us.
          </p>
          <p>
            The mailing list form is handled by Netlify Forms. A signup is stored in our Netlify account
            and a notification is emailed to the address above. Netlify processes the submission on our
            behalf and is the only third party involved. If you want your address removed, email us and
            we will delete it.
          </p>
          <p>
            Donations and referral payments are processed by Stripe. We receive the amount, the name and
            email address you give Stripe, and any note you add, but never your card details.
          </p>
          <p>
            The Octopus referral link on the support page takes you to Octopus Energy&apos;s own site. Once
            you follow it, Octopus&apos;s privacy policy and terms apply to anything you do there, not this
            one.
          </p>
        </div>

        <div className="mt-10 border-t border-helios-dark/10 pt-6 text-sm text-helios-dark/60">
          <p>
            Read the{" "}
            <a href="/terms/" className="link-underline">
              terms of service
            </a>{" "}
            or go back to the{" "}
            <a href="/" className="link-underline">
              home page
            </a>
            .
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
