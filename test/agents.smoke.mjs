// ============================================================================
// Agent smoke test — no test framework, matching this repo's zero-dependency
// stance. Playwright is optional: if it isn't resolvable the test skips with a
// clear message rather than failing the build.
//
//   node build.js && node test/agents.smoke.mjs
//   PLAYWRIGHT=/path/to/node_modules/playwright-core node test/agents.smoke.mjs
// ============================================================================
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "..", "dist");
const SHOTS = path.join(ROOT, "..", ".agent-screenshots");

if (!existsSync(DIST)) {
  console.error("dist/ not found — run `node build.js` first.");
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright-core"));
} catch {
  console.log("SKIP: playwright-core not resolvable. Set PLAYWRIGHT=<path> to run browser checks.");
  process.exit(0);
}

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

// Stand-in for the contact endpoint: /__contact accepts, anything else fails.
const posts = [];
const server = createServer(async (req, res) => {
  if (req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    if (req.url === "/__contact") {
      posts.push({ headers: req.headers, body: JSON.parse(body) });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"ok":true}');
    } else {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end('{"error":"down"}');
    }
    return;
  }
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(DIST, p);
  try {
    const buf = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(buf);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(await readFile(path.join(DIST, "404.html")).catch(() => "not found"));
  }
});
await new Promise((r) => server.listen(0, r));
const BASE = `http://127.0.0.1:${server.address().port}`;

let failures = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "  PASS" : "  FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
  if (!cond) failures++;
};

const EVENTS = ["opened", "closed", "message_sent", "quick_action_selected", "launcher_impression",
  "insight_viewed", "handoff_requested", "handoff_clicked", "cite_clicked", "error",
  "application_started", "market_query"];

const browser = await chromium.launch();
const errors = [];

async function agentPage(url, viewport = { width: 1280, height: 900 }) {
  const page = await browser.newPage({ viewport });
  const events = [];
  await page.exposeFunction("__agentEvent", (e, d) => events.push({ e, d }));
  await page.addInitScript(() => {
    document.addEventListener("newport-agent", (ev) => window.__agentEvent(ev.detail.event, ev.detail.data));
  });
  page.on("pageerror", (e) => errors.push(`${url}: ${e}`));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, events };
}

// ---------------------------------------------------------------- routing --
console.log("\nagent routing (one launcher per page)");
for (const [url, want] of [
  ["/", "beacon"], ["/about/", "beacon"], ["/staffing-solutions/", "beacon"],
  ["/industries/cybersecurity/", "beacon"], ["/staffing-industry/", "beacon"],
  ["/agentic-platform/meet-the-agents/", "beacon"],
  ["/jobs/", "finn"], ["/contact/", "finn"], ["/resources/", "finn"],
]) {
  const p = await browser.newPage();
  await p.goto(BASE + url, { waitUntil: "domcontentloaded" });
  const ids = await p.$$eval(".agent-launcher", (els) => els.map((e) => e.dataset.agent));
  ok(`${url} -> ${want}`, ids.length === 1 && ids[0] === want, ids.join(",") || "none");
  await p.close();
}

// ------------------------------------------------------------------- Finn --
console.log("\nFinn — /jobs");
{
  const { page, events } = await agentPage("/jobs/");
  ok("launcher is visible", await page.isVisible(".agent-launcher"));
  ok("contextual CTA is revealed", await page.isVisible('[data-agent-open="finn"]'));
  ok("page context is on <main>", (await page.getAttribute("main", "data-agent-context")) === "job");
  ok("panel is not in the DOM before first open", (await page.locator(".agent-panel").count()) === 0, "lazy build");
  ok("launcher_impression fired", events.some((e) => e.e === "finn_launcher_impression"));

  await page.click(".agent-launcher");
  await page.waitForSelector(".agent-panel:not([hidden])");
  ok("panel opens", await page.isVisible(".agent-panel"));
  ok("welcome headline renders", (await page.textContent(".agent-welcome h3")) === "Meet Finn");
  ok("quick actions render", (await page.locator(".agent-chip").count()) >= 4);
  ok("aria-expanded flips", (await page.getAttribute(".agent-launcher", "aria-expanded")) === "true");
  ok("finn_opened fired", events.some((e) => e.e === "finn_opened"));

  await page.fill(".agent-form textarea", "what industries do you recruit in?");
  await page.press(".agent-form textarea", "Enter");
  await page.waitForSelector(".agent-msg--agent:not(:has(.agent-typing))", { timeout: 5000 });
  ok("answers from the knowledge layer", /Cybersecurity/i.test(await page.locator(".agent-msg--agent").last().textContent()));
  ok("message text is NOT in analytics", !events.some((e) => JSON.stringify(e.d || {}).includes("industries")), "no PII");

  await page.fill(".agent-form textarea", "what salary does this role pay?");
  await page.press(".agent-form textarea", "Enter");
  await page.waitForSelector(".agent-handoff", { timeout: 5000 });
  ok("compensation triggers handoff", await page.isVisible(".agent-handoff"));
  ok("no fabricated figures", !/\$\s?\d/.test(await page.textContent(".agent-panel__body")));

  await page.keyboard.press("Escape");
  await page.waitForSelector(".agent-panel", { state: "hidden" });
  ok("Escape closes", !(await page.isVisible(".agent-panel")));
  ok("focus returns to launcher",
    await page.evaluate(() => document.activeElement?.classList.contains("agent-launcher")));

  const ROUTES = [
    ["what industries do you recruit in?", "industries"],
    ["show me jobs", "jobs"],
    ["how do I apply", "apply"],
    ["what happens after I apply?", "next_step"],
    ["who are you", "agents"],
    ["are you a real person?", "agents"],
    ["tell me about your company", "company"],
    ["is this role remote", "location"],
    ["what do you do with my data", "privacy"],
    ["hey", "greeting"],
    ["what salary does it pay", "handoff"],
    ["I want to talk to a human", "handoff"],
    ["did I get the job?", "handoff"],
    ["what is the airspeed of a swallow", "unknown"],
  ];
  for (const [u, want] of ROUTES) {
    const got = await page.evaluate((x) => window.NewportAgents.finn._route(x), u);
    ok(`finn: "${u}" -> ${want}`, got.id === want, got.id === want ? "" : `got ${got.id}`);
  }

  await mkdir(SHOTS, { recursive: true });
  await page.click(".agent-launcher");
  await page.waitForSelector(".agent-panel:not([hidden])");
  await page.screenshot({ path: path.join(SHOTS, "finn-desktop.png") });
  await page.close();
}

