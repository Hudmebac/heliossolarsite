// Builds the icon set from one drawing: a rising sun over the array.
//
//   public/favicon.ico   16, 32 and 48 px entries for browser tabs
//   app/icon.svg         vector version, used where ico is ignored
//   app/apple-icon.png   180 px, square, no rounding (iOS masks it itself)
//
// Run with: node scripts/make-favicon.mjs
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const drawing = ({ rounded }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" ${rounded ? 'rx="13"' : ""} fill="#0A0A0A"/>
  <defs>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FF8A2B"/>
      <stop offset="1" stop-color="#F05A00"/>
    </linearGradient>
  </defs>
  <g stroke="#F05A00" stroke-width="4.5" stroke-linecap="round">
    <path d="M32 6v7"/>
    <path d="M47.5 10.5 43 15"/>
    <path d="M16.5 10.5 21 15"/>
    <path d="M57 25l-6 2.5"/>
    <path d="M7 25l6 2.5"/>
  </g>
  <path d="M11 44a21 21 0 0 1 42 0z" fill="url(#sun)"/>
  <path d="M9 52h46" stroke="#F05A00" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M16 59h32" stroke="#F05A00" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;

const rounded = Buffer.from(drawing({ rounded: true }));
const square = Buffer.from(drawing({ rounded: false }));

// ICO with PNG payloads. Modern browsers and Windows read PNG entries; the
// header still has to be the classic 6 byte directory plus 16 bytes per image.
const sizes = [16, 32, 48];
const frames = await Promise.all(
  sizes.map((size) => sharp(rounded, { density: 384 }).resize(size, size).png().toBuffer()),
);

const directory = Buffer.alloc(6);
directory.writeUInt16LE(0, 0);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(frames.length, 4);

const entries = Buffer.alloc(16 * frames.length);
let offset = directory.length + entries.length;
frames.forEach((frame, index) => {
  const at = index * 16;
  entries.writeUInt8(sizes[index], at);
  entries.writeUInt8(sizes[index], at + 1);
  entries.writeUInt8(0, at + 2);
  entries.writeUInt8(0, at + 3);
  entries.writeUInt16LE(1, at + 4);
  entries.writeUInt16LE(32, at + 6);
  entries.writeUInt32LE(frame.length, at + 8);
  entries.writeUInt32LE(offset, at + 12);
  offset += frame.length;
});

await writeFile(
  new URL("../public/favicon.ico", import.meta.url),
  Buffer.concat([directory, entries, ...frames]),
);
await writeFile(new URL("../app/icon.svg", import.meta.url), `${drawing({ rounded: true })}\n`);
await sharp(square, { density: 384 })
  .resize(180, 180)
  .png()
  .toFile(fileURLToPath(new URL("../app/apple-icon.png", import.meta.url)));

console.log("favicon.ico (16, 32, 48) to public/, icon.svg and apple-icon.png to app/");
