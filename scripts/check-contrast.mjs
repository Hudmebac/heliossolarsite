// Measured WCAG 2.1 contrast for the Helios default theme after the opacity pass.
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [hi, lo] = [L(a), L(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const over = (fg, bg, a) => fg.map((c, i) => a * c + (1 - a) * bg[i]);

const ink = [10, 10, 10];
const paper = [231, 231, 231];
const surface = [247, 247, 247];
const gold = [212, 175, 55];
const accentText = [122, 98, 22];

const rows = [
  ["body ink on paper", ink, paper],
  ["ink/60 small text on paper", over(ink, paper, 0.6), paper],
  ["ink/60 small text on surface", over(ink, surface, 0.6), surface],
  ["hero faded line ink/50 (41.6px) on paper", over(ink, paper, 0.5), paper],
  ["footer quote ink/55 (24px) on surface", over(ink, surface, 0.55), surface],
  ["ink/65 on paper", over(ink, paper, 0.65), paper],
  ["ink/70 on paper", over(ink, paper, 0.7), paper],
  ["paper/60 on dark block", over(paper, ink, 0.6), ink],
  ["accent text on paper", accentText, paper],
  ["ink on gold button", ink, gold],
  ["ink/60 on paper/60 band over surface", over(ink, over(paper, surface, 0.6), 0.6), over(paper, surface, 0.6)],
];

for (const [label, fg, bg] of rows) {
  const r = ratio(fg, bg);
  const normal = r >= 4.5 ? "AA" : "FAIL";
  const large = r >= 3 ? "AA-large" : "FAIL-large";
  console.log(`${r.toFixed(2).padStart(5)}  ${normal.padEnd(5)} ${large.padEnd(10)} ${label}`);
}