// ----------------------------------------------------------------- Beacon --
console.log("\nBeacon — / (home)");
{
  const { page, events } = await agentPage("/");
  ok("launcher is visible", await page.isVisible('.agent-launcher[data-agent="beacon"]'));
  ok("hero CTA is revealed", await page.isVisible('[data-agent-open="beacon"]'));

  await page.click('[data-agent-open="beacon"]');
  await page.waitForSelector(".agent-msg--user", { timeout: 5000 });
  ok("CTA seeds the first question", /Talent market insights/i.test(await page.textContent(".agent-msg--user")));
  ok("welcome shows his role", (await page.textContent(".agent-welcome__sub")) === "Newport's AI Orchestrator".replace("'", "’"));
  ok("beacon_opened fired", events.some((e) => e.e === "beacon_opened"));
  ok("market_query fired", events.some((e) => e.e === "beacon_market_query"));

  await page.waitForSelector(".agent-msg--agent:not(:has(.agent-typing))", { timeout: 5000 });

  // The guardrail that matters: no invented numbers, anywhere, ever.
  for (const q of ["what's the average salary for a security engineer?",
                   "how many IAM engineers are there in Dallas?",
                   "what's the time to fill for a plant manager?",
                   "is Acme Corp hiring right now?"]) {
    await page.fill(".agent-form textarea", q);
    await page.press(".agent-form textarea", "Enter");
    await page.waitForTimeout(1100);
  }
  const transcript = await page.textContent(".agent-panel__body");
  ok("no dollar figures in any answer", !/\$\s?[\d,]/.test(transcript));
  ok("no percentages in any answer", !/\d+(\.\d+)?\s?%/.test(transcript));
  ok("no invented counts", !/\b\d{2,}\s+(engineers|candidates|people|professionals|roles)\b/i.test(transcript));
  ok("says what he can't verify", /(won’t|won't|don’t|don't)\s+(give|have|estimate|tell|offer|quote)/i.test(transcript));

  const BROUTES = [
    ["what's the average salary for this role", "salary"],
    ["what should we pay a VP of engineering", "salary"],
    ["how many candidates are available", "availability"],
    ["is this a hard market to hire in", "availability"],
    ["what are the hiring trends right now", "trends"],
    ["did they just raise a series B", "signals_intel"],
    ["help me build a workforce strategy", "strategy"],
    ["can you build an offshore team", "offshore"],
    ["we need to hire recruiters", "recruiters"],
    ["thinking about an acquisition", "ma"],
    ["can you send me your NDA", "nda"],
    ["is our conversation confidential", "privacy"],
    ["tell me about cybersecurity", "industries"],
    ["what does a market map give me", "market"],
    ["how does newport work", "how"],
    ["who are you", "identity"],
    ["hello", "greeting"],
    ["what do you charge", "handoff"],
    ["send me an MSA", "handoff"],
    ["I want to talk to a person", "handoff"],
    ["how do I start a search", "handoff"],
    ["what is the airspeed of a swallow", "unknown"],
  ];
  for (const [u, want] of BROUTES) {
    const got = await page.evaluate((x) => window.NewportAgents.beacon._route(x), u);
    ok(`beacon: "${u}" -> ${want}`, got.id === want, got.id === want ? "" : `got ${got.id}`);
  }

  await page.screenshot({ path: path.join(SHOTS, "beacon-desktop.png") });
  await page.close();
}

