# Repository integrity audit — build and deploy configuration

- **Task:** task_acb3bdc0e27c4f3aa47a — Audit existing build and deploy configuration (read-only)
- **Change:** Build the existing repository as it is
- **Pinned base commit:** `1782b0f99f76ef9ab06073218d5b49aa0e1208ee` (current head of the default branch)
- **Inspected directly (full contents loaded):** `package.json`, `scripts/build.mjs`, `scripts/verify.mjs`, `app/layout.tsx`, `worker/worker.js`, `lib/site-config.json`, `.github/workflows/shipsite-deploy.yml`, `.github/workflows/shipsite-check.yml`, `migrations/0002_shipsite_clarity.sql`
- **Inventoried via repository index + cross-references (contents not loaded in this snapshot):** `wrangler.toml`, `migrations/0001_shipsite_events.sql`, `migrations/0003_shipsite_settings.sql`, `scripts/r102-gen-manifest.mjs`, `scripts/fetch-fonts.mjs`
- **Commit footprint:** this report only. No source, workflow, or configuration file is modified.

## Verdict (explicit statement)

**No source, workflow, or configuration file needs modification for the site to build unchanged.** The build entry point `npm run build` resolves entirely to committed repository files, `scripts/build.mjs` ships documented in-repo fallbacks for the external truth sources it once read unconditionally, the deploy workflow's pre-deploy guard already matches the current `worker/worker.js`, and this change touches no binding, no workflow, and no build input. The live site keeps its existing target: production host tattooletter.site, deployment mode github_actions via `.github/workflows/shipsite-deploy.yml`.

## 1. Build script chain (package.json → scripts/build.mjs)

`npm run build` runs three steps in order:

1. `node scripts/r102-gen-manifest.mjs` — asset manifest generation (referenced by `package.json`; the script file itself was not part of the loaded snapshot — see §6).
2. `node scripts/build.mjs` — the pure-Node static site generator. It imports all content/font/data modules from `src/` (`site.config.js`, `fonts.js`, `legal-md.mjs`, `content.js`, `culture.js`, `runic-map.js`, `r25.js`, `unicode-map.js`, `r162.js`), reads `legal-pages/*.md`, `public/fonts/`, `public/analytics/`, `fonts/license-manifest.md`, `public/og-image.png`, the favicon/apple-touch icons, `public/BingSiteAuth.xml`, the IndexNow key file and `content/pages/*/content.ts`, and renders the full route set to `dist/`: home, the lettering-style routes (including the bespoke handwriting / A–Z alphabet / morse blocks), the culture cluster, copy-and-paste, the size-chart hub and its placement pages, the lettering-styles and writing-systems hubs, the rune and celtic meaning pages, the random placement generator, the tattoo design generator and font guide, the two competitor comparisons, the price calculator, the four legal pages, `404.html`, `robots.txt`, `sitemap.xml`, and the client scripts (`tool.js`, `cp.js`, `r17.js`, `r23.js`, `r27.js`, `r201.js`, `runes.js`, `ambigram.js`, `unicode-map.js`, per-page `tdg.js`/`tdfp.js`, `analytics/*`). A trailing build guard asserts the three 12-18 routes are present in `dist/`.
3. Inline copy step: `public/indexnow-key.txt` → `dist/indexnow-key.txt` (served at `/indexnow-key.txt`; probed by post-deploy QA).

Fresh-checkout robustness (documented fallbacks inside `scripts/build.mjs`):

- `../design-mockups/mockup-home.html` (never committed) absent → the build warns and uses the embedded `FALLBACK_BASE_CSS` instead of aborting.
- A missing `legal-pages/<name>.md` is synthesized as a minimal placeholder at that exact path; the four route documents (about / privacy / terms / contact) are checked in, so synthesis normally does not fire.
- `loadPageContent()` strips exactly the two TypeScript-only shapes from `content/pages/*/content.ts` and fails loudly if a future file shape would lose its exports — no silent pass-through.

Verification chain wired alongside the build (not part of `npm run build`):

- `npm run verify` (`scripts/verify.mjs`): page existence for the sitemap route list, banned-word/price scan, SSR content checks, JSON-LD validity and FAQ schema ↔ visible parity, internal-link closure, waitlist source whitelist ↔ sitemap parity asserted against `worker/worker.js`, the `wrangler.toml` `run_worker_first = true` assertion, and a CDP viewport block (`scripts/r25-verify-viewport.mjs`).
- `npm run verify:live` → `build-evidence/events404-qa.py` (the same script the deploy workflow runs post-deploy).
- `npm run deploy` = `npm run build` followed by `npx -y wrangler@4.129.1 deploy` (the manual equivalent of the workflow, minus migrations and live QA).

## 2. Deploy workflow (.github/workflows/shipsite-deploy.yml)

- Triggers: push to `main` plus `workflow_dispatch`; `permissions: contents: read`; concurrency group `production-worker-deploy` without cancel-in-progress; 20-minute timeout.
- Steps, in order:
  1. checkout; Node 22 setup.
  2. Fail fast when the `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` repository secrets are missing — the run reddens rather than faking a deploy; credentials are never stored in the repository.
  3. `npm ci` (tolerant fallback to `npm install`).
  4. Pre-deploy guard: `worker/worker.js` must contain `/api/_site/events`. The loaded worker source wires `POST /api/_site/events` — the guard is satisfied as-is.
  5. `npm run build` (chain in §1).
  6. `npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote` — applies `migrations/` to the production D1 before deploying.
  7. `npx -y wrangler@4.129.1 deploy` — Worker + assets + D1/KV bindings + routes (per `wrangler.toml`).
  8. `wrangler deployments list` recorded in the run log as deployment evidence.
  9. `/api/health` probe against https://tattooletter.site — warning-only until a `worker/**` change lands the endpoint (explicitly outside this task's writable paths).
  10. Post-deploy live QA: `python3 build-evidence/events404-qa.py https://tattooletter.site` — events POST 2xx with a D1 write, health check, `/indexnow-key.txt` 200, and a full page regression; any failure reddens the run.
