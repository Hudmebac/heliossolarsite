import sharp from "sharp";

const W = 1200;
const H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#0A0A0A"/>

  <circle cx="82" cy="80" r="9" fill="#D4AF37"/>
  <text x="108" y="88" font-family="Segoe UI, DejaVu Sans, Arial, sans-serif" font-size="21"
        letter-spacing="7" font-weight="600" fill="#F5F5F5">HELIOS</text>

  <text font-family="Georgia, DejaVu Serif, Times New Roman, serif" font-size="74" fill="#F5F5F5">
    <tspan x="76" y="300">Energy decisions,</tspan>
    <tspan x="76" y="382">decided on <tspan fill="#D4AF37">evidence</tspan> —</tspan>
    <tspan x="76" y="464" fill="#6E7178">not a sales visit.</tspan>
  </text>

  <rect x="76" y="524" width="1048" height="1" fill="#D4AF37" opacity="0.55"/>

  <text x="76" y="570" font-family="Segoe UI, DejaVu Sans, Arial, sans-serif" font-size="21"
        fill="#9AA0AA">Independent energy intelligence for UK homeowners</text>
  <text x="1124" y="570" text-anchor="end" font-family="Segoe UI, DejaVu Sans, Arial, sans-serif"
        font-size="19" fill="#6E7178">Solar · Batteries · EV charging</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile("public/og.png");

const meta = await sharp("public/og.png").metadata();
console.log(`og.png written: ${meta.width}x${meta.height}`);
