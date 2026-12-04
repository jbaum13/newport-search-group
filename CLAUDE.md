# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working in this repo

Open it as its own project — `cd ~/code/newport-search-group && claude` — rather than from the home directory. This file and `AGENTS.md` are then the full context; nothing about this site needs to be carried in from outside.

- `npm test` before you push. It builds and runs the smoke test, and it is the same thing CI runs on the PR.
- Never hand-edit `dist/` or `WIX-CONTENT.md`. Both are generated; CI fails the build if the Wix export has drifted from `src/content.js`.
- `main` deploys to newportsg.com on every push. Work on a branch and open a PR.

## What this is

Marketing website for Newport Search Group ("Human Connection. Agentic Execution.") — a zero-dependency static-site generator. There is no `npm install`; plain Node >= 18 only. One content source (`src/content.js`) drives both the live website (`dist/`) and a paste-ready Wix document (`WIX-CONTENT.md`), so the two never drift.

## Commands

```bash
node build.js            # generate dist/ (26 pages + sitemap + robots)
node build.js --wix      # also regenerate WIX-CONTENT.md  (= npm run build)
npm run preview          # build --wix, then serve dist/ at http://localhost:8766
npm run clean            # rm -rf dist
BASE_PATH=/newport-search-group npm run build:site   # sub-path build (GitHub Pages project site)
```

```bash
npm test                 # build, then run the agent smoke test (skips if Playwright is absent)
FINN_ENDPOINT=https://… BEACON_ENDPOINT=https://… node build.js   # point the agents at real services
JOBS_FEED=off node build.js                                          # skip the Manatal job fetch (offline)
CONTACT_ENDPOINT=https://… node build.js                             # where the contact form posts
```

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on every push to `main`, auto-detecting the Pages base path. `.github/workflows/test.yml` runs the smoke test on every pull request and fails if `WIX-CONTENT.md` has drifted from `src/content.js` — regenerate it with `node build.js --wix` and commit the result.

## How build.js produces dist/

`build.js` requires `src/content.js` (site meta, nav, footer, pages, agent roster, CTA blocks, SEO keywords) and `src/articles.js`, then renders each page's array of typed sections (`hero`, `cards`, `split`, `list`, `stats`, `cta`, `form`, …) to HTML with shared header/footer chrome. Routes map to pretty URLs: `/a/b` → `dist/a/b/index.html`. It also:

