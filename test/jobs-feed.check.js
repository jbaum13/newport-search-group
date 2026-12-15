#!/usr/bin/env node
// Checks the Spott job feed (src/jobs-feed.js) against postings shaped exactly
// like Spott's public API returns them — no browser, no network, no Spott
// account. A local server stands in for the API so paging is exercised too.
//   node test/jobs-feed.check.js
const assert = require("node:assert/strict");
const http = require("node:http");
const { fetchJobs, toJob, boardUrl, levelHeadings } = require("../src/jobs-feed");

let failed = 0;
const ok = (name, fn) => {
  try { fn(); console.log(`  PASS  ${name}`); }
  catch (err) { failed++; console.log(`  FAIL  ${name}\n        ${String(err.message).split("\n")[0]}`); }
};

// The first posting is a real response captured from the API on 2026-12-03.
const REMOTE = {
  id: "01a23df6-3400-769f-8dec-c934d010ac81",
  externalJobTitle: "Software Engineer Backend",
  jobDescription: "<p>Test posting to check how this page looks.</p>",
  language: "en-US",
  locationType: "remote",
  location: null,
  locations: [],
  employmentType: "fullTime",
  publishedAt: "2026-12-03T22:11:15.083Z",
};
const ONSITE = {
  id: "01a23df6-3400-769f-8dec-0000aaaabbbb",
  externalJobTitle: "Plant Manager — Stamping & Assembly",
  jobDescription:
    '<h1>About the Role</h1><p style="color:red" onclick="x()">Run a <a href="https://evil.example">two-shift</a> plant.</p>' +
    "<script>alert(1)</script><ul><li>Lead 120 people</li></ul><p>&nbsp;</p>",
  language: "en-US",
  locationType: "onsite",
  location: null,
  locations: [{ city: "Hillsboro", state: "OR", region: null, countryCode: "US", country: "United States" }],
  employmentType: "permanent",
  publishedAt: "2026-12-01T09:00:00.000Z",
};
const HYBRID = { ...ONSITE, id: "01a23df6-3400-769f-8dec-0000ccccdddd", externalJobTitle: "IAM Architect", locationType: "hybrid", employmentType: "contract", publishedAt: "2026-12-02T09:00:00.000Z" };

console.log("jobs feed (Spott)");
const SLUG = "newport-search-group";
const remote = toJob(REMOTE, SLUG);
const onsite = toJob(ONSITE, SLUG);
const hybrid = toJob(HYBRID, SLUG);