// ------------------------------------------------------------ cross-agent --
console.log("\nshared behaviour");
{
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(BASE + "/", { waitUntil: "networkidle" });
  await m.click(".agent-launcher");
  await m.waitForSelector(".agent-panel:not([hidden])");
  const box = await m.locator(".agent-panel").boundingBox();
  ok("mobile panel fits the viewport", box.width <= 390 && box.x >= 0 && box.height <= 844,
     `${Math.round(box.width)}x${Math.round(box.height)}`);
  await m.screenshot({ path: path.join(SHOTS, "beacon-mobile.png") });
  await m.close();

  const a = await browser.newPage({ viewport: { width: 1280, height: 1400 } });
  await a.goto(BASE + "/agentic-platform/meet-the-agents/", { waitUntil: "networkidle" });
  ok("four agents render", (await a.locator(".char").count()) === 4);
  const chars = await a.textContent(".chars");
  ok("all four are named", ["Duke", "Scout", "Finn", "Beacon"].every((n) => chars.includes(n)));
  // The portraits are the Brand Book studio portraits, each shown whole: drawn, uncropped, inside its card.
  const portraits = await a.evaluate(async () => {
    const out = [];
    for (const img of document.querySelectorAll(".char__img")) {
      img.loading = "eager";
      img.scrollIntoView();
      if (!img.complete) await new Promise((r) => { img.onload = img.onerror = r; });
      const box = img.getBoundingClientRect(), media = img.parentElement.getBoundingClientRect();
      out.push({
        file: img.getAttribute("src").split("/").pop(),
        loaded: img.currentSrc.split("/").pop(),
        loadedWidth: img.naturalWidth,
        drawnWidth: box.width,
        drawn: img.naturalWidth > 0,
        whole: Math.abs(box.width / box.height - img.naturalWidth / img.naturalHeight) < 0.01,
        inside: box.left >= media.left - 0.5 && box.right <= media.right + 0.5 && box.top >= media.top - 0.5 && box.bottom <= media.bottom + 0.5,
        ground: getComputedStyle(img.parentElement).backgroundColor,
      });
    }
    return out;
  });
  ok("portraits are the Brand Book files", portraits.map((p) => p.file).join() === "duke.jpg,scout.jpg,finn.webp,beacon.jpg", JSON.stringify(portraits.map((p) => p.file)));
  ok("every portrait is drawn", portraits.every((p) => p.drawn), JSON.stringify(portraits));
  // The pages load a right-sized copy, never the full Brand Book file: about ten
  // times the pixels a card can show. Sharp still means at least 1x the drawn size.
  ok("each card loads a smaller copy of its portrait, not the original", portraits.every((p) => /-(360|720)\.webp$/.test(p.loaded) && p.loadedWidth >= p.drawnWidth), JSON.stringify(portraits.map((p) => `${p.loaded} for ${Math.round(p.drawnWidth)}px`)));
  {
    const { statSync } = await import("node:fs");
    const m = JSON.parse(await readFile(path.join(DIST, "..", "src/assets/portraits/manifest.json"), "utf8"));
    const off = [], sizes = [];
    for (const [file, o] of Object.entries(m)) for (const [w, c] of Object.entries(o.copies)) {
      const f = path.join(DIST, "assets/portraits", `${file.replace(/\.[a-z]+$/, "")}-${w}.webp`);
      let bytes = 0; try { bytes = statSync(f).size; } catch {}
      if (bytes !== c.bytes) off.push(`${path.basename(f)} is missing or changed`);
      // Whole picture, only resized: the copy keeps the original's proportions to the pixel.
      if (Math.abs(c.height - Math.round((o.height / o.width) * w)) > 1) off.push(`${path.basename(f)} is not the original's shape`);
      if (+w === 360) sizes.push(bytes);
    }
    const homeKb = Math.round(sizes.reduce((a, b) => a + b, 0) / 1024);
    ok("portrait copies are published, whole, and light (home's four under 80 KB)", Object.keys(m).join() === "duke.jpg,scout.jpg,finn.webp,beacon.jpg" && off.length === 0 && sizes.length === 4 && homeKb < 80, off.join(" ") || `${homeKb} KB`);
  }
  ok("every portrait is shown whole, uncropped", portraits.every((p) => p.whole && p.inside), JSON.stringify(portraits));
  ok("every portrait sits on its own light ground", portraits.every((p) => /^rgb\((2[2-5]\d), (2[2-5]\d), (2[2-5]\d)\)$/.test(p.ground)), JSON.stringify(portraits.map((p) => p.ground)));
  const launcherAvatar = await a.evaluate(() => { const i = document.querySelector(".agent-launcher__avatar img"); return i && { src: i.getAttribute("src").split("/").pop(), drawn: i.complete && i.naturalWidth === 128 }; });
  ok("launcher avatar is drawn", !!launcherAvatar && launcherAvatar.drawn, JSON.stringify(launcherAvatar));
  await a.evaluate(() => window.scrollTo(0, 0));
  await a.screenshot({ path: path.join(SHOTS, "agents-page.png"), fullPage: true });
  await a.close();

  // Header: nav labels stay on one line and nothing overflows, at each tier.
  const header = async (width, height = 800) => {
    const h = await browser.newPage({ viewport: { width, height } });
    await h.goto(BASE + "/", { waitUntil: "networkidle" });
    const m = await h.evaluate(() => {
      const box = (el) => el.getBoundingClientRect();
      const nav = document.querySelector(".nav");
      const inner = document.querySelector(".site-header .container");
      const edge = box(inner).right - parseFloat(getComputedStyle(inner).paddingRight);
      return {
        navShown: getComputedStyle(nav).display !== "none",
        wrapped: [...nav.children].filter((el) => box(el).height > 48).length,
        overflow: Math.round(box(nav).right - edge),
        brandSquashed: box(document.querySelector(".site-header .brand img")).width < 100,
        headerH: Math.round(box(inner).height),
        pageOverflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    return { h, m };
  };
  for (const width of [1920, 1366, 1181, 1180, 1041]) {
    const { h, m } = await header(width);
    ok(`header fits on one line at ${width}px`, m.navShown && m.wrapped === 0 && m.overflow <= 0 && !m.brandSquashed && !m.pageOverflow,
      JSON.stringify(m));
    await h.close();
  }
  {
    const { h, m } = await header(1040);
    ok("nav collapses to the menu button at 1040px", !m.navShown && (await h.isVisible(".nav-toggle")) && !m.pageOverflow);
    await h.close();
  }
  {
    const { h, m } = await header(390, 700);
    ok("phone header is compact", m.headerH <= 76, `${m.headerH}px`);
    await h.click(".nav-toggle");
    const menu = await h.evaluate(() => {
      const r = document.querySelector(".nav").getBoundingClientRect();
      return { bottom: Math.round(r.bottom), vh: innerHeight };
    });
    ok("open phone menu stays within the screen", menu.bottom <= menu.vh, `${menu.bottom}/${menu.vh}`);
    const subShown = () => h.evaluate(() =>
      [...document.querySelectorAll(".nav__menu")].filter((el) => getComputedStyle(el).display !== "none").length);
    ok("phone submenus start closed", (await subShown()) === 0);
    await h.click(".nav__trigger");
    ok("a phone submenu opens from its button", (await subShown()) === 1);
    await h.close();
  }
  // Keyboard: submenus are reachable without a mouse, and the page has a skip link.
  {
    const k = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    await k.goto(BASE + "/", { waitUntil: "networkidle" });
    ok("skip link comes first and has a target", await k.evaluate(() =>
      document.querySelector("a, button").classList.contains("skip-link") && !!document.querySelector("main#main")));
    const state = () => k.evaluate(() => {
      const g = document.querySelector(".nav__group");
      return {
        expanded: g.querySelector(".nav__trigger").getAttribute("aria-expanded"),
        shown: getComputedStyle(g.querySelector(".nav__menu")).display !== "none",
      };
    });
    await k.focus(".nav__trigger");
    await k.keyboard.press("Enter");
    let s = await state();
    ok("submenu opens from the keyboard", s.expanded === "true" && s.shown, JSON.stringify(s));
    await k.keyboard.press("Escape");
    s = await state();
    ok("Escape closes the submenu", s.expanded === "false" && !s.shown, JSON.stringify(s));
    await k.close();
  }
  // The header shrinks on scroll, which moves the page under it. It must settle
  // wherever the page comes to rest, not flip between its two sizes.
  {
    const j = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    await j.goto(BASE + "/contact/", { waitUntil: "networkidle" });
    for (const y of [45, 60, 90, 130]) {
      const flips = await j.evaluate(async (y) => {
        const hdr = document.querySelector(".site-header");
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        document.documentElement.style.scrollBehavior = "auto";
        scrollTo(0, 0);
        for (let i = 0; i < 30; i++) await frame();
        scrollTo(0, y);
        let n = 0, last = hdr.classList.contains("scrolled");
        const t0 = performance.now();
        while (performance.now() - t0 < 1500) {
          await frame();
          const now = hdr.classList.contains("scrolled");
          if (now !== last) { n++; last = now; }
        }
        return n;
      }, y);
      ok(`header settles with the page resting at ${y}px`, flips <= 1, `${flips} size change(s)`);
    }
    await j.close();
  }

  // Footer: the floating launcher must not cover the last row at page end.
  for (const [width, height] of [[1366, 700], [390, 700]]) {
    const f = await browser.newPage({ viewport: { width, height } });
    await f.goto(BASE + "/about/", { waitUntil: "networkidle" });
    await f.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await f.waitForTimeout(700);
    const clear = await f.evaluate(() => {
      const l = document.querySelector(".agent-launcher").getBoundingClientRect();
      return [...document.querySelectorAll(".footer-bottom > *")].every((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom <= l.top || r.right <= l.left || r.top >= l.bottom;
      });
    });
    ok(`launcher clears the footer's last row at ${width}px`, clear);
    // The logo is a vector file in both the header and the footer, and it must actually draw.
    const logos = await f.evaluate(() => [...document.querySelectorAll(".brand img")].map((i) => ({ src: i.getAttribute("src"), drawn: i.complete && i.naturalWidth > 0 })));
    ok(`header and footer logos are the vector file and load at ${width}px`, logos.length === 2 && logos.every((l) => l.src.endsWith("/assets/logo-white.svg") && l.drawn), JSON.stringify(logos));
    if (width === 1366) await f.screenshot({ path: path.join(SHOTS, "footer-clear.png") });
    await f.close();
  }

  // Search markup: articles are articles; the sitemap dates what it can.
  const articleHtml = await readFile(path.join(DIST, "resources/what-is-an-ai-native-recruiting-platform/index.html"), "utf8");
  const lds = [...articleHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((x) => JSON.parse(x[1]));
  const art = lds.find((x) => x["@type"] === "Article");
  ok("article pages carry Article markup", !!art && art.datePublished === "2026-07-06" && !!art.author && !!art.publisher.logo);
  ok("article pages are og:type article", /property="og:type" content="article"/.test(articleHtml) &&
    /property="article:published_time" content="2026-07-06"/.test(articleHtml));
  const homeHtml = await readFile(path.join(DIST, "index.html"), "utf8");
  ok("non-article pages stay og:type website", /property="og:type" content="website"/.test(homeHtml) && !/"@type":"Article"/.test(homeHtml));
  // Structured data: every page below home carries a breadcrumb trail whose last
  // item is the page itself; pages that describe a service say so; home is the WebSite.
  const ldOf = async (file) => [...(await readFile(path.join(DIST, file), "utf8")).matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const typed = (lds, t) => lds.find((x) => x["@type"] === t);
  const rpo = await ldOf("staffing-solutions/rpo/index.html");
  const crumbs = typed(rpo, "BreadcrumbList")?.itemListElement || [];
  ok("breadcrumb trail runs Home > Staffing Solutions > RPO", crumbs.map((c) => c.name).join(" > ") === "Home > Staffing Solutions > RPO", JSON.stringify(crumbs.map((c) => c.name)));
  ok("breadcrumb ends on the page's own URL", crumbs.at(-1)?.item === "https://newportsg.com/staffing-solutions/rpo/" && crumbs.every((c, i) => c.position === i + 1));
  ok("a hiring-model page is marked up as a Service", typed(rpo, "Service")?.name === "RPO" && typed(rpo, "Service")?.provider?.name === "Newport Search Group");
  ok("an industry page is marked up as a Service", !!typed(await ldOf("industries/cybersecurity/index.html"), "Service"));
  const homeLd = await ldOf("index.html");
  ok("home is the WebSite and has no breadcrumb", !!typed(homeLd, "WebSite") && !typed(homeLd, "BreadcrumbList") && !typed(homeLd, "Service"));
  const articleTypes = (await ldOf("resources/what-is-an-ai-native-recruiting-platform/index.html")).map((x) => x["@type"]).sort().join();
  ok("an article keeps its Article markup and gains a breadcrumb", articleTypes === "Article,BreadcrumbList,Organization", articleTypes);
  ok("the About page is not called a Service", !typed(await ldOf("about/index.html"), "Service"));

  // Share images: one per page, drawn from the page's own eyebrow and headline.
  // The manifest records what the committed pictures say; if a headline changes
  // and the pictures are not redrawn, this fails and names the command.
  {
    const { createRequire } = await import("node:module");
    const req = createRequire(import.meta.url);
    const ROOT = path.resolve(DIST, "..");
    const { shareItems, manifestOf, fileFor } = req(path.join(ROOT, "src/share-images.js"));
    const items = shareItems(req(path.join(ROOT, "src/content.js")).pages, req(path.join(ROOT, "src/articles.js")).articles);
    const committed = JSON.parse(await readFile(path.join(ROOT, "src/assets/share/manifest.json"), "utf8"));
    ok("share images match the pages' headlines (else run scripts/share-images.mjs)", JSON.stringify(committed) === JSON.stringify(manifestOf(items)));
    const bad = [];
    for (const it of items) {
      const png = await readFile(path.join(DIST, "assets", fileFor(it))).catch(() => null);
      // PNG IHDR: width and height are the two big-endian words after the 16-byte preamble.
      if (!png || png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) bad.push(fileFor(it));
    }
    ok("every page's share image is published at 1200 x 630", items.length >= 25 && bad.length === 0, bad.join(" ") || `${items.length} images`);
    const og = async (file) => (await readFile(path.join(DIST, file), "utf8")).match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    ok("home keeps its long-standing share image URL", (await og("index.html")) === "https://newportsg.com/assets/og-image.png");
    ok("a section page carries its own share image", (await og("staffing-solutions/rpo/index.html")) === "https://newportsg.com/assets/share/staffing-solutions-rpo.png");
    const art = "resources/what-is-an-ai-native-recruiting-platform/index.html";
    ok("an article carries its own share image, in its markup too", (await og(art)) === "https://newportsg.com/assets/share/resources-what-is-an-ai-native-recruiting-platform.png" && typed(await ldOf(art), "Article").image === (await og(art)));
    ok("the 404 page falls back to the home image", (await og("404.html")) === "https://newportsg.com/assets/og-image.png");
  }

  // /llms.txt: the plain-text map for AI assistants. Every link in it is a real page.
  const llms = await readFile(path.join(DIST, "llms.txt"), "utf8");
  ok("llms.txt opens with the site name and a summary", /^# Newport Search Group\n\n> Newport Search Group is an AI-native recruiting platform\./.test(llms));
  const llmsLinks = [...llms.matchAll(/\]\((https:\/\/newportsg\.com[^)]*)\)/g)].map((m) => m[1]);
  const missing = [];
  for (const u of llmsLinks) { try { await readFile(path.join(DIST, new URL(u).pathname, "index.html")); } catch { missing.push(u); } }
  ok("every llms.txt link is a built page", llmsLinks.length >= 20 && missing.length === 0, missing.join(" ") || `${llmsLinks.length} links`);
  ok("llms.txt links use the trailing-slash form", llmsLinks.every((u) => u.endsWith("/")));
  const feedCount = ((await readFile(path.join(DIST, "feed.xml"), "utf8")).match(/<item>/g) || []).length;
  const llmsArticles = (llms.match(/\/resources\/[a-z0-9-]+\/\)/g) || []).length;
  ok("llms.txt lists every article in the feed", feedCount > 0 && llmsArticles === feedCount, `${llmsArticles} of ${feedCount}`);
  ok("llms.txt points at /jobs and lists no individual role", /\/jobs\/\)/.test(llms) && !/\/jobs\/[a-z0-9-]+\//.test(llms));
  const sitemap = await readFile(path.join(DIST, "sitemap.xml"), "utf8");
  ok("sitemap dates articles", /what-is-an-ai-native-recruiting-platform\/<\/loc><lastmod>2026-07-06<\/lastmod>/.test(sitemap));
  ok("sitemap does not invent dates for static pages", /<loc>https:\/\/newportsg\.com\/about\/<\/loc><\/url>/.test(sitemap));

  // Pages are served from /route/. A slash-less link, canonical or sitemap entry
  // costs a redirect on every click and points crawlers at a redirecting URL.
  const slashless =[...homeHtml.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1])
    .filter((h) => !h.endsWith("/") && !/\.[a-z0-9]+$/i.test(h));
  ok("internal links use the trailing-slash form", slashless.length === 0, slashless.slice(0, 3).join(" "));
  ok("canonical uses the trailing-slash form", /<link rel="canonical" href="https:\/\/newportsg\.com\/resources\/[^"]+\/" \/>/.test(articleHtml));
  ok("sitemap lists only trailing-slash URLs", !/<loc>[^<]*[^\/]<\/loc>/.test(sitemap));

  const r = await browser.newPage();
  await r.goto(BASE + "/agentic-platform/duke-and-scout/", { waitUntil: "networkidle" });
  ok("legacy agents URL redirects", r.url().includes("meet-the-agents"), r.url());
  await r.close();
}

// --------------------------------------------------------------- home page --
// The hero says what a client gets, and each audience has its own door under it.
console.log("\nhome page");
{
  const h = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await h.goto(BASE + "/", { waitUntil: "networkidle" });
  ok("hero headline leads with the outcome", (await h.textContent(".hero h1")).trim() === "Reach the talent others miss.");
  const doors = await h.$$eval("#start a.card", (as) => as.map((a) => ({ title: a.querySelector("h3").textContent, href: a.getAttribute("href"), cta: a.querySelector(".arrow").textContent })));
  ok("three doors: employers, staffing firms, candidates", doors.map((d) => d.title).join("|") === "For employers|For staffing firms|For candidates", JSON.stringify(doors));
  ok("each door names where it leads", doors.length === 3 && doors.every((d) => !/learn more/i.test(d.cta)), JSON.stringify(doors.map((d) => d.cta)));
  const first = await h.evaluate(() => { const hero = document.querySelector(".hero"), start = document.querySelector("#start"); return hero.nextElementSibling === start; });
  ok("the doors sit straight under the hero", first);
  for (const d of doors) {
    const res = await h.request.get(new URL(d.href, BASE + "/").href);
    ok(`door "${d.title}" opens a real page`, res.status() === 200, `${d.href} -> ${res.status()}`);
  }
  await h.screenshot({ path: path.join(SHOTS, "home-top.png") });
  await h.close();
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  ok("no sideways scroll on a phone", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await p.screenshot({ path: path.join(SHOTS, "home-top-phone.png"), fullPage: false });
  await p.close();
}

// ------------------------------------------------------ how a search runs --
// The platform page shows the search stage by stage. Each stage pairs an agent's
// work with a recruiter's decision, and the copy never has an agent send, decide
// or hire. No timings appear: none are published.
console.log("\nhow a search runs");
{
  const h = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await h.goto(BASE + "/agentic-platform/", { waitUntil: "networkidle" });
  const steps = await h.$$eval("#how-a-search-runs ol.steps > li", (lis) => lis.map((li) => ({
    title: li.querySelector(".step__title").textContent,
    agent: li.querySelector('[data-who="agent"] .step__who').textContent,
    agentText: li.querySelector('[data-who="agent"] p').textContent,
    recruiter: li.querySelector('[data-who="recruiter"] p').textContent,
    img: li.querySelector('[data-who="agent"] img'),
    drawn: (() => { const i = li.querySelector('[data-who="agent"] img'); i.loading = "eager"; return i.getAttribute("src"); })(),
  })));
  ok("four stages, in order", steps.map((s) => s.title).join("|") === "The brief|The search|The outreach|The decision", JSON.stringify(steps.map((s) => s.title)));
  ok("each stage names its agent", steps.map((s) => s.agent).join("|") === "Scout|Duke|Finn|Beacon");
  ok("each stage has a recruiter decision", steps.every((s) => s.recruiter.trim().length > 20));
  ok("no agent sends, decides or hires", steps.every((s) => !/\b(sends?|decides?|hires?|approves?|submits?)\b/i.test(s.agentText)), JSON.stringify(steps.map((s) => s.agentText)));
  // The step counters (1 to 4) are the only digits allowed in the section.
  const text = await h.$eval("#how-a-search-runs", (el) => { const c = el.cloneNode(true); c.querySelectorAll(".step__n").forEach((n) => n.remove()); return c.textContent; });
  ok("no figure or timing is stated", !/\d/.test(text), text.match(/\S*\d\S*/g)?.join(" "));
  for (const s of steps) {
    const res = await h.request.get(new URL(s.drawn, BASE + "/").href);
    ok(`${s.agent}'s avatar is served`, res.status() === 200, s.drawn);
  }
  await h.close();
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + "/agentic-platform/", { waitUntil: "networkidle" });
  ok("stages stack on a phone without sideways scroll", await p.evaluate(() => {
    const lis = [...document.querySelectorAll("#how-a-search-runs ol.steps > li")];
    const oneColumn = lis.every((li, i) => i === 0 || li.getBoundingClientRect().top > lis[i - 1].getBoundingClientRect().top);
    return oneColumn && document.documentElement.scrollWidth <= window.innerWidth;
  }));
  await p.close();
}

// ----------------------------------------------------------- accessibility --
// Guards for the defects an axe audit found in December 2026: headings that
// skipped a level on every page, and grey text too faint to read on light
// grounds. Both are checked on every built page, with no extra dependency.
console.log("\naccessibility");
{
  const { readdir } = await import("node:fs/promises");
  const walkPages = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) => e.isDirectory() ? walkPages(path.join(dir, e.name)) : e.name === "index.html" ? [path.join(dir, e.name)] : []))).flat();
  const files = (await walkPages(DIST)).filter((f) => !/duke-and-scout|what-is-an-agentic-staffing-company/.test(f)); // redirect stubs
  const routes = files.map((f) => "/" + path.relative(DIST, path.dirname(f)).split(path.sep).join("/") + "/").map((r) => r === "//" ? "/" : r);

  // Heading order, from the markup: one h1, and no level skipped on the way down.
  const badHeadings = [];
  for (const f of files) {
    const levels = [...(await readFile(f, "utf8")).matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
    const h1s = levels.filter((l) => l === 1).length;
    const skip = levels.findIndex((l, i) => i > 0 && l > levels[i - 1] + 1);
    if (h1s !== 1 || levels[0] !== 1 || skip !== -1) badHeadings.push(`${path.relative(DIST, f)} [${levels.join("")}]`);
  }
  ok("every page has one h1 and no skipped heading level", files.length >= 25 && badHeadings.length === 0, badHeadings.slice(0, 4).join(" ") || `${files.length} pages`);

  // Text contrast, measured in the browser: every element that holds text is
  // compared with the solid ground behind it. Text over a picture or a gradient
  // is skipped, since no single ratio describes it.
  const a = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: "reduce" });
  const faint = [];
  let measured = 0;
  for (const r of routes) {
    await a.goto(BASE + r, { waitUntil: "load" });
    const res = await a.evaluate(() => {
      const rgba = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
      const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
      const groundOf = (el) => {
        const layers = [];
        for (let n = el; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.backgroundImage !== "none") return null; // picture or gradient
          const bg = rgba(cs.backgroundColor);
          if (bg.a > 0) { layers.push(bg); if (bg.a === 1) break; }
        }
        let ground = { r: 255, g: 255, b: 255, a: 1 };
        for (const l of layers.reverse()) ground = over(l, ground);
        return ground;
      };
      const out = []; let n = 0;
      for (const el of document.querySelectorAll("body *")) {
        if (!el.childNodes.length || ![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
        const cs = getComputedStyle(el), box = el.getBoundingClientRect();
        if (cs.visibility === "hidden" || cs.display === "none" || box.width === 0 || box.height === 0 || el.closest("[hidden],[aria-hidden='true'],.skip-link,.sr-only,select,option")) continue;
        if (cs.webkitTextFillColor && rgba(cs.webkitTextFillColor).a === 0) continue; // gradient-filled accent word
        let dim = 1; for (let p = el; p; p = p.parentElement) dim *= +getComputedStyle(p).opacity;
        const ground = groundOf(el); if (!ground) continue;
        const ink = rgba(cs.color); const shown = over({ ...ink, a: ink.a * dim }, ground);
        const l1 = lum(shown), l2 = lum(ground), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const px = parseFloat(cs.fontSize), large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
        n++;
        if (ratio < (large ? 3 : 4.5)) out.push(`${el.className || el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}:1`);
      }
      return { out, n };
    });
    measured += res.n;
    for (const o of res.out) faint.push(`${r} ${o}`);
  }
  await a.close();
  ok("no text is too faint to read on its ground (4.5:1, 3:1 large)", measured > 1500 && faint.length === 0, faint.slice(0, 5).join(" | ") || `${measured} text elements on ${routes.length} pages`);
}