- copies `src/styles.css` / `src/main.js` / `src/assets/` into `dist/`, cache-busting CSS/JS URLs with a short content hash;
- prefixes all internal links with `BASE_PATH` when set (absolute/`mailto:`/`tel:` URLs are left alone);
- writes every internal link, canonical tag and sitemap entry in the trailing-slash form (`/about/`), because GitHub Pages answers `/about` with a redirect. Keep routes in `src/content.js` slash-less; `hrefFor()` / `absUrl()` add the slash. Links written by hand in `src/finn.js` and `src/beacon.js` carry it themselves;
- renders `src/articles.js` entries under `/resources/<slug>`, sorted by date;
- renders the right agent's launcher into every page and injects `window.NEWPORT_AGENT_CONFIG` (see **Agents** below);
- carries inline SVG line-icons keyed by a card's `icon:` field (unknown keys render nothing), and degrades image sections to placeholders when the asset file is missing from `src/assets/`;
- with `--wix`, additionally writes `WIX-CONTENT.md` (theme, fonts, menu, per-page SEO, and every section's copy for pasting into the Wix Editor).

## Agents (Finn & Beacon)

Two conversational agents share one runtime. **`AGENTS.md` is the reference** — read it before changing their answers, routing order, or the adapter.

- `src/agent-core.js` is the agent-agnostic runtime; `src/finn.js` and `src/beacon.js` are profiles (identity, quick actions, guardrails, knowledge layer); `src/agent.css` styles them all, with per-agent accents on `[data-agent]`.
- **One agent per page.** `agentForRoute()` in `build.js` sends candidates to Finn (`/jobs`, `/contact`, `/resources/*`) and everyone else to Beacon. Two floating launchers on one page would be noise; the smoke test asserts exactly one.

Three rules that are easy to get wrong:

- **No agent holds a credential.** This site is static; `FINN_ENDPOINT` / `BEACON_ENDPOINT` are build-time URLs to services you run, and those hold the keys.
- **Answers from a remote endpoint render as text, never HTML.** Only the built-in knowledge layers emit markup.
- **Beacon never states a number.** No market statistic, comp benchmark, or named company's hiring activity — he has no verified dataset connected, and the smoke test fails the build if a figure appears in his transcript. Keep new answers number-free until a real source is wired in.

The `agentCta` section type drops a contextual block into any page (`agent:` picks who, `seed:` pre-sends their first question).

## Editing rules

- **All copy lives in `src/content.js`** — edit data there, never hand-edit `dist/` (generated) or `WIX-CONTENT.md` (generated by `--wix`).
- Agent answers live in the `kb` arrays in `src/finn.js` and `src/beacon.js` — treat them as content, and keep them consistent with `src/content.js`.
- `src/styles.css` is the design system (navy / steel / the logo's blues, Inter, responsive); `src/main.js` is light client JS (navigation, contact-form intent prefill).
- Header submenus are real buttons (`.nav__trigger`) that `src/main.js` opens and closes; hover is only an extra for mouse users. Don't turn them back into hover-only menus: keyboard and touch visitors cannot open those. The nav has no "Home" item because the logo is the home link.
- The `characters` section takes `compact: true` for a short one-row roster (used on the home page). The full cards belong on the platform pages.
- Character art in `src/assets/`: `duke.png`, `scout.png`, `finn.png`, `beacon.png` — all transparent cutouts, so each composites onto the card gradient rather than sitting on a baked-in box. Keep new character art transparent. `finn-avatar.png` / `beacon-avatar.png` are the 128px head crops for the launchers, panels and CTAs. (`duke.jpg` / `scout.jpg` are the superseded originals; nothing references them.)
- Logo assets in `src/assets/`: `logo.svg` (color, light backgrounds) and `logo-white.svg` (dark header/footer) are what the pages show; they come from the vector master approved Nov 14 2026 — replace them from the master, never edit them by hand. `logo.png`, `logo-white.png` (+`@2x`) stay published for structured data, email signatures and old links. `favicon.png` is the wave.
- `_archive-velo-execsearch/` (if present) is an unrelated archived Velo/Wix build — reference only.

## Repo settings

`.claude/settings.json` is committed and carries this repo's allowed commands (build, test, read-only git and gh). `.claude/settings.local.json` stays machine-local and gitignored — put anything personal there, not in the shared file.

## Routes

`/agentic-platform/duke-and-scout` was renamed to `/agentic-platform/meet-the-agents` when Finn and Beacon joined. `build.js` emits a canonical-tagged meta-refresh stub at the old path — GitHub Pages has no server-side redirects, so don't delete it.

## Jobs (Manatal feed)

`/jobs` and one page per role (`/jobs/<title-slug>-<id8>`) are built from the Manatal-hosted career page (`site.careersPage`) by `src/jobs-feed.js`: it reads the listing's `/jobs/<uuid>` links and each job's JSON-LD `JobPosting` — no API key. Every Apply button opens Manatal's form (`…/jobs/<uuid>/apply`), so applicants land in Manatal as candidates on that job. Descriptions are recruiter HTML and pass through `sanitize()` (tag allowlist, no attributes) before rendering.

- Publishing a job = toggling it to published in Manatal. `deploy.yml` rebuilds hourly (or run it by hand from Actions) to pick it up.
- Locally a failed fetch falls back to a "View open roles" link. Deploys set `JOBS_FEED_REQUIRED=1`, so an outage fails the build and Pages keeps the last good site instead of publishing an empty `/jobs`.
- The career page rate-limits (HTTP 429); `get()` retries with backoff. Don't remove the spacing between job fetches.

## Known gaps (from REVIEW.md)

REVIEW.md lists remaining recommendations: proof/case studies, real booking, Resources content.

## Contact form

`/contact` posts the enquiry as JSON to `CONTACT_ENDPOINT`, a build-time URL (`build.js` `form()` renders it as `data-endpoint`; the handler is in `src/main.js`). Deploys read it from the repository variable of the same name.

- Payload: `{ name, company, email, phone, hiringNeed, message, intent, page, _subject }`, sent with `Accept: application/json`. Any 2xx is success. That shape works with a form relay as-is and is what a Harbor lead endpoint should accept.
- **Unset, or when the POST fails, the form falls back to a prefilled email** to `site.emailTo` and says so. An enquiry is never silently dropped; never reintroduce a handler that only shows a message.
- The endpoint is a URL, never a key. Same rule as the agent endpoints.
- `_gotcha` is a honeypot: a filled value reports success and sends nothing.
- Events `contact_form_submitted` / `contact_form_email_fallback` go to a `newport-contact` DOM event and `window.dataLayer` with `hiringNeed` and `intent` only. No field values.