ok("title, type and date come through", () => {
  assert.equal(remote.title, "Software Engineer Backend");
  assert.equal(remote.employmentType, "Full-time");
  assert.deepEqual(remote.employmentTypeRaw, ["FULL_TIME"]);
  assert.equal(remote.datePosted, "2026-12-03T22:11:15.083Z");
});
ok("a remote role with no address reads Remote and invents no place", () => {
  assert.equal(remote.location, "Remote");
  assert.equal(remote.remote, true);
  assert.equal(remote.area, "Remote");
  assert.equal(remote.city + remote.region + remote.country, "");
});
ok("an on-site role carries city, state and country", () => {
  assert.equal(onsite.location, "Hillsboro, OR");
  assert.equal(onsite.area, "OR");
  assert.equal(onsite.country, "US");
  assert.equal(onsite.remote, false);
});
ok("a hybrid role says so next to its place", () => assert.equal(hybrid.location, "Hillsboro, OR (Hybrid)"));
ok("permanent is not passed to search engines as full-time", () => {
  assert.equal(onsite.employmentType, "Permanent");
  assert.deepEqual(onsite.employmentTypeRaw, ["OTHER"]);
});
ok("page slugs are readable and use the end of the id", () => {
  assert.equal(remote.slug, "software-engineer-backend-d010ac81");
  assert.equal(onsite.slug, "plant-manager-stamping-and-assembly-aaaabbbb");
});
ok("postings made in the same minute get different slugs", () => {
  // Spott ids are time-ordered: these two share their first block.
  assert.notEqual(toJob({ ...ONSITE, externalJobTitle: "IAM Architect" }, SLUG).slug, hybrid.slug);
});
ok("Apply opens the role's page on the Spott board", () => {
  assert.equal(remote.applyUrl, "https://app.spott.io/careers/newport-search-group/01a23df6-3400-769f-8dec-c934d010ac81");
  assert.equal(boardUrl(SLUG), "https://app.spott.io/careers/newport-search-group/careers");
});
ok("descriptions keep formatting and lose scripts, links and attributes", () => {
  assert.equal(onsite.descriptionHtml, "<h2>About the Role</h2><p>Run a two-shift plant.</p><ul><li>Lead 120 people</li></ul>");
});
ok("a description's headings start at h2 and skip no level", () => {
  // Recruiters write h3 sections straight under the title; the page's h1 is the job title.
  assert.equal(levelHeadings("<h3>The opportunity</h3><p>x</p><h3>Requirements</h3>"), "<h2>The opportunity</h2><p>x</p><h2>Requirements</h2>");
  assert.equal(levelHeadings("<h2>A</h2><h4>B</h4><h4>C</h4>"), "<h2>A</h2><h3>B</h3><h3>C</h3>");
  assert.equal(levelHeadings("<h2>A</h2><h3>B</h3>"), "<h2>A</h2><h3>B</h3>");
  assert.equal(levelHeadings("<p>No headings</p>"), "<p>No headings</p>");
});
ok("the card summary is body text, without the heading", () => assert.equal(onsite.summary, "Run a two-shift plant. Lead 120 people"));

// --- fetchJobs against a stand-in API: two pages, then failure modes --------
(async () => {
  const hits = [];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    hits.push(u.pathname + u.search);
    res.setHeader("Content-Type", "application/json");
    if (u.pathname === "/empty") return res.end(JSON.stringify({ publicJobBoardPostings: [], pagination: { cursor: null } }));
    if (u.pathname === "/broken") { res.statusCode = 404; return res.end("{}"); }
    if (u.pathname === "/odd") return res.end(JSON.stringify({ nothing: true }));
    if (u.searchParams.get("cursor") === "next")
      return res.end(JSON.stringify({ publicJobBoardPostings: [ONSITE, REMOTE], pagination: { cursor: null } })); // REMOTE repeats
    res.end(JSON.stringify({ publicJobBoardPostings: [REMOTE, HYBRID], pagination: { cursor: "next" } }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const run = async (path) => { process.env.JOBS_FEED_URL = base + path; return fetchJobs(SLUG); };
  const warn = console.warn; console.warn = () => {};

  const paged = await run("/jobs");
  const empty = await run("/empty");
  const broken = await run("/broken");
  const odd = await run("/odd");
  process.env.JOBS_FEED = "off";
  const off = await fetchJobs(SLUG);
  delete process.env.JOBS_FEED; delete process.env.JOBS_FEED_URL;
  console.warn = warn;
  server.close();

  ok("follows the cursor to the last page", () => assert.deepEqual(hits.slice(0, 2), ["/jobs?limit=250", "/jobs?limit=250&cursor=next"]));
  ok("drops a posting repeated across pages", () => assert.equal(paged.jobs.length, 3));
  ok("newest role first", () => assert.deepEqual(paged.jobs.map((j) => j.title), ["Software Engineer Backend", "IAM Architect", "Plant Manager — Stamping & Assembly"]));
  ok("an empty board is a success with no roles", () => assert.deepEqual([empty.ok, empty.jobs.length], [true, 0]));
  ok("an HTTP error is a failed feed, not an empty one", () => assert.equal(broken.ok, false));
  ok("an unexpected response is a failed feed", () => assert.equal(odd.ok, false));
  ok("JOBS_FEED=off skips the fetch", () => assert.deepEqual([off.ok, off.skipped], [false, true]));

  console.log(failed ? `\n${failed} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
  process.exit(failed ? 1 : 0);
})();
