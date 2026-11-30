// Checks every image theme's text against its background (WCAG contrast, 4.5:1 for small text). Exit 1 if one fails.
import fs from "node:fs";
const src = fs.readFileSync(new URL("../src/images/themes.ts", import.meta.url), "utf8");
const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
let bad = 0;
for (const m of src.matchAll(/(\w+): \{\s*name: "([^"]+)"([^}]+)\}/g)) {
  const get = (k) => (m[3].match(new RegExp(`\\b${k}: "(#[0-9A-Fa-f]{6})"`)) || [])[1];
  const checks = [["headline", get("ink"), get("bg")], ["line", get("sub"), get("bg")], ["highlight", get("hiInk"), get("hiBg")], ["Follow bar", get("buttonInk"), get("button")]];
  const out = checks.map(([what, f, b]) => { const r = ratio(f, b); if (r < 4.5) bad++; return `${what} ${r.toFixed(1)}${r < 4.5 ? " LOW" : ""}`; });
  console.log(`${m[2].padEnd(15)} ${out.join(" · ")}`);
}
process.exit(bad ? 1 : 0);
