// Draws the share images (Open Graph, 1200 x 630) from src/content.js and
// src/articles.js, following the Newport Brand Book's ShareImage template:
// logo, the page's own label and headline, and a shallow swell. No button, no URL.
//
//   PLAYWRIGHT=/path/to/playwright-core/index.mjs node scripts/share-images.mjs
//   (add SHARP=/path/to/sharp to write smaller, palette-compressed files)
//
// Run it whenever a page's eyebrow or headline, or an article's title or
// category, changes, and commit the pictures with src/assets/share/manifest.json.
// The smoke test fails while the manifest and the content disagree. This is a
// developer tool: the site build itself stays dependency-free.
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "src/assets");
const { pages } = require(path.join(ROOT, "src/content.js"));
const { articles } = require(path.join(ROOT, "src/articles.js"));
const { shareItems, manifestOf, fileFor } = require(path.join(ROOT, "src/share-images.js"));

const pw = process.env.PLAYWRIGHT;
if (!pw) { console.error("Set PLAYWRIGHT to a playwright or playwright-core entry file (index.mjs)."); process.exit(1); }
const { chromium } = await import(pathToFileURL(path.resolve(pw)).href);
const sharp = process.env.SHARP ? require(path.resolve(process.env.SHARP)) : null;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const asset = (f) => pathToFileURL(path.join(ASSETS, f)).href;

// Brand Book tokens. "deep" is navy-900 with the white logo; "day" is paper with the colour logo.
const GROUNDS = {
  deep: { bg: "#0a1124", ink: "#e7ebf2", accent: "#39b5eb", s4: "#0460ac", logo: "logo-white.svg" },
  day: { bg: "#ffffff", ink: "#022d5a", accent: "#0570c3", s4: "#022d5a", logo: "logo.svg" },
};
const MAX_PX = 62, MIN_PX = 36; // the headline shrinks to stay on two lines, never below MIN_PX

const html = (item) => {
  const g = GROUNDS[item.ground];
  return `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: "Inter"; font-weight: 100 900; src: url("${asset("fonts/inter-var.woff2")}") format("woff2"); }
  html, body { margin: 0; }
  .art { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${g.bg}; color: ${g.ink};
         font-family: "Inter", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .pad { position: absolute; inset: 0; padding: 64px; z-index: 1; }
  .logo { display: block; height: 136px; width: auto; }
  .label { margin: 40px 0 0; font-size: 20px; line-height: 1.3; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: ${g.accent}; white-space: nowrap; }
  .headline { margin: 18px 0 0; max-width: 744px; font-size: ${MAX_PX}px; line-height: 1.08; font-weight: 700; letter-spacing: -.02em; text-wrap: balance; }
  .swell { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 264px; display: block; }
  .swell path { stroke: ${g.bg}; stroke-width: 7; }
</style>
<div class="art">
  <div class="pad">
    <img class="logo" src="${asset(g.logo)}" alt="">
    <p class="label">${esc(item.label)}</p>
    <p class="headline">${esc(item.headline)}</p>
  </div>
  <svg class="swell" viewBox="0 0 1080 360" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#8dd4f5" d="M-10 262 C 330 262 560 60 1090 34 V370 H-10 Z"/>
    <path fill="#39b5eb" d="M-10 292 C 340 292 590 120 1090 100 V370 H-10 Z"/>
    <path fill="#0570c3" d="M-10 322 C 350 322 620 190 1090 172 V370 H-10 Z"/>
    <path fill="${g.s4}" d="M-10 350 C 360 350 650 268 1090 252 V370 H-10 Z"/>
  </svg>
</div>`;
};

const items = shareItems(pages, articles);
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "share-"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const problems = [];
for (const item of items) {
  const src = path.join(tmp, item.slug + ".html");
  fs.writeFileSync(src, html(item));
  await page.goto(pathToFileURL(src).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // Two lines at most (Brand Book). Shrink the headline until it fits.
  const fit = await page.evaluate(({ MAX_PX, MIN_PX }) => {
    const h = document.querySelector(".headline"), label = document.querySelector(".label");
    let px = MAX_PX;
    const lines = () => Math.round(h.getBoundingClientRect().height / (px * 1.08));
    while (lines() > 2 && px > MIN_PX) { px -= 2; h.style.fontSize = px + "px"; }
    return { px, lines: lines(), labelWidth: label.getBoundingClientRect().width, bottom: h.getBoundingClientRect().bottom };
  }, { MAX_PX, MIN_PX });
  if (fit.lines > 2) problems.push(`${item.route}: headline needs ${fit.lines} lines even at ${MIN_PX}px. Shorten it.`);
  if (fit.labelWidth > 1200 - 128) problems.push(`${item.route}: the label is wider than the artboard. Shorten the eyebrow.`);
  const out = path.join(ASSETS, fileFor(item));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let png = await page.screenshot({ type: "png" });
  if (sharp) png = await sharp(png).png({ palette: true, quality: 95, effort: 10, colours: 256 }).toBuffer();
  fs.writeFileSync(out, png);
  console.log(`${fileFor(item).padEnd(64)} ${String(fit.px).padStart(2)}px  ${fit.lines} line${fit.lines === 1 ? " " : "s"}  ${Math.round(png.length / 1024)} KB`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
if (problems.length) { console.error("\n" + problems.join("\n")); process.exit(1); }

// Remove pictures for pages that no longer exist, then record what was drawn.
const keep = new Set(items.map((i) => path.basename(fileFor(i))));
for (const f of fs.readdirSync(path.join(ASSETS, "share"))) if (f.endsWith(".png") && !keep.has(f)) fs.rmSync(path.join(ASSETS, "share", f));
fs.writeFileSync(path.join(ASSETS, "share/manifest.json"), JSON.stringify(manifestOf(items), null, 2) + "\n");
console.log(`\n${items.length} share images written, with src/assets/share/manifest.json.`);