- wrangler is pinned to `4.129.1` in both the workflow and `package.json` — consistent.
- `.github/workflows/shipsite-check.yml` never deploys (ShipSite build check and agent sessions only); it is not part of the production path.
- Deployment target preserved: routes and QA hit `tattooletter.site`; no new deployment mode is introduced.

## 3. Binding inventory

Bindings referenced by the loaded code (`worker/worker.js`, `migrations/0002_shipsite_clarity.sql` header, `scripts/verify.mjs`):

| Binding | Kind | Used for | Evidence |
| --- | --- | --- | --- |
| `ASSETS` | Workers static assets | Serving the `dist/` artifact (`env.ASSETS.fetch`); the Worker runs first on asset hits | `worker/worker.js`; `run_worker_first = true` asserted by `scripts/verify.mjs` |
| `DB` | D1 database, `database_name = tattoo-lettering-db` | `waitlist` insert (POST /api/waitlist), `shipsite_events` insert (POST /api/_site/events), `site_settings` select (GET /api/_site/settings) | `worker/worker.js`; the 0002 migration header names the binding and database; the deploy workflow applies migrations to `tattoo-lettering-db --remote` |
| `RATELIMIT` | KV namespace | Waitlist IP rate limit (5 per hour, TTL 3600 s, key = SHA-256 of IP:day) | `worker/worker.js` (`env.RATELIMIT.get/put`) |

Migrations inventory (applied remotely by the deploy workflow before every deploy):

- `0001_shipsite_events.sql` — defines `shipsite_events` (cross-referenced by `worker/worker.js`; content not loaded in this snapshot).
- `0002_shipsite_clarity.sql` — creates `site_settings` (key/value) and upserts `clarity_id = zm54q263kj` with `ON CONFLICT DO UPDATE` (idempotent). Inspected directly.
- `0003_shipsite_settings.sql` — present per the repository index; content not loaded in this snapshot.

Repository secrets (GitHub Actions secrets, not wrangler bindings): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` — fail-fast guard in the deploy workflow.

Analytics identifiers (no bindings; recorded for completeness from `lib/site-config.json` `analyticsTags`): GA4 `G-KCZ3SLM5Q3`, Clarity `zm54q263kj`, Cloudflare Web Analytics `fadbdceee84a4c308c80ef20fdd43e0d`, GTM `GTM-KZDHS3K9`, Plausible at `plausible.shipsolo.io` for domain `tattooletter.site`. The static build pins the Cloudflare beacon token (same value) and injects Clarity/GTM from build-time constants; the Worker serves `clarity_id` from the D1 `site_settings` table to the client loader. `lib/site-config.json` contains no D1 binding or `database_id` references.

Preservation note: this commit modifies no binding and does not touch `wrangler.toml`. Because `wrangler.toml` itself was inventoried via cross-references only (contents not loaded), no `database_id` claim is made here — and since nothing is changed, the verified-live-`database_id` requirement for retained D1 bindings is untouched and the existing targets are preserved exactly.

## 4. app/layout.tsx

Next.js App Router root layout that mounts `components/AnalyticsTags` exactly once per page (client-side injection of the five analytics tags on production builds, reading the site config). It is **not** part of the `npm run build` chain: neither `scripts/r102-gen-manifest.mjs` nor `scripts/build.mjs` imports from `app/`, and the production artifact is the static SSG output. The file is coherent residual Next.js structure and needs no change for the site to build unchanged.

## 5. Findings

1. Explicit statement (acceptance criterion 2): **no source, workflow, or configuration file needs modification for the site to build unchanged** — the pinned base is buildable as it stands.
2. The build script chain is coherent and self-contained within the repository, with documented fallbacks for the known non-committed truth sources.
3. The deploy workflow's pre-deploy guard, migration step, pinned wrangler version and live-QA step all match the current worker source and build output; `/api/_site/events` is wired.
4. IndexNow handling is consistent end to end: the build copies `public/indexnow-key.txt` into `dist/`, the Worker answers `/indexnow-key.txt` with the same key (`c654f0c9764f8248d8c5b849e024f1c5`) as a 200 fallback, and post-deploy QA probes it.
5. The binding inventory is coherent across worker code, migrations and the deploy workflow; no binding drift is introduced by this commit.
6. `app/layout.tsx` sits outside the build path (§4) — informational only; no action needed.

## 6. Audit limitations (truthful caveats)

- `wrangler.toml`, `migrations/0001_shipsite_events.sql`, `migrations/0003_shipsite_settings.sql`, `scripts/r102-gen-manifest.mjs` and `scripts/fetch-fonts.mjs` were inventoried from the repository index and from cross-references in loaded files; their full contents were not part of this audit's loaded snapshot. Binding names and types above come only from direct statements in loaded code (worker usage, the 0002 migration header, verify.mjs assertions) — nothing is guessed.
- This audit is static: no build, deploy, or live probe was executed while writing this report, and several `scripts/verify.mjs` expectations are hard-coded counts tied to data files (e.g. `src/content.js`) that were not loaded here. The authoritative verification is the runtime's repository CI check, which builds the actual source; this document deliberately claims no run result.
- Per the task and change acceptance, this report is the only file in the commit; the live site and its existing deploy configuration are left exactly as they are.
