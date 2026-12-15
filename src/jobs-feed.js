// ============================================================================
// Build-time job feed — open roles from Newport's Spott job board.
//
// Source: Spott's public job-portal API, scoped by the workspace's public slug
// (site.spottSlug):
//   GET https://api.gospott.com/<slug>/vacancy-portal/jobs?limit=250[&cursor=…]
// It needs no API key and returns exactly what is switched to "Open" on a job's
// Advertising tab in Spott, description included, so one request per page of
// results is the whole feed.
//
// Apply opens the role's page on the Spott job board
// (https://app.spott.io/careers/<slug>/<postingId>), which carries the
// application form — applicants land in Spott on that job.
//
// By default a failure doesn't break the build: the feed returns
// { ok: false, jobs: [] } and /jobs falls back to a link to the Spott board.
// The deploy workflow sets JOBS_FEED_REQUIRED=1 instead, so a failed fetch
// fails the build and the live site (with its job pages) stays up. A board with
// no open roles is not a failure: it returns { ok: true, jobs: [] }.
//   JOBS_FEED=off node build.js          -> skip the fetch (offline builds)
//   JOBS_FEED_URL=https://… node build.js -> read the feed from another URL
// ============================================================================

const API = "https://api.gospott.com";
const BOARD = "https://app.spott.io/careers";
const TIMEOUT_MS = 15000;
const PAGE_SIZE = 250; // the API's maximum
const MAX_PAGES = 20;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Where candidates browse and apply on Spott itself.
const boardUrl = (slug) => `${BOARD}/${slug}/careers`;
const postingUrl = (slug, id) => `${BOARD}/${slug}/${id}`;

// GET JSON with retries: back off and honour Retry-After instead of failing the
// whole feed on one rate-limited or busy response.
async function getJson(url, attempts = 4) {
  for (let i = 1; ; i++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    let res;
    try {
      res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json", "User-Agent": "newportsg.com site build" } });
      if (res.ok) return await res.json();
    } catch (err) {
      if (i >= attempts) throw err;
    } finally {
      clearTimeout(t);
    }
    const retryable = !res || res.status === 429 || res.status >= 500;
    if (!retryable || i >= attempts) throw new Error(`HTTP ${res ? res.status : "error"} for ${url}`);
    const after = res && Number(res.headers.get("retry-after"));
    await sleep(Math.min(after > 0 ? after * 1000 : 2000 * 2 ** (i - 1), 30000));
  }
}

