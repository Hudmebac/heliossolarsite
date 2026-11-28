import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Helios - independent energy intelligence for UK homeowners",
    template: "%s · Helios",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  // favicon.ico is in public/ so it can declare sizes="any" and keep its 16,
  // 32 and 48 px frames. The SVG and touch icon use the app/ file conventions.
  // Regenerate the set with node scripts/make-favicon.mjs.
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/favicon.ico", type: "image/x-icon", sizes: "any" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/",
    siteName: SITE_NAME,
    title: "Helios - energy decisions, decided on evidence",
    description:
      "No commissions. No installer rankings for sale. No number published without its assumptions.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Helios - independent energy intelligence for UK homeowners",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Helios - energy decisions, decided on evidence",
    description:
      "Independent energy intelligence for UK homeowners. Solar, batteries and EV charging, checked against primary sources.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme attribute is deliberately not rendered here. The boot script
    // below owns it, and a React re-render must not be able to reset a saved
    // choice back to the default. The :root tokens supply the default look.
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable}`}
    >
      <head>
        {/* Applies a saved theme before first paint. The switcher owns every
            other change; this only prevents a flash of the default. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="bg-helios-slate font-sans text-helios-dark antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
