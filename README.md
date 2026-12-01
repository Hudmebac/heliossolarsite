# Helios

Independent energy intelligence for UK homeowners. Four planning tools, a research library, and one shared model behind all of them. No commissions, no installer rankings for sale, and no number published without its assumptions.

The site is a statically exported Next.js app. Every calculation runs in the browser. There is no database, no account system, no analytics and no cookie banner, because there is nothing to collect.

**Live site:** https://heliosuk.netlify.app

Preview builds also run at https://helios-vision-b77tx2-preview.freebuff.site. The canonical origin is set in `lib/site.ts` and `netlify.toml`, and can be overridden with `NEXT_PUBLIC_SITE_URL` at build time. Every canonical tag, Open Graph URL and sitemap entry follows from that one value.

---

## Contents

- [What it does](#what-it-does)
- [The single model](#the-single-model)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Editing content](#editing-content)
- [Deployment](#deployment)
- [Accessibility](#accessibility)
- [Design system and house rules](#design-system-and-house-rules)
- [Privacy](#privacy)
- [Known limits](#known-limits)
- [Checks before you push](#checks-before-you-push)
- [Licence and contact](#licence-and-contact)

---

## What it does

### Roof designer (`/roof-designer/`)

Three ways to describe a roof, all producing the same figures:

1. **From the map.** Search a UK postcode, detect building outlines from OpenStreetMap, pick your building, then draw the usable plane. Corners can be placed with the mouse or, since the keyboard pass, with a crosshair driven by the arrow keys, Shift for a longer step and Enter to drop a corner. Every corner can then be dragged, removed on its own from the corner list or with a right-click on the map, undone, or cleared, so a detected whole-footprint outline can be trimmed back to the single plane in use.
2. **Type the figures.** Set the panel count, direction and pitch directly when there is no usable map.
3. **Size a roof.** Enter the plane in metres, for example 10 m along the wall by 4 m up the slope, choose the facing and pitch, and the designer lays the modules out and draws the result to scale: roof outline, 40 cm edge margin, panel grid, dimensions and a compass arrow showing the facing. It also tells you when the other panel orientation fits more.

Outputs: module count, kWp, annual generation, return per year and payback, plus the assumptions behind each one.

### Solar and grant calculator (`/solar-calculator/`)

Cost, savings, payback and grant position for a chosen array, tariff and usage profile. Includes a half-hourly year rather than an annual average, a battery model, and a comparison table across the named tariffs. Roof type is picked from a grid of line drawings, one per profile, rather than a text-only list, so the shape and where its planes fall are visible before the figures change. Electricity use can be entered per year, month or day, converting to the annual figure the model runs on, with Ofgem's 2026 typical values (1,600, 2,500 and 3,800 kWh) cited beside the field. The inverter follows the array size unless raised, and the hand-off to the simulator carries kWp, direction, pitch, usage, battery and an EV-off flag so the two pages start from the same system.

### Ecosystem simulator (`/ecosystem/`)

Solar, battery and EV charging modelled together across a day and a year, with a state-of-charge chart and the ability to compare scenarios. Accepts query parameters from the other tools, so a design can be carried into a fuller model. Direction is set on a tappable compass as well as a degree slider, the pitch control draws a side view of the roof at the chosen angle against a dashed 35° reference, and battery size can be picked from the common installed sizes or set anywhere from 0 to 30 kWh in half-kWh steps. Household usage offers Ofgem's 2026 bands; choosing no mains gas switches the presets to the all-electric case (5,800 kWh for a smaller heat pump home, 8,000 or 11,800 kWh for a large all-electric home) and any figure can be typed per year, month or day. The 24-hour profile can be shown for any month, a quarter or the year average: January, April, July and October are the four modelled days, the months between them are interpolated from those anchors, and quarters and the year average their months, so the annual arithmetic does not change.

### Quote checker (`/quote-checker/`)

Paste an installer quote, or load a text file, Markdown, CSV or PDF. The file is parsed in the browser with `pdfjs-dist`, and nothing is uploaded. It flags claims that fall outside the published bands: implied yield, cost per kWp, payback, grant wording and similar. Scanned image-only PDFs are not supported, because there is no OCR.

### Library (`/library/`)

Six sections and eleven articles covering solar, batteries, EV charging, home energy, tariffs and grants. Every article carries its sources and the date each figure was true. The library exists to explain the assumptions the tools use, not to pad out search results.

---

## The single model

`lib/energy.ts` is the only place the numbers live. The roof designer, the calculator and the simulator all call it, so the same array entered in any of them returns the same payback. That invariant is the point of the project, and it is why `lib/ecosystem.ts` is only a re-export shim.

Current standard case, all printed in the UI as assumptions:

| Assumption | Value |
| --- | --- |
| Specific yield, due south at 35 degrees | 950 kWh per kWp per year |
| Import rate | 24.5p per kWh |
| Export rate | 15p per kWh |
| Standing charge | £190 per year |
| Installed cost | £1,150 per kWp, £2,500 minimum |
| Battery | £750 per kWh usable |
| Inverter surcharge | £200 per kWp |
| Default household usage | 3,500 kWh per year |
| System life | 25 years |
| Carbon factor (DESNZ) | 0.13096 kg CO2e per kWh |
| VAT after energy-saving relief | 5% |

Direction and pitch scale yield away from the reference case along a stated curve. Shading is not modelled. Tariffs labelled "intelligent" or "flux" are modelled rates, not offers.

Change a constant here and every tool moves together. Do not copy a number into a component.

---

## Tech stack

- **Next.js 14.2** App Router with `output: "export"`, so the build is plain HTML, CSS, JS and assets
- **React 18.3** and **TypeScript 5.6**
- **Tailwind CSS 3.4** with every colour resolved through CSS variables
- **Leaflet 1.9** with ESRI World Imagery tiles for the map
- **pdfjs-dist 4.10** for reading PDFs in the browser
- **Framer Motion 11** for the small amount of entrance motion, disabled under `prefers-reduced-motion`
- **Bun** for install, dev and build (npm and pnpm work too)

No server runtime, no database, no secrets at build time.

---

## Getting started

Requirements: Git, and either Bun 1.1+ (used in development here on 1.4.2) or Node 20+.

```bash
git clone https://github.com/Hudmebac/heliossolarsite.git
cd heliossolarsite
bun install
bun run dev
```

Open http://localhost:4620. The dev server is pinned to port 4620 in `package.json`.

```bash
bun run build     # static export into out/
bun run start     # serve a production build on port 4620
```

Type check without emitting:

```bash
./node_modules/.bin/tsc --noEmit -p tsconfig.json
```

Two things worth knowing:

- `next dev` and `next build` both write `.next`. Stop the dev server before building if you see stale output.
- `/sitemap.xml` can return 500 under `next dev` on this Next version. It is generated correctly by the static export.

### Canonical origin

```bash
NEXT_PUBLIC_SITE_URL=https://heliosuk.netlify.app bun run build
```

Set it before the build, not at runtime. It feeds `metadataBase`, canonicals, Open Graph URLs, `robots.txt`, `sitemap.xml` and the mailing list redirect. The fallback in `lib/site.ts` is the current preview host.

---

## Project structure

```
.
├── app/                      # routes, all statically exported
│   ├── page.tsx              # home
│   ├── roof-designer/        # map, manual and sized roof modes
│   ├── solar-calculator/
│   ├── ecosystem/            # solar, battery and EV simulator
│   ├── quote-checker/
│   ├── library/              # index, section and article routes
│   ├── operations/           # internal board page, noindex and unlinked
│   ├── privacy/  terms/
│   ├── layout.tsx            # metadata, fonts, theme boot, skip link
│   ├── globals.css           # theme tokens and base styles
│   ├── robots.ts  sitemap.ts
│   ├── apple-icon.png        # 180 px touch icon
│   └── icon.svg              # vector version of the same mark
├── components/               # client components for the tools and chrome
│   ├── RoofDesigner.tsx      # modes, steps, results
│   ├── RoofMap.tsx           # Leaflet map, drawing, panels, crosshair
│   ├── SizedRoofPanel.tsx    # metres in, SVG plan out
│   ├── KeyboardDraw.tsx      # crosshair pad for keyboard drawing
│   ├── SolarCalculator.tsx
│   ├── EcosystemSimulator.tsx
│   ├── QuoteChecker.tsx
│   ├── Nav.tsx  Footer.tsx  ThemeSwitcher.tsx
│   └── Hero.tsx  Method.tsx  EthosGrid.tsx  Pillars.tsx  Tools.tsx  Reveal.tsx
├── lib/
│   ├── energy.ts             # THE model, single source of every figure
│   ├── ecosystem.ts          # re-export shim, kept for imports
│   ├── roof-design.ts        # geometry, panel placement, rectangle layout
│   ├── roofs.ts              # Overpass detection and building outlines
│   ├── quote-rules.ts        # quote checks and their wording
│   ├── quote-file.ts         # text, PDF, Markdown and CSV extraction
│   ├── library.ts            # sections, articles, sources, dates
│   ├── theme.ts              # theme ids and the pre-paint boot script
│   ├── focus-trap.ts         # keyboard helpers for the nav and theme popovers
│   └── site.ts               # canonical origin and shared metadata strings
├── public/
│   ├── brand/                # logo and mark
│   ├── favicon.ico           # 16, 32 and 48 px tab icon
│   ├── og.png                # social card
│   └── pdf.worker.min.mjs    # pdf.js worker, loaded on demand
├── scripts/
│   ├── check-contrast.mjs    # measured WCAG ratios for the theme tokens
│   ├── check-model.ts        # calculator and simulator arithmetic checks
│   ├── check-sources.ts      # every cited source still resolves
│   ├── make-favicon.mjs      # generates the ico, SVG and touch icon
│   └── make-og.mjs           # regenerates the social card
├── worker.js                 # Cloudflare Worker that serves out/
├── deploy.json               # Cloudflare deployment manifest
├── netlify.toml              # Netlify build, publish directory and headers
├── next.config.mjs           # output: export, unoptimised images
└── tailwind.config.ts        # colours mapped to theme variables
```

---

## Editing content

| What | Where |
| --- | --- |
| Articles, sources, sections | `lib/library.ts` |
| Roof profiles, panel sizes, edge margin, gaps | `lib/roof-design.ts` |
| Every cost, tariff and yield assumption | `lib/energy.ts` |
| Quote rules and thresholds | `lib/quote-rules.ts` |
| Themes and colour tokens | `app/globals.css`, `lib/theme.ts`, `components/ThemeSwitcher.tsx` |
| Brand assets | `public/brand/`, `public/og.png` |
| Favicon, touch icon, vector icon | `scripts/make-favicon.mjs`, then `node scripts/make-favicon.mjs` |
| Site name, description, canonical origin | `lib/site.ts` |
| Page metadata | the `metadata` export in each route |

House rules for copy:

- Use pounds, with the symbol, and state the period: "£4,950", "£98 a year".
- No em dashes. Use a hyphen, a comma or a full stop.
- Do not publish a statistic without a dated source and the assumption behind it.
- Do not present a modelled figure as a quote, an offer or a forecast.

---

## Support

`/support/` carries the funding routes. Each is an outbound link, so the page itself collects nothing:

- **Micro-donation**, "Buy Helios a Coffee": a Stripe payment link for one-off amounts towards hosting and the map, weather and satellite APIs.
- **Helios support**: a second Stripe link for larger one-off contributions.
- **EDF referral**: `https://edfenergy.com/quote/refer-a-friend/playful-tuna-3754`. EDF's referral terms pay £75 to the household joining and £100 to Helios; the page says EDF sets the amount, eligibility and timing.
- **Helios Intel**: the same Netlify Forms list as the footer, submitted with `source=support` so the two entry points can be told apart.

The Stripe links and the referral URL are constants at the top of `app/support/page.tsx`. Replace them there if a link is retired, and do not state a credit amount the provider has not promised.

---

## Deployment

`bun run build` writes a complete static site to `out/`. The live site is hosted on Netlify:

- `netlify.toml` runs `npm run build`, publishes `out/`, pins Node 20 and sets `NEXT_PUBLIC_SITE_URL`. It also adds long caching to hashed assets, a day of caching to the icons, and basic security headers.
- There is no server runtime, no redirects to configure and no function to deploy. Netlify serves `out/` directly.
- First deploy: in Netlify choose Add new site, Import an existing project, pick `Hudmebac/heliossolarsite`, and keep the site name `heliosuk`. Build command, publish directory, Node version and `NETLIFY_NEXT_PLUGIN_SKIP` all come from `netlify.toml`, so no environment variables are needed.
- Mailing list: the footer and `/support/` forms are Netlify Forms named `mailing-list`, with a `bot-field` honeypot. `public/__forms.html` is a hidden static copy of the same form with the same field names, because Netlify only registers forms it can find in the published files at deploy time, and a form rendered by the framework build is not a reliable place for it. `netlify.toml` also sets `[build.processing] ignore_html_forms = false` so every deploy processes form markup. Both are needed: with either missing, a signup answers 404 and the form shows its email fallback. Once a deploy has registered the form, every signup is stored under Forms, so nothing is lost. To have each one emailed as well, open Forms, `mailing-list`, Settings, Form notifications, and add an email notification to `heliosheggie@gmail.com`.

A Cloudflare Workers manifest is also shipped for the Freebuff preview host: `deploy.json` lists `worker.js` and `out/` as assets, and `worker.js` forces HTML to revalidate so a deployment never leaves a stale page at the edge. Hashed assets keep their long cache.

If the domain changes, update `lib/site.ts`, `netlify.toml` and the `SITE_URL` fallback together, rebuild, then confirm that canonicals, `robots.txt` and `sitemap.xml` all show the new origin.

Routes are static: the home page, four tools, library index, six section pages, eleven article pages, support, privacy and terms. The operations page is deliberately unlinked, excluded from the sitemap and marked `noindex`, but a static host still serves it to anyone who knows the URL.

---

## Accessibility

Implemented and checked in a browser:

- A "Skip to main content" link as the first tab stop, with `id="main"` and `tabIndex={-1}` on every page's main landmark.
- Mobile menu and theme menu move focus in on open, keep Tab inside, close on Escape and return focus to the control that opened them. The mobile menu also closes on navigation.
- Keyboard drawing for the roof: a crosshair pad below the map, arrow keys at 0.5 m or 2 m with Shift, Enter to add a corner, plus buttons for every move, finish, undo and stop. The map pans only when the crosshair nears an edge.
- Live regions for the designer's corner count and area, quote checker file state and errors, mailing list submit state, and a `role="alert"` for detection and form errors.
- Form errors are associated with their fields and announced. The mailing list submit reports sending, success and failure in place.
- Reduced motion is honoured, focus outlines are visible in every theme, and interactive targets are at least 44px.
- Contrast is measured, not eyeballed: `node scripts/check-contrast.mjs` prints the ratios for text, muted text, accents and dark blocks.

Checked at 200% zoom by reflow at 720 CSS pixels, and at 320 pixels: no horizontal overflow on the home page, roof designer, calculator or a library article. The only elements wider than the viewport are map tiles inside their clipping container.

Known gaps: no screen reader pass has been run with NVDA or VoiceOver, the map itself is still pointer-first for sighted exploration, and the theme popovers are traps rather than full modal dialogs.

---

## Design system and house rules

Brutalist minimalism: square edges, thin rules, generous white space, serif headings over a sans body, one gold accent, and colour used for meaning rather than decoration.

Every colour resolves through tokens, which is why a theme is a block of numbers rather than a fork of the components:

```
--helios-ink, --helios-paper, --helios-surface, --helios-accent, --helios-accent-text
```

Six themes ship: Helios (default, black and gold on soft grey), Light, Dark, Accessibility (larger type, stronger borders, underlined links), Future and Ember. The choice is stored under `helios-theme` and applied before first paint by a small script in `lib/theme.ts`, so there is no flash. The server does not render a `data-theme` attribute: `:root` carries the default tokens and the script owns the attribute, so the boot attribute cannot itself cause a hydration mismatch. The switcher also re-applies the stored choice after mount, because a failed hydration can restart the client render and drop the attribute; that was why a saved theme could fall back to Helios on a new page. A `storage` listener applies a change made in another tab.

Default theme values: paper `231 231 231`, surface `247 247 247`, ink `10 10 10`, accent `212 175 55`. Body text measures 16:1 on paper, muted text 4.9:1, accent text 4.7:1.

---

## Privacy

- No analytics, no tracking pixels, no cookies, no accounts.
- Uploaded quote files are read in the browser and never sent anywhere.
- The mailing list is the only place personal data is entered. Submissions go to Netlify Forms, which stores them for this site's Netlify account and can email a notification; the form still works without JavaScript. Donations are one-off payments through Stripe, which never passes card details to Helios.
- Theme preference is the only thing stored on the device, in `localStorage`.

---

## Known limits

- Figures are arithmetic on published assumptions, not a quote. Prices, tariffs and installers vary by region and roof.
- Shading, soiling, snow and inverter clipping are not modelled in the designer.
- Building outlines come from OpenStreetMap volunteers, not a survey.
- Scanned PDFs cannot be read, because there is no OCR.
- Named smart tariffs are modelled rates taken from published unit rates, not live offers.
- Nothing here is financial advice.

---

## Checks before you push

```bash
./node_modules/.bin/tsc --noEmit -p tsconfig.json
bun scripts/check-model.ts
bun scripts/check-sources.ts
bun run build
node scripts/check-contrast.mjs
```

`scripts/check-model.ts` is the arithmetic check for the two tools users lean on most. It rebuilds the reference case from first principles and fails if any of these stop holding:

- annual generation equals the stated 950 kWh per kWp, and direction, pitch and irradiance scale it by the published factors;
- installed cost equals the unit rates with the £50 rounding and the minimum job price;
- the annual saving equals avoided import at the tariff plus export income, with standing charges cancelling;
- load equals the annual usage entered, and an EV adds its daily kWh times 365;
- payback is cost divided by saving, and carbon is generation times the stated factor;
- a battery or a bigger array never makes the standard-rate bill worse;
- the calculator and the simulator return the same generation and saving for the same inputs;
- an evening peak rate costs more than the flat rate when there is no storage.

`scripts/check-sources.ts` walks the same modules the pages render from, so a source added to `lib/library.ts` or to an evidence panel is checked without being registered anywhere else. It fetches every cited URL, fails on a link that is broken or unreachable, and prints separately the sites that refuse automated requests, which have to be opened by hand. It also flags an evidence source with no read date.

`.github/workflows/weekly-checks.yml` runs the model checks, the typecheck, the source check, the build and a smoke test of the live pages every Monday at 07:00 UTC, and on demand from the Actions tab. That is how a document that moves, or a site that goes down, is noticed between edits rather than only when someone next touches the code.

There is no browser test suite. The map geometry, the rectangle layout and the contrast tokens are the next things worth covering. Until then, any change to `lib/energy.ts` should be run through this script and checked in all three tools with the same inputs.

---

## Licence and contact

No licence is granted. The repository is public so the work can be read and checked, not so it can be reused or redeployed. Ask before copying substantial parts.

Contact: heliosheggie@gmail.com
