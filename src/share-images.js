// Share images: the 1200 x 630 picture a shared newportsg.com link carries.
// The Newport Brand Book's ShareImage template asks for one per page, written
// with the page's own eyebrow and headline, never a second headline. This module
// says which picture each page carries and what is written on it. build.js uses
// it to point each page at its picture, scripts/share-images.mjs uses it to draw
// them, and the smoke test uses it to fail the build when a headline has changed
// and its picture has not been redrawn.

const TEMPLATE = 1; // bump when the artwork in scripts/share-images.mjs changes

const slugFor = (route) => (route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-"));

// Home keeps its long-standing path so links already shared keep their picture.
const fileFor = (item) => (item.route === "/" ? "og-image.png" : `share/${item.slug}.png`);

function shareItems(pages, articles) {
  const items = [];
  for (const p of pages) {
    const h = (p.sections || []).find((s) => s.type === "hero" || s.type === "breadcrumbHero");
    if (!h || !h.headline) continue;
    // Brand Book: the home page sits on navy, section and article pages on paper.
    items.push({ route: p.route, slug: slugFor(p.route), ground: p.route === "/" ? "deep" : "day", label: h.eyebrow || "", headline: h.headline });
  }
  for (const a of articles) {
    items.push({ route: `/resources/${a.slug}`, slug: `resources-${a.slug}`, ground: "day", label: a.category || "Resources", headline: a.title });
  }
  return items;
}

// What the committed pictures were drawn from. Compared with src/assets/share/manifest.json.
const manifestOf = (items) => ({
  template: TEMPLATE,
  images: Object.fromEntries(items.map((i) => [fileFor(i), { label: i.label, headline: i.headline, ground: i.ground }])),
});

module.exports = { shareItems, manifestOf, fileFor, slugFor };
