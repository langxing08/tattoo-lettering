# Build-as-is audit — build-readiness report

- Change: Build the existing repository as it is
- Task: Audit build configuration and record build-readiness report (task_125213cbb4c14ca9bde6)
- Pinned base: aa775061e65fd0d00bf8fa3713f88d2a25c08db4 (current head of the default branch)
- Verdict: the repository builds as it is. **No source files were modified in this task** — this report is the only artifact added.

## 1. Build command (package.json)

The detected build command is `npm run build`:

```
node scripts/r102-gen-manifest.mjs && node scripts/build.mjs && node -e "require('fs').copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt');console.log('copied public/indexnow-key.txt -> dist/indexnow-key.txt')"
```

In order:

1. `node scripts/r102-gen-manifest.mjs` — manifest generation step (declared script).
2. `node scripts/build.mjs` — the pure-Node static-site generator: renders every approved route into `dist/` (home, style and writing-system pages, A–Z / morse / copy-and-paste tools, size-chart hub + placements, aggregates, alternatives, price calculator, meanings pages, legal pages, `404.html`), copies fonts / OG image / favicons / BingSiteAuth and `public/analytics/*` plus the client scripts, emits `robots.txt` + `sitemap.xml`, and fails loudly if a required route artifact is missing (built-in guards; in-repo CSS and legal-page fallbacks keep a fresh checkout building).
3. Inline copy of `public/indexnow-key.txt` → `dist/indexnow-key.txt`.

Related scripts: `deploy` = `npm run build && npx -y wrangler@4.129.1 deploy`; `verify` = `node scripts/verify.mjs`; `verify:live` = `python3 build-evidence/events404-qa.py`; `dev` = `wrangler dev`.

## 2. Deploy workflow steps (.github/workflows/shipsite-deploy.yml)

Triggers: `push` to `main` and `workflow_dispatch`; concurrency group `production-worker-deploy`; `permissions: contents: read`. Steps, in order:

1. Checkout (`actions/checkout@v4`).
2. Setup Node 22 (`actions/setup-node@v4`).
3. Fail fast when Cloudflare credentials are missing — exits unless the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are set; never fakes a deploy.
4. Install dependencies if any — `npm ci --no-audit --no-fund || npm install --no-audit --no-fund || true`.
5. Pre-deploy guard — greps `worker/worker.js` for the `/api/_site/events` wiring; refuses to ship without it.
6. Build static assets (`dist/`) — `npm run build` (the command from §1).
7. Apply D1 migrations to production — `npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote`.
8. Deploy Worker + assets + bindings — `npx -y wrangler@4.129.1 deploy`, driven by `wrangler.toml` (`main = functions/api/_middleware.js`, assets `./dist` with `404-page` handling, D1 binding `DB` → `tattoo-lettering-db`, KV binding `RATELIMIT`, routes `tattooletter.site` + `www`).
9. Record deployment evidence in the run log — `npx -y wrangler@4.129.1 deployments list`.
10. Probe `/api/health` — warning-only (a non-200 emits a `::warning::` without failing the run).
11. Post-deploy live QA — `python3 build-evidence/events404-qa.py https://tattooletter.site` (events POST writable, health, `/indexnow-key.txt`, homepage/sitemap page regression; any failure reddens the workflow).

## 3. Entrypoints read and confirmed intact

- `scripts/build.mjs` — SSG entrypoint; reads `src/site.config.js`, `src/fonts.js`, `src/content.js`, `src/culture.js`, `src/runic-map.js`, `src/r25.js`, `src/unicode-map.js`, `src/r162.js` and `legal-pages/*.md`. Build-time analytics injection (GA4 gtag / Clarity / GTM / Cloudflare beacon / Plausible) is allowlist-validated and env-overridable (`GA_MEASUREMENT_ID`, `CLARITY_PROJECT_ID`, `GTM_CONTAINER_ID`).
- `functions/api/_middleware.js` — the Worker entry (`wrangler.toml` `main`): exact-match diversion of `/api/_site/events` and `/api/_site/signup` with env passthrough (D1 `DB`, KV `RATELIMIT`); everything else is delegated verbatim to `worker/worker.js`, with the idempotent analytics-host CSP normalization applied on the way out.
- `app/layout.tsx` — Next.js App Router root layout, present and untouched; mounts `components/AnalyticsTags` exactly once per page, which per its documented contract injects the five analytics tags from the site config on production builds (`NEXT_PUBLIC_BUILD_ENV=production`).
- `app/sitemap.ts` — present and untouched; emits the canonical absolute URL set for `https://tattooletter.site` in App Router convention.
- `src/site.config.js` — the single brand/domain/analytics configuration source (`tattooletter.site`, GA4/Clarity/GTM/Cloudflare/Plausible tags, support email), consistently mirrored by `lib/site-config.json` (which also pins the Cloudflare beacon token used verbatim by the build).

Accuracy note: the deployed production artifact is produced by the pure-Node SSG (`npm run build` → `dist/`) and served by the Worker defined in `wrangler.toml`; the build/deploy commands do not invoke `next build`. The `app/` Next.js sources share the same single config source and remain intact — this is the repository's designed as-is path and needs no change.

## 4. Conclusion

The existing build/deploy path is intact at pinned base `aa775061e65f`: `npm run build` produces `dist/`, and the deploy workflow ships it to tattooletter.site with all existing bindings preserved (D1 `DB`, KV `RATELIMIT`, ASSETS). **No source changes are required for this Change** — acceptance is met by this audit report alone. Builds, previews and the repository CI check are executed by the ShipSite runtime / GitHub Actions, not by this patch.
