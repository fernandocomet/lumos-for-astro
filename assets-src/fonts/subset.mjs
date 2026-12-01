// Subset the variable fonts to Latin + Latin-1 accents and trim the weight axis.
// Originals live next to this script; output goes to src/assets/fonts/.
// Run: npm install --no-save subset-font@2, then npm run fonts:subset
import { readFileSync, writeFileSync } from "node:fs";
import subsetFont from "subset-font";

// Basic Latin, Latin-1 Supplement (Ó, ñ, é…), Œ/œ, curly quotes, dashes, bullet, ellipsis, €, ™, arrows.
const ranges = [
  [0x20, 0x7e], [0xa0, 0xff], [0x152, 0x153], [0x2013, 0x2014], [0x2018, 0x201e],
  [0x2022, 0x2022], [0x2026, 0x2026], [0x2032, 0x2033], [0x20ac, 0x20ac], [0x2122, 0x2122],
  [0x2190, 0x2193], [0x2197, 0x2198],
];
const text = ranges.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i))).join("");

const jobs = [
  { src: "inter-tight-variable.woff2", wght: { min: 600, max: 700 } },
  { src: "figtree-variable.woff2", wght: { min: 400, max: 700 } },
];
for (const { src, wght } of jobs) {
  const input = readFileSync(new URL(src, import.meta.url));
  const out = await subsetFont(input, text, { targetFormat: "woff2", variationAxes: { wght } });
  writeFileSync(new URL(`../../src/assets/fonts/${src}`, import.meta.url), out);
  console.log(`${src}: ${input.length} -> ${out.length} bytes`);
}
