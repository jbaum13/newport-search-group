// Cuts the smaller copies of the agent portraits that the pages actually load.
//
//   SHARP=/path/to/sharp node scripts/agent-portraits.mjs
//
// The portraits in src/assets/ are the Brand Book's own files, up to 1320 px
// wide and about 150 KB each. A card draws one at 110 to 330 px wide, so the
// pages were sending roughly ten times the pixels they showed. This writes two
// copies of each, 360 and 720 px wide, into src/assets/portraits/; build.js
// lists them in each image's srcset and the browser takes the smallest that is
// sharp on its screen. Each copy is the whole picture, resized and nothing else:
// no crop, no colour change. The originals stay as the fallback `src`.
//
// Run it again whenever a portrait is replaced from the Brand Book, and commit
// the copies. This is a developer tool: the site build stays dependency-free.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { PORTRAIT_WIDTHS, portraitVariant } = require(path.join(ROOT, "src/portraits.js"));
if (!process.env.SHARP) { console.error("Set SHARP to the sharp package directory."); process.exit(1); }
const sharp = require(path.resolve(process.env.SHARP));

const ASSETS = path.join(ROOT, "src/assets");
const PORTRAITS = ["duke.jpg", "scout.jpg", "finn.webp", "beacon.jpg"];
fs.mkdirSync(path.join(ASSETS, "portraits"), { recursive: true });
const manifest = {};
for (const file of PORTRAITS) {
  const src = path.join(ASSETS, file);
  const { width, height } = await sharp(src).metadata();
  manifest[file] = { width, height, bytes: fs.statSync(src).size, copies: {} };
  for (const w of PORTRAIT_WIDTHS) {
    if (w >= width) continue; // never enlarge
    const out = path.join(ASSETS, portraitVariant(file, w));
    const buf = await sharp(src).resize({ width: w }).webp({ quality: 84, effort: 6 }).toBuffer();
    fs.writeFileSync(out, buf);
    const m = await sharp(buf).metadata();
    manifest[file].copies[w] = { height: m.height, bytes: buf.length };
    console.log(`${portraitVariant(file, w).padEnd(34)} ${w} x ${m.height}  ${Math.round(buf.length / 1024)} KB   (original ${width} x ${height}, ${Math.round(manifest[file].bytes / 1024)} KB)`);
  }
}
fs.writeFileSync(path.join(ASSETS, "portraits/manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
