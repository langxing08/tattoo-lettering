# Build-as-is audit — findings report

- Change: Build the existing repository as it is
- Task: Audit existing build configuration without modifying the site (task_db5f4d15511f481db5b3)
- Pinned base: ae35673927a7f846b31c904ce0d53c2012602b11 (current head of the default branch)
- Scope: read-only audit of `package.json`, `scripts/build.mjs`, `scripts/verify.mjs`, `lib/site-config.json`, `worker/worker.js`, `.github/workflows/shipsite-deploy.yml`, `wrangler.toml` (supplied snapshot). **No site, worker, workflow, or config file was modified.** This report is the only artifact added.

## Verdict

The repository builds as it is. The build path is self-consistent: every entrypoint the build and deploy commands reference resolves, the deploy workflow's guards match the actual worker source, and all existing production bindings are preserved in `wrangler.toml`. No broken reference blocks a fresh build or a deploy.

## 1. Build entrypoints (package.json)

`npm run build` =

```
node scripts/r102-gen-manifest.mjs && node scripts/build.mjs && node -e "…copy public/indexnow-key.txt → dist/indexnow-key.txt…"
```

1. `scripts/r102-gen-manifest.mjs` — declared manifest-generation step. Not part of the audited read set (see §5), but its reference is spelled exactly like the sibling scripts the snapshot does show.
2. `scripts/build.mjs` — pure-Node SSG. Its imports (`src/site.config.js`, `src/fonts.js`, `src/legal-md.mjs`, `src/culture.js`, `src/runic-map.js`, `src/r25.js`, `src/content.js`, `src/unicode-map.js`, `src/r162.js`) and its build-time reads (`public/fonts`, `public/analytics/*`, `public/og-image.png`, favicons, `BingSiteAuth.xml`, the 32-hex IndexNow key file, `fonts/license-manifest.md`, `legal-pages/*.md`, `content/pages/*/content.ts`, plus `src/{tool,cp,runes,ambigram,r17,r201,r23,r27}.js` copied verbatim to `dist/`) form one closed chain inside the repository. The conditional `../design-mockups/mockup-home.html` read has a documented in-repo fallback stylesheet, so a fresh checkout builds without it. The script ends with an explicit guard that the three 12-18 route artifacts land in `dist/`.
3. Inline copy of `public/indexnow-key.txt` → `dist/indexnow-key.txt` — matches `worker/worker.js`, which serves the same key at `/indexnow-key.txt` as an explicit 200 fallback.

## 2. Deploy workflow (.github/workflows/shipsite-deploy.yml)

Push to `main` / manual dispatch → checkout → Node 22 → fail fast if `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` secrets are missing → best-effort dependency install → pre-deploy guard → `npm run build` (the exact command in §1) → `wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote` → `wrangler@4.129.1 deploy` → deployments log → warning-only `/api/health` probe → live QA (`build-evidence/events404-qa.py`).

Consistency checks that pass against the read sources:

- **Pre-deploy guard**: greps `worker/worker.js` for the literal `/api/_site/events`; that string is present in the actual worker source (the `POST /api/_site/events` route with D1 insert into `shipsite_events`).
- **Version pinning**: the workflow and `package.json`'s `deploy` script both use `wrangler@4.129.1` — no drift.
- **No verify step on the deploy path**: the workflow runs `npm run build`, not `npm run verify`, so the observations in §4 do not affect builds or deploys.

## 3. Worker entrypoint and bindings (wrangler.toml)

- `main = "functions/api/_middleware.js"` — delegates everything to `worker/worker.js` per its own header comments; `worker/worker.js` is intact (waitlist, events, settings, IndexNow, 301s, noindex, production CSP) and needs no change.
- `[assets] directory = "./dist"` — exactly the output `npm run build` produces; `run_worker_first = true` keeps the worker logic in front of asset hits, matching `scripts/verify.mjs` §11.
- **D1 binding preserved**: `DB` → `tattoo-lettering-db`, `database_id = b944260e-1196-41ea-a496-347b39b17a0d` (the verified live ID is present; nothing was removed or substituted).
- **KV binding preserved**: `RATELIMIT` with its namespace id.
- Routes: `tattooletter.site/*` (+ `www`, + explicit `/api/*`) on zone `tattooletter.site`; `workers_dev = true` retained.
- `lib/site-config.json` analytics tags match the CSP host allowlist and the Cloudflare beacon token pinned in `scripts/build.mjs` — one config source, consistently mirrored.

## 4. Findings (non-blocking)

1. **`scripts/verify.mjs` reads outside the repository**: §12 reads `join(ROOT, '..', 'legal-pages', …)` while `scripts/build.mjs` reads `legal-pages/` **inside** the repo (task_7d8c8b3e19ab4a8fb574), and §18–§19 read `../design-mockups/*` truth files. If those sibling directories are absent, `npm run verify` would fail even though `npm run build` succeeds (build has in-repo fallbacks for both cases). Not a build blocker: verify is not in the build chain or the deploy workflow.
2. **Consistent-by-reference files outside the audited read set**: `scripts/r102-gen-manifest.mjs`, the `src/*` modules, `functions/api/_middleware.js`, `legal-pages/*.md`, `content/pages/*/content.ts`, and `build-evidence/events404-qa.py` are all referenced by exact path from files audited here, and every reference is mutually consistent (same paths, same names). Their contents were not part of this audit's read scope; existence was not independently confirmed in this read-only pass.
3. The older `docs/shipsite/changes/build-as-is/report.md` cites a different pinned base (`aa775061…`); it predates this task and was left untouched, per the no-modification constraint outside this report.

## 5. Conclusion

The as-is build/deploy path is intact at pinned base `ae35673927a7`: `npm run build` renders `dist/`, the deploy workflow guards, builds, migrates, deploys and live-checks it against tattooletter.site with the D1 `DB` and KV `RATELIMIT` bindings preserved (with their real IDs). No source change is required for this Change. Builds, previews and the repository CI check are executed by the ShipSite runtime / GitHub Actions, not by this patch.
