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
npm test                 # build, check the job feed, then run the agent smoke test (skips if Playwright is absent)
FINN_ENDPOINT=https://… BEACON_ENDPOINT=https://… node build.js   # point the agents at real services
JOBS_FEED=off node build.js                                          # skip the Spott job fetch (offline)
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
- points each page's `og:image` at its own share image in `src/assets/share/` (home keeps `og-image.png`; a job page borrows `/jobs`'; anything else falls back to home). See **Share images** below;
- writes `/llms.txt`, a plain-text map of the site for AI assistants, from the same page titles, descriptions and article excerpts. It adds no facts of its own; change a page's `description` and it follows;
- adds structured data per page: `Organization` everywhere, `WebSite` on home, a `BreadcrumbList` built from the route on every other page, `Service` on each hiring-model, industry and staffing-industry page (`isServicePage()`), plus the existing `Article` and `JobPosting`;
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
- The `steps` section ("How a search runs" on `/agentic-platform`) pairs each stage's agent work (`agentDoes`) with the recruiter's decision (`recruiter`). Agents find, draft, score and coordinate; recruiters decide, approve and hire. The smoke test fails if an agent line says an agent sends, decides, approves or hires, or if the section states any figure or timing.
- The `characters` section takes `compact: true` for a short one-row roster (used on the home page). The full cards belong on the platform pages.
- Agent portraits in `src/assets/`: `duke.jpg`, `scout.jpg`, `finn.webp`, `beacon.jpg`. They are the studio portraits from the Newport Brand Book (`~/Newport/Brand/brand-book/project/assets/Agents`, the same files the Harbor uses), copied byte for byte. Show each whole on its own light ground; never cut one out, recolour it or redraw it, and replace one only from the Brand Book. Each agent's `ground` in `src/content.js` is the colour at the portrait's edge, so the card meets the picture without a seam. `finn-avatar.png` / `beacon-avatar.png` are 128px head crops of those portraits for the launchers, panels and CTAs, cut with the Harbor's head boxes (`AgentAvatar.tsx`). `duke-avatar.png` / `scout-avatar.png` are the same crops for the `steps` section.
- Logo assets in `src/assets/`: `logo.svg` (color, light backgrounds) and `logo-white.svg` (dark header/footer) are what the pages show; they come from the vector master approved Nov 14 2026 — replace them from the master, never edit them by hand. `logo.png`, `logo-white.png` (+`@2x`) stay published for structured data, email signatures and old links. `favicon.png` is the wave.
- `_archive-velo-execsearch/` (if present) is an unrelated archived Velo/Wix build — reference only.

## Share images

Every page has a 1200 x 630 share image written with its own eyebrow and headline, per the Brand Book's ShareImage template (navy for home, paper for section and article pages, headline on two lines at most). They are committed PNGs, drawn by a developer tool, so the site build stays dependency-free.

- After changing a page's eyebrow or headline, or an article's title or category, redraw them: `PLAYWRIGHT=/path/to/playwright-core/index.mjs node scripts/share-images.mjs` (add `SHARP=/path/to/sharp` for smaller files), and commit the pictures with `src/assets/share/manifest.json`.
- The smoke test fails while the manifest and the content disagree, so a stale picture cannot ship.
- `src/share-images.js` decides which picture each page carries. Never edit a picture by hand.

## Portrait copies

The pages never load the full Brand Book portraits (about 150 KB each). `src/assets/portraits/` holds 360 and 720 px wide WebP copies; `build.js` lists them in each card image's `srcset` and the browser takes the smallest that is sharp. The originals stay as the fallback `src`. Each copy is the whole picture, resized and nothing else.

- After replacing a portrait from the Brand Book, re-cut the copies: `SHARP=/path/to/sharp node scripts/agent-portraits.mjs`, and commit them with `src/assets/portraits/manifest.json`.
- The smoke test fails if a card loads an original, if a copy is missing or not the original's shape, or if the home page's four copies pass 80 KB.

## Accessibility

The smoke test checks two things on every built page, job pages included, because both were live defects in December 2026:

- **Headings:** one `h1`, and no level skipped on the way down. Footer column titles and the contact aside are `h2`s styled small. A job description's headings are levelled by `levelHeadings()` in `src/jobs-feed.js`, since recruiters write them at any level.
- **Contrast:** every piece of text against the solid ground behind it, 4.5:1 (3:1 for large text). `--steel-300` is for navy grounds only; on paper or the tinted ground use `--steel-500`.