// --------------------------------------------------------- contact intents --
// The site's main button must lead somewhere that captures the request, and the
// contact page must fit why the visitor came.
console.log("\ncontact intents");
{
  const c = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const at = async (q) => { await c.goto(BASE + "/contact/" + q, { waitUntil: "networkidle" }); };
  const state = () => c.evaluate(() => ({
    h1: document.querySelector(".breadcrumb-hero h1").textContent.trim(),
    need: document.querySelector("#hiringNeed").value,
    button: document.querySelector('form[data-contact] button[type="submit"]').textContent.trim(),
    message: document.querySelector('label[for="message"]').textContent.trim(),
    hidden: [...document.querySelectorAll("form[data-contact] .field")].filter((f) => !f.classList.contains("field--trap") && getComputedStyle(f).display === "none").map((f) => f.querySelector("input,textarea,select").name),
  }));
  await at("");
  const plain = await state();
  ok("no intent: the general form", plain.h1 === "Let's build your team." && plain.button === "Send message" && plain.hidden.length === 0, JSON.stringify(plain));
  await at("?intent=consultation");
  const consult = await state();
  ok("consultation intent fits the page", consult.h1 === "Book a consultation." && consult.need === "Schedule a Consultation" && consult.button === "Request a consultation" && /when you are free/.test(consult.message), JSON.stringify(consult));
  await at("?intent=talent");
  const talent = await state();
  ok("talent intent fits the page", talent.h1 === "Request talent." && talent.need === "Request Talent" && talent.button === "Request talent", JSON.stringify(talent));
  await at("?intent=subscribe");
  const sub = await state();
  ok("subscribe intent asks only for what it needs", sub.need === "Newsletter Subscription" && sub.button === "Subscribe" && sub.hidden.join() === "phone,message", JSON.stringify(sub));
  await at("?intent=candidate");
  const cand = await state();
  const candNote = await c.textContent(".form-intent-note");
  ok("candidate intent speaks to a candidate, not an employer", cand.h1 === "Tell us what you're looking for." && cand.button === "Send my details" && cand.need === "Candidate: looking for a role" && cand.hidden.join() === "hiringNeed" && (await c.textContent('label[for="company"]')) === "Current employer (optional)", JSON.stringify(cand));
  ok("candidate form says it cannot take a file and where a resume goes", /cannot take attachments/.test(candNote) && /Apply now/.test(candNote) && (await c.locator('form[data-contact] input[type="file"]').count()) === 0, candNote);
  await at("?intent=%3Cscript%3E");
  const junk = await state();
  ok("an unknown intent leaves the general form", junk.h1 === plain.h1 && junk.button === plain.button && junk.need === plain.need);
  await c.close();

  // No button anywhere opens a blank email in place of the request form.
  const { readdir } = await import("node:fs/promises");
  const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name === "index.html" ? [path.join(dir, e.name)] : []))).flat();
  const offenders = [];
  let consultButtons = 0;
  for (const file of await walk(DIST)) {
    const html = await readFile(file, "utf8");
    for (const m of html.matchAll(/<a class="btn[^"]*" href="([^"]*)"[^>]*>([^<]*)<\/a>/g)) {
      if (/consultation/i.test(m[2])) { consultButtons++; if (m[1] !== "/contact/?intent=consultation") offenders.push(`${path.relative(DIST, file)} -> ${m[1]}`); }
      else if (/^mailto:/.test(m[1]) && !/agent/.test(m[0])) offenders.push(`${path.relative(DIST, file)} -> ${m[1]} (${m[2]})`);
    }
  }
  ok("every consultation button opens the request form", consultButtons >= 8 && offenders.length === 0, offenders.join(" ") || `${consultButtons} buttons`);

  // The site has no upload. Nothing on it, and nothing Finn says, may promise one.
  const promises = [];
  for (const file of await walk(DIST)) {
    const text = (await readFile(file, "utf8")).replace(/<script[^>]*>.*?<\/script>/gs, "");
    const hit = text.match(/submit your resume|upload your resume|resume form/i);
    if (hit) promises.push(`${path.relative(DIST, file)}: "${hit[0]}"`);
  }
  const finnSrc = await readFile(path.join(DIST, "finn.js"), "utf8").catch(() => "");
  const finnHit = finnSrc.match(/submit your resume|upload your resume|resume form|resume through the/i);
  ok("no page or Finn answer promises a resume upload", promises.length === 0 && finnSrc.length > 0 && !finnHit, promises.join(" ") || (finnHit ? `finn.js: "${finnHit[0]}"` : ""));
}