// Job descriptions are recruiter-authored HTML from Spott. Keep a small set of
// formatting tags, strip every attribute, and drop everything else.
const KEEP = new Set(["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "h2", "h3", "h4"]);
function sanitize(html = "") {
  return String(html)
    .replace(/<(script|style|iframe|object|embed|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(\/?)\s*([a-z0-9]+)[^>]*>/gi, (_, close, tag) => {
      let t = tag.toLowerCase();
      if (t === "h1") t = "h2"; // the job title is the page's only h1
      if (t === "h5" || t === "h6") t = "h4";
      if (!KEEP.has(t)) return "";
      return t === "br" ? "<br>" : `<${close}${t}>`;
    })
    .replace(/<p>\s*(?:&nbsp;|\s)*<\/p>/gi, "")
    .trim();
}

// A description's headings sit directly under the page's h1 (the job title), so
// the shallowest level the recruiter used becomes h2 and deeper ones follow with
// no level skipped. Screen-reader users move through a page by its headings.
function levelHeadings(html = "") {
  const used = [...new Set([...html.matchAll(/<h([2-4])>/g)].map((m) => +m[1]))].sort();
  if (!used.length) return html;
  return html.replace(/<(\/?)h([2-4])>/g, (_, close, n) => `<${close}h${2 + used.indexOf(+n)}>`);
}

const plain = (html = "") => sanitize(html).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");

// Spott's employment types -> [label shown on the site, schema.org employmentType].
// "permanent" says nothing about hours, so it is not passed to schema.org as full-time.
const EMPLOYMENT = {
  fullTime: ["Full-time", "FULL_TIME"],
  partTime: ["Part-time", "PART_TIME"],
  temporary: ["Temporary", "TEMPORARY"],
  interimOrTemporary: ["Interim", "TEMPORARY"],
  internship: ["Internship", "INTERN"],
  contract: ["Contract", "CONTRACTOR"],
  fixedTermContract: ["Fixed-term contract", "CONTRACTOR"],
  permanent: ["Permanent", "OTHER"],
};

const clean = (v) => (v == null ? "" : String(v).trim());

// One Spott job-board posting -> the job object build.js renders.
function toJob(p, slug) {
  const id = clean(p.id);
  const title = clean(p.externalJobTitle) || "Open role";
  // `location` is deprecated in the API; the first of `locations` is the primary one.
  const loc = (Array.isArray(p.locations) && p.locations[0]) || p.location || {};
  const city = clean(loc.city);
  const region = clean(loc.state) || clean(loc.region);
  const country = clean(loc.countryCode) || clean(loc.country);
  const place = [city, region].filter(Boolean).join(", ") || clean(loc.rawCityCountry) || clean(loc.formattedAddress);
  const mode = clean(p.locationType); // remote | hybrid | onsite | ""
  const location = mode === "remote" ? (place ? `Remote (${place})` : "Remote")
    : mode === "hybrid" ? (place ? `${place} (Hybrid)` : "Hybrid")
    : place;
  const [typeLabel, typeSchema] = EMPLOYMENT[clean(p.employmentType)] || ["", ""];
  const descriptionHtml = levelHeadings(sanitize(p.jobDescription));
  return {
    id,
    // Title slug + the end of the posting id keeps URLs readable and unique.
    // The END of the id, not the start: Spott ids are time-ordered, so two
    // postings made in the same minute share their first block.
    slug: `${slugify(title) || "role"}-${id.replace(/-/g, "").slice(-8)}`,
    title,
    language: clean(p.language),
    location,
    city,
    region,
    country,
    remote: mode === "remote",
    // What the /jobs location filter groups by: the state/region, or "Remote".
    area: region || (mode === "remote" ? "Remote" : ""),
    employmentType: typeLabel,
    employmentTypeRaw: typeSchema ? [typeSchema] : [],
    datePosted: clean(p.publishedAt),
    validThrough: "", // Spott's public feed carries no closing date
    descriptionHtml,
    // Card blurb: body text only, so it doesn't open with "About the Role" etc.
    summary: plain(descriptionHtml.replace(/<h[2-4]>[\s\S]*?<\/h[2-4]>/g, " ")
      .replace(/<p>\s*<(strong|b)>[^<]{0,60}<\/\1>\s*<\/p>/g, " ")).slice(0, 220),
    url: postingUrl(slug, id),
    // The application form is on the posting's own page.
    applyUrl: postingUrl(slug, id),
  };
}

async function fetchJobs(slug) {
  if ((process.env.JOBS_FEED || "").toLowerCase() === "off") return { ok: false, skipped: true, jobs: [] };
  slug = clean(slug);
  const feed = clean(process.env.JOBS_FEED_URL) || (slug ? `${API}/${encodeURIComponent(slug)}/vacancy-portal/jobs` : "");
  if (!feed) return { ok: false, jobs: [] };
  try {
    const postings = [];
    let cursor = null;
    for (let page = 0; page < MAX_PAGES; page++) {
      const url = `${feed}${feed.includes("?") ? "&" : "?"}limit=${PAGE_SIZE}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const data = await getJson(url);
      if (!data || !Array.isArray(data.publicJobBoardPostings)) throw new Error("unexpected response shape");
      postings.push(...data.publicJobBoardPostings);
      cursor = data.pagination && data.pagination.cursor;
      if (!cursor) break;
    }
    const seen = new Set();
    const jobs = postings.filter((p) => p && p.id && !seen.has(p.id) && seen.add(p.id)).map((p) => toJob(p, slug));
    jobs.sort((a, b) => (b.datePosted || "").localeCompare(a.datePosted || ""));
    return { ok: true, jobs, source: feed };
  } catch (err) {
    console.warn(`! Job feed unavailable (${err.message}) — /jobs will link to the Spott job board instead.`);
    return { ok: false, jobs: [], source: feed };
  }
}

module.exports = { fetchJobs, toJob, sanitize, levelHeadings, slugify, boardUrl, postingUrl };