Neither check needs a dependency. For a fuller audit, run axe-core against `dist/` by hand.

## Repo settings

`.claude/settings.json` is committed and carries this repo's allowed commands (build, test, read-only git and gh). `.claude/settings.local.json` stays machine-local and gitignored — put anything personal there, not in the shared file.

## Routes

`/agentic-platform/duke-and-scout` was renamed to `/agentic-platform/meet-the-agents` when Finn and Beacon joined. `build.js` emits a canonical-tagged meta-refresh stub at the old path — GitHub Pages has no server-side redirects, so don't delete it.

## Jobs (Spott feed)

`/jobs` and one page per role (`/jobs/<title-slug>-<id8>`) are built from Newport's Spott job board by `src/jobs-feed.js`. It reads Spott's public job-portal API, `GET https://api.gospott.com/<slug>/vacancy-portal/jobs` (slug = `site.spottSlug`), which needs no API key and returns every open posting with its description. Every Apply button opens that role's page on the Spott board (`https://app.spott.io/careers/<slug>/<postingId>`), which carries the application form, so applicants land in Spott on that job. Descriptions are recruiter HTML and pass through `sanitize()` (tag allowlist, no attributes) before rendering.

- Publishing a job = switching **Spott Job Board** to **Open** on the job's Advertising tab in Spott (it needs a job description first). It is public at once. `deploy.yml` rebuilds hourly (or run it by hand from Actions) to pick it up on newportsg.com.
- Closing a job in Spott does not close its advert; switch the advert to Closed on the same tab.
- Locally a failed fetch falls back to a "View open roles" link to the Spott board. Deploys set `JOBS_FEED_REQUIRED=1`, so an outage fails the build and Pages keeps the last good site. A board with no open roles is not an outage: `/jobs` says none are posted.
- The `<id8>` in a role's URL is the END of the posting id. Spott ids are time-ordered, so the first block is shared by postings made in the same minute.
- Title, work mode (remote / hybrid / on-site), location, employment type and publish date are all the public feed carries. There is no closing date or salary; don't invent them. A remote role with no location in Spott gets no address in its search markup, so set a location on the job in Spott.
- `test/jobs-feed.check.js` checks the mapping and paging against postings shaped like the API's, with no network. Run it after touching the feed.
- No Spott API key belongs in this repo. A custom application form on newportsg.com would need one (submitting an application and uploading a resume are keyed), so it needs a relay service first.

## Known gaps (from REVIEW.md)

REVIEW.md lists remaining recommendations: proof/case studies, real booking, Resources content.

## Contact form

`/contact` posts the enquiry as JSON to `CONTACT_ENDPOINT`, a build-time URL (`build.js` `form()` renders it as `data-endpoint`; the handler is in `src/main.js`). Deploys read it from the repository variable of the same name.

- Payload: `{ name, company, email, phone, hiringNeed, message, intent, page, _subject }`, sent with `Accept: application/json`. Any 2xx is success. That shape works with a form relay as-is and is what a Harbor lead endpoint should accept.
- **Unset, or when the POST fails, the form falls back to a prefilled email** to `site.emailTo` and says so. An enquiry is never silently dropped; never reintroduce a handler that only shows a message.
- **`/contact?intent=<key>` fits the page to the visitor.** `contactIntents` in `src/content.js` sets the headline, the preselected need, the labels and the button for `consultation`, `talent`, `recruiter`, `candidate` and `subscribe`. `build.js` ships it as JSON beside the form and `src/main.js` applies it; no intent, an unknown one, or no JavaScript leaves the general form. Copy there must not promise what the form cannot do: it sends a message, it does not book a time or take a file.
- **The site cannot take a file.** A resume travels with an application on a role's own page (Apply now, on the Spott board) or by email after a recruiter replies. The candidate intent says so on the form, and neither a page nor a Finn answer may say "submit" or "upload your resume"; the smoke test fails if one does.
- **Every "Schedule a Consultation" button goes to `site.schedulingUrl`**, which is the request form on the consultation intent. It used to be a `mailto:` link that opened a blank email. When a real booking page exists, put its URL there. The smoke test fails if a button on any page opens an email in place of the form.
- The endpoint is a URL, never a key. Same rule as the agent endpoints.
- `_gotcha` is a honeypot: a filled value reports success and sends nothing.
- Events `contact_form_submitted` / `contact_form_email_fallback` go to a `newport-contact` DOM event and `window.dataLayer` with `hiringNeed` and `intent` only. No field values.
