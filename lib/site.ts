// One place for the canonical origin. Set NEXT_PUBLIC_SITE_URL at build time
// when the site moves to a domain; everything else follows automatically.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://helios-vision-b77tx2-preview.freebuff.site"
).replace(/\/$/, "");

export const SITE_NAME = "Helios";
export const SITE_DESCRIPTION =
  "Independent energy intelligence for UK homeowners. Every claim about solar, batteries and EV charging checked against primary sources, dated assumptions and honest ranges.";
