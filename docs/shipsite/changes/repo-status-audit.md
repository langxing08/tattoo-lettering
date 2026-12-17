# Repository status audit — entrypoints and build setup

- Task: task_67eee6ecd6674744a0e2「Audit existing repository entrypoints and build setup」(read-only, risk low)
- Change: Build the existing repository as it is
- Pinned base commit: 7e8d127ea86d677a40ed2e04e94d52cc5ed29774 (also the current head of the default branch and the last recorded live commit)
- Production host: https://tattooletter.site · Deployment mode: github_actions (.github/workflows/shipsite-deploy.yml)
- Result: all checked entrypoints are PRESENT and coherent. No source changes are required. The existing deploy workflow and bindings are preserved; no source, config, binding, or workflow file was modified by this task.

## 1. Checked entrypoints (present/absent status)

| # | Entrypoint | Status | Notes (verified against the pinned snapshot) |
|---|---|---|---|
| 1 | app/layout.tsx | **present** | Root layout mounts AnalyticsTags exactly once so the analytics tag loader is on every page; imports `../components/AnalyticsTags`; renders `<html>`/`<body>` + children. |
| 2 | app/page.tsx | **present** | Homepage built around "tattoo lettering generator"; embeds `TattooDesignGenerator` under the hero, `FavoritesEntry` entry, style/link modules, FAQ, metadata with canonical `/`. |
| 3 | scripts/build.mjs | **present** | Listed in the repository file index at the pinned base and consumed by the `build` script in package.json (`node scripts/build.mjs`). It is the static-site generator producing `dist/` (all pages, 404.html, robots.txt, sitemap.xml, fonts, client scripts). Its full text was not loaded into this task's snapshot; presence and build-chain wiring are confirmed from the file index and package.json. |
| 4 | package.json | **present** | `build` = `node scripts/r102-gen-manifest.mjs && node scripts/build.mjs && copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')`; `dev` = `wrangler dev`; `deploy` = build + `wrangler deploy`; `verify:live` = events QA script. Coherent with scripts/build.mjs and the deploy workflow. |
| 5 | .github/workflows/shipsite-deploy.yml | **present** | `on: push → main` + workflow_dispatch; fail-fast on missing `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`; pre-deploy guard greps `worker/worker.js` for `/api/_site/events`; `npm run build`; `wrangler d1 migrations apply tattoo-lettering-db --remote`; `wrangler deploy` (Worker + dist assets + bindings + routes); `deployments list`; post-deploy live QA. This is the github_actions deployment mode's workflow and is preserved verbatim. |
| 6 | .github/workflows/shipsite-check.yml | **present** (supplementary) | ShipSite build check workflow; never deploys and never writes to the repository. Checked for coherence with the deploy workflow; untouched. |

## 2. app/ pages (App Router routes)

All present at the pinned base:

- app/layout.tsx, app/page.tsx, app/sitemap.ts
- app/favorites/page.tsx
- app/lettering-styles/page.tsx
- app/morse-code-tattoo-generator/page.tsx
- app/numbers-tattoo-lettering/page.tsx
- app/tattoo-design-font-generator/page.tsx
- app/tattoo-design-generator/page.tsx
- app/tattoo-font-generator-copy-and-paste/page.tsx
- app/tattoo-lettering-alphabet/page.tsx
- app/tattoo-size-chart/arm/page.tsx
- app/viking-tattoo-generator/page.tsx
- app/writing-systems/page.tsx

Route coherence: app/sitemap.ts enumerates the Next.js routes with absolute URLs against the same base (`https://tattooletter.site`) declared in wrangler.toml `[vars] BASE_URL`; canonicals in each page's metadata match. Internal cross-links between pages resolve to existing routes or to pages served by the scripts/build.mjs static face.

## 3. src/ modules

All present and coherent (no orphan or missing-module import observed among loaded files):

- Analytics/event surface: src/analytics/analytics.js (five-vendor tag loader, production gate, per-vendor try/catch), src/analytics/track.js (`window.tlgTrack`, POST `/api/_site/events`), src/lib/site-events.ts (classic-script client, `window.siteEvents`), src/instrumentation/index.ts (imports site-events).
- Config single source: src/site.config.js (brand/domain/analyticsTags/contactEmail) and lib/site-config.json (analyticsTags: GA4, Clarity, Cloudflare, GTM, Plausible) — both present; ids match between the two files.
- Page client scripts: src/ambigram.js, src/cp.js, src/r17.js, src/r23.js, src/r25.js, src/r27.js, src/r201.js, src/runes.js, src/tool.js, plus data modules src/content.js, src/culture.js, src/fonts.js, src/unicode-map.js, src/runic-map.js, src/legal-md.mjs, src/lib/saved-designs.ts.
- Shared components: src/components/FavoritesEntry.tsx, src/components/SiteFooter.tsx, src/components/footer/footer.html; content modules under src/app/ and src/content/ (old-english-tattoo-lettering content).

## 4. Build setup coherence

- `npm run build` chain: manifest generation (scripts/r102-gen-manifest.mjs) → scripts/build.mjs → explicit copy of `public/indexnow-key.txt` into `dist/`. The static asset directory is `./dist` per wrangler.toml `[assets]`, so every build output lands in the deployed asset root.
- wrangler.toml: `main = "functions/api/_middleware.js"`, zone routes for `tattooletter.site/*` and `www.tattooletter.site/*` (plus explicit `/api/*` patterns), `run_worker_first = true`, `not_found_handling = "404-page"`. Coherent with the deploy workflow's build → migrations → deploy sequence.
- Bindings preserved verbatim (no change proposed or made): D1 `binding = "DB"` with `database_name = "tattoo-lettering-db"` and its existing verified `database_id = "b944260e-1196-41ea-a496-347b39b17a0d"`; KV `binding = "RATELIMIT"` (existing id). The deploy workflow applies `migrations/` to production D1 before deploying.

## 5. Conclusion

- The repository as it stands at pinned base 7e8d127ea86d has all required entrypoints and a coherent build/deploy setup.
- **No source changes are required.** The site is built and deployed from the existing source via the existing shipsite-deploy workflow; the deployment target remains tattooletter.site in github_actions mode.
- Nothing outside `docs/shipsite/changes/**` was modified. The build, preview, CI check and any live verification are executed and recorded by the deterministic runtime / repository CI; this report does not self-report any build or deployment result.
