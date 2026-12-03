// Sitemap generation for tattooletter.site.
//
// Single source of truth for /sitemap.xml: every entry pairs a page URL with
// the date its content last materially changed. An entry's lastmod MUST equal
// the <meta name="last-modified"> of the page it points to (and the page's
// visible "Last updated" line). When page content changes, bump the page meta
// and the entry here in the same change so the dates never diverge.

export const BASE_URL = "https://tattooletter.site";

export interface SitemapPage {
  /** Site-relative path, written exactly as the page is linked and canonicalized. */
  path: string;
  /** Content change date (YYYY-MM-DD), mirroring the page's meta last-modified. */
  lastmod: string;
}

// 2026-10-15: the old English guide was rewritten around the phrase
// "old english lettering tattoo" (expanded usage examples, font-selection and
// artist-prep advice, FAQ wording). The page at
// src/app/old-english-tattoo-lettering/index.html carries the same date in its
// meta last-modified, so the page output and this entry stay in lockstep.
export const SITEMAP_PAGES: SitemapPage[] = [
  { path: "/old-english-tattoo-lettering/", lastmod: "2026-10-15" },
];

function escapeXmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function buildSitemapXml(pages: SitemapPage[] = SITEMAP_PAGES): string {
  const urls = pages.map((page) => {
    const loc = escapeXmlText(BASE_URL + page.path);
    const lastmod = escapeXmlText(page.lastmod);
    return "  <url>\n    <loc>" + loc + "</loc>\n    <lastmod>" + lastmod + "</lastmod>\n  </url>";
  });
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join("\n") +
    "\n</urlset>\n"
  );
}

export default buildSitemapXml;

// Direct invocation (node src/app/sitemap.ts) prints the XML, so a build or
// verify step can produce dist/sitemap.xml without extra dependencies, e.g.:
//   node src/app/sitemap.ts > dist/sitemap.xml
const invokedDirectly =
  typeof process !== "undefined" &&
  typeof process.argv[1] === "string" &&
  process.argv[1].endsWith("sitemap.ts");

if (invokedDirectly) {
  console.log(buildSitemapXml());
}
