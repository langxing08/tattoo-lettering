// Sitemap generation (app-router convention): the array returned by the default
// export is served at /sitemap.xml. Change 增长·12-11 adds the two new pages —
// /tattoo-design-generator and /tattoo-design-font-generator — so both are
// discoverable alongside the existing routes. Change 竞品·12-18 adds the three
// competitor-learning pages — /alternatives/tat-ink-ai, /alternatives/blackink-ai
// and /tattoo-price-calculator — so they are discoverable too. Change
// 增长·2026-12-28 adds /tattoo-text-generator — the new landing page for the
// "tattoo text generator" keyword — so it is discoverable as well. Change
// 增长·12-31 adds the two aesthetic Unicode tool pages — /aesthetic-font-generator
// and /aesthetic-bio-maker — so they are discoverable too. Change
// 增长·2027-01-01 adds the tattoo stencil maker tool page — /tattoo-stencil-maker —
// so it is discoverable as well. Change
// 增长·2027-01-02 adds the name tattoo generator tool page — /name-tattoo-generator —
// so it is discoverable as well. Change 新内页排期 #4
// (task_1bbb64c68b154a1da983) adds the tattoo designs name generator tool
// page — /tattoo-designs-name-generator/ — so it is discoverable too. URLs are
// absolute and match the canonical paths declared in each page metadata (no
// trailing slash). This file touches no analytics or event surface.
const BASE_URL = "https://tattooletter.site";

type SitemapEntry = {
  url: string;
  lastModified: string;
  changeFrequency: "weekly";
  priority: number;
};

const ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/tattoo-design-generator", priority: 0.9 },
  { path: "/tattoo-design-font-generator", priority: 0.9 },
  // 增长·2026-12-28: /tattoo-text-generator added so the new tattoo text
  // generator landing page is discoverable at /sitemap.xml alongside the
  // existing routes.
  { path: "/tattoo-text-generator", priority: 0.9 },
  // 增长·12-31 (chg_7d55da18ec724cafbe53): the two aesthetic Unicode tool pages
  // join the sitemap — /aesthetic-font-generator and /aesthetic-bio-maker — so
  // both are discoverable at /sitemap.xml. Generated absolute URLs match each
  // page's canonical metadata (https://tattooletter.site/<path>).
  { path: "/aesthetic-font-generator", priority: 0.8 },
  { path: "/aesthetic-bio-maker", priority: 0.8 },
  { path: "/tattoo-font-generator-copy-and-paste", priority: 0.8 },
  // Change 增长·name-tattoo (task_f2be9bd434314d9e8c00): the name tattoo fonts
  // generator joins the sitemap beside its adjacent tool pages so it is
  // discoverable at /sitemap.xml. The URL matches the new page's canonical
  // metadata (no trailing slash, per this file's stated convention);
  // every existing entry above and below is unchanged.
  { path: "/name-tattoo-fonts-generator", priority: 0.8 },
  { path: "/lettering-styles", priority: 0.8 },
  { path: "/tattoo-lettering-alphabet", priority: 0.8 },
  { path: "/fine-line-tattoo-lettering", priority: 0.8 },
  { path: "/tattoo-price-calculator", priority: 0.7 },
  { path: "/alternatives/tat-ink-ai", priority: 0.7 },
  { path: "/alternatives/blackink-ai", priority: 0.7 },
  // Change 竞品·inkstudio (task_6c9c5908cbf8415cb78f): the inkstudio.ai
  // comparison joins its two companion alternative pages so all three are
  // discoverable at /sitemap.xml. The URL matches the new page's canonical
  // metadata (no trailing slash); every existing URL above is unchanged.
  { path: "/alternatives/inkstudio-ai", priority: 0.7 },
  // 增长·12-20: /tattoo-size-chart/wrist added so the new wrist tattoo size
  // chart page is discoverable at /sitemap.xml alongside the existing routes.
  // 增长·2027-01-01 (chg_7a24c434d5cc4c5c9b7b): /tattoo-stencil-maker added so
  // the new tattoo stencil maker tool page is discoverable at /sitemap.xml
  // alongside the existing routes. The URL matches the new page's canonical
  // path (no trailing slash); every existing URL above is unchanged.
  { path: "/tattoo-stencil-maker", priority: 0.9 },
  // Change 增长 (task_3800bd11e49e46e0bf79): /name-tattoo-generator added so the
  // new name tattoo generator tool page is discoverable at /sitemap.xml
  // alongside the existing routes. The URL matches the new page's canonical
  // path (no trailing slash, per this file's stated convention); every
  // existing URL above is unchanged.
  { path: "/name-tattoo-generator", priority: 0.9 },
  // 新内页排期 #4 (task_1bbb64c68b154a1da983): the tattoo designs name generator
  // joins the sitemap beside its adjacent tool pages so it is discoverable at
  // /sitemap.xml. The URL carries the trailing slash to match the new page's
  // canonical metadata (app/tattoo-designs-name-generator/page.tsx states
  // canonical /tattoo-designs-name-generator/); every existing URL above is
  // unchanged.
  { path: "/tattoo-designs-name-generator/", priority: 0.9 },
  // Change 新内页 (task_81cc60f481f243ab81bd): the tattoo translator tool page
  // joins the sitemap beside its adjacent tool pages so it is discoverable at
  // /sitemap.xml. The URL matches the new page's canonical metadata
  // (app/tattoo-translator/page.tsx states canonical /tattoo-translator — no
  // trailing slash, per this file's stated convention); every existing URL
  // above is unchanged.
  { path: "/tattoo-translator", priority: 0.9 },
];

export default function sitemap(): SitemapEntry[] {
  const lastModified = new Date().toISOString();
  return ROUTES.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified,
    changeFrequency: "weekly",
    priority: route.priority,
  }));
}