// ----------------------------------------------------------- contact form --
// The form must never swallow an enquiry: it either reaches the endpoint or
// hands the visitor a prefilled email. These checks never touch a real
// endpoint — data-endpoint is always overridden or removed first.
console.log("\ncontact form");
{
  const LEAD = { name: "Ada Lovelace", company: "Analytical Engines", email: "ada@example.test",
    phone: "555 0100", message: "We need two IAM engineers." };
  const open = async (endpoint) => {
    const page = await browser.newPage();
    const events = [];
    await page.exposeFunction("__contactEvent", (e, d) => events.push({ e, d }));
    await page.addInitScript(() => {
      document.addEventListener("newport-contact", (ev) => window.__contactEvent(ev.detail.event, ev.detail.data));
    });
    page.on("pageerror", (e) => errors.push(`/contact/: ${e}`));
    await page.goto(BASE + "/contact/?intent=recruiter", { waitUntil: "networkidle" });
    await page.evaluate((url) => {
      const f = document.querySelector("form[data-contact]");
      if (url) f.setAttribute("data-endpoint", url); else f.removeAttribute("data-endpoint");
    }, endpoint);
    return { page, events };
  };
  const fill = async (page) => {
    for (const [k, v] of Object.entries(LEAD)) await page.fill(`#${k}`, v);
  };
  const send = (page) => page.click('form[data-contact] button[type="submit"]');
  const tone = (page) => page.getAttribute(".form-status", "data-tone");

  // No endpoint -> prefilled email, and the visitor is told.
  let { page, events } = await open(null);
  ok("demo handler is gone", (await page.locator("form[data-demo]").count()) === 0);
  ok("?intent= preselects the hiring need", (await page.inputValue("#hiringNeed")) === "Staffing Firm — Hire Recruiters");
  await send(page);
  ok("empty required fields block the submit", (await page.textContent(".form-status")) === "");
  await fill(page);
  await send(page);
  await page.waitForSelector("[data-contact-fallback]");
  const href = decodeURIComponent(await page.getAttribute("[data-contact-fallback]", "href"));
  ok("no endpoint -> prefilled email fallback", href.startsWith("mailto:") && href.includes(LEAD.name) &&
    href.includes(LEAD.message) && href.includes("Staffing Firm"), href.slice(0, 60));
  ok("fallback keeps what the visitor typed", (await page.inputValue("#message")) === LEAD.message);
  ok("fallback event fired", events.some((e) => e.e === "contact_form_email_fallback"));
  ok("no field values in analytics", !JSON.stringify(events).includes("ada@") && !JSON.stringify(events).includes("Lovelace"), "no PII");
  await page.close();

  // Endpoint accepts -> JSON POST, confirmation, cleared form.
  ({ page, events } = await open(BASE + "/__contact"));
  await fill(page);
  await send(page);
  await page.waitForSelector('.form-status[data-tone="ok"]');
  const sent = posts[0] || { headers: {}, body: {} };
  ok("endpoint receives one JSON POST", posts.length === 1 && /application\/json/.test(sent.headers["content-type"] || "") &&
    /application\/json/.test(sent.headers.accept || ""));
  ok("payload carries every field", Object.entries(LEAD).every(([k, v]) => sent.body[k] === v) &&
    sent.body.hiringNeed === "Staffing Firm — Hire Recruiters");
  ok("payload carries intent, page and subject", sent.body.intent === "recruiter" && sent.body.page === "/contact/" &&
    /Website enquiry/.test(sent.body._subject || ""));
  ok("visitor sees a confirmation", /Thanks, Ada/.test(await page.textContent(".form-status")));
  ok("form clears after a successful send", (await page.inputValue("#email")) === "");
  ok("submitted event fired", events.some((e) => e.e === "contact_form_submitted"));
  await page.screenshot({ path: path.join(SHOTS, "contact-sent.png") });
  ok("confirmation message is on screen", await page.evaluate(() => {
    const r = document.querySelector(".form-status").getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight;
  }));
  await page.close();

  // Endpoint down -> the enquiry is not lost.
  ({ page } = await open(BASE + "/__contact-down"));
  await fill(page);
  await send(page);
  await page.waitForSelector("[data-contact-fallback]");
  ok("endpoint failure -> email fallback", (await tone(page)) === "warn" &&
    decodeURIComponent(await page.getAttribute("[data-contact-fallback]", "href")).includes(LEAD.message));
  ok("failed send keeps what the visitor typed", (await page.inputValue("#message")) === LEAD.message);
  ok("send button is usable again", await page.isEnabled('form[data-contact] button[type="submit"]'));
  await page.screenshot({ path: path.join(SHOTS, "contact-fallback.png") });
  ok("fallback message is on screen", await page.evaluate(() => {
    const r = document.querySelector(".form-status").getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight;
  }));
  await page.close();

  // Honeypot filled -> looks like success, sends nothing.
  ({ page } = await open(BASE + "/__contact"));
  await fill(page);
  await page.evaluate(() => { document.querySelector('[name="_gotcha"]').value = "http://spam.example"; });
  await send(page);
  await page.waitForSelector('.form-status[data-tone="ok"]');
  ok("honeypot submissions are dropped", posts.length === 1, `${posts.length} POST(s) total`);
  ok("honeypot is hidden from people", await page.evaluate(() => {
    const r = document.querySelector(".field--trap").getBoundingClientRect();
    return r.right < 0;
  }));
  await page.close();
}

ok("no uncaught page errors", errors.length === 0, errors.join(" | "));
void EVENTS;

await browser.close();
server.close();
console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : failures + " CHECK(S) FAILED"}`);
process.exit(failures === 0 ? 0 : 1);
