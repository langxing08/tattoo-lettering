// verify.mjs — R8 self-check before 墨帅核验:
// 1) 10 URL 渲染存在 + SSR 关键内容在 HTML 源码 2) 禁词/价格零命中 3) robots/sitemap 正确
// 4) canonical/canonical 唯一 5) schema JSON-LD 合法 6) 内链无死链 7) 法律页真实独立路由
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { mdLineText } from '../src/legal-md.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, 'dist');
const { SITE } = await import(join(ROOT, 'src', 'site.config.js'));

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };

const PAGES = [
  'index.html', 'cursive-tattoo-lettering/index.html', 'calligraphy-tattoo-lettering/index.html',
  'old-english-tattoo-lettering/index.html', 'fine-line-tattoo-lettering/index.html',
  'chicano-tattoo-lettering/index.html', 'celtic-tattoo-lettering/index.html',
  'numbers-tattoo-lettering/index.html',
  'tattoo-font-generator-copy-and-paste/index.html',
  // R15 culture cluster
  'chinese-tattoo-generator/index.html', 'kanji-tattoo-generator/index.html',
  'arabic-tattoo-generator/index.html', 'viking-tattoo-generator/index.html',
  'ambigram-tattoo-generator/index.html', 'tribal-tattoo-lettering/index.html',
  // R16.2 batch-2 (size chart 9 + aggregates 2)
  'tattoo-size-chart/index.html', 'tattoo-size-chart/wrist/index.html', 'tattoo-size-chart/arm/index.html',
  'tattoo-size-chart/chest/index.html', 'tattoo-size-chart/neck/index.html', 'tattoo-size-chart/back/index.html',
  'tattoo-size-chart/leg/index.html', 'tattoo-size-chart/hand/index.html', 'tattoo-size-chart/ankle/index.html',
  'lettering-styles/index.html', 'writing-systems/index.html',
  'about/index.html', 'privacy/index.html', 'terms/index.html', 'contact/index.html',
  // R20.1 (t_8eaa43ff): random tattoo placement generator
  'random-tattoo-placement-generator/index.html',
  // R23a (t_2ac9f100): typewriter/graffiti/handwriting style pages + A–Z aggregate + morse generator
  'typewriter-tattoo-lettering/index.html', 'graffiti-tattoo-lettering/index.html',
  'handwriting-tattoo-lettering/index.html', 'tattoo-lettering-alphabet/index.html',
  'morse-code-tattoo-generator/index.html',
  // R25c (t_933178ec): meaning-cluster content pages
  'rune-tattoo-meanings/index.html', 'celtic-tattoo-meanings/index.html',
  // R27c batch-1 (t_74caf335): korean + greek tool pages
  'korean-tattoo-generator/index.html', 'greek-tattoo-generator/index.html',
  // strat-2026-12-07-4bc23dc3: gothic font generator tool_variant page
  'gothic-font-generator/index.html',
  // 增长·12-31 (chg_7d55da18ec724cafbe53): the two aesthetic Unicode tool pages
  // join the required-check list — existence above + tool anchors §35
  // (tattoo-text-generator 404 lesson: a new route must exist in dist AND be
  // checked, not just exist as an app/ Next.js file).
  'aesthetic-font-generator/index.html', 'aesthetic-bio-maker/index.html',
];

// 1. all pages exist
for (const p of PAGES) ok(existsSync(join(DIST, p)), `page exists: /${p === 'index.html' ? '' : p.replace(/index\.html$/, '')}`);

// 2. banned words + prices — scan ALL dist text files
const BANNED = ['guaranteed', '100% accurate', 'unlimited', 'official', 'medical-grade', 'stencil-ready', 'forever free',
  // R15.4 A3 (modun-culture-sensitivity-review §3): addendum §2.1 词表全量 — *-ready 系解禁后仍维持禁用
  'tattoo-ready', 'skin-ready', 'studio-ready', 'artist-grade', 'sterile',
  '$4.99', '$9.99', '$17.99', '4.99', '9.99', '17.99', '$'];
function listFiles(dir) {
  let out = [];
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const fp = join(dir, f.name);
    if (f.isDirectory()) out = out.concat(listFiles(fp));
    else out.push(fp);
  }
  return out;
}
for (const fp of listFiles(DIST)) {
  if (!/\.(html|css|js|txt|xml)$/.test(fp)) continue;
  const raw = readFileSync(fp, 'utf8');
  // '$' check: user-facing content only — strip <script> blocks (inline JS regexes legitimately contain $)
  const txt = raw.replace(/<script[\s\S]*?<\/script>/g, '');
  const rel = fp.replace(DIST + '/', '');
  // '$' check: allow none in user-facing content; schema uses none
  // '$' price check applies to user-facing HTML only (JS uses $ identifiers)
  const isHtml = /\.html$/.test(fp);
  const checkList = isHtml ? BANNED : BANNED.filter(b => b !== '$');
  // R27 (t_74caf335): frozen greek copy (mobi-r27-batch1-copy-v1 G②/§2.5) says
  // "official marks"/"official branding" about the USER'S OWN organization — not a
  // claim about this site. Exactly these two phrases are allowed; bare "official"
  // stays banned site-wide.
  const txtOfficialSafe = txt.replace(/official (marks|branding)/gi, '');
  const hits = checkList.filter(b => (b === 'official' ? txtOfficialSafe : txt).toLowerCase().includes(b.toLowerCase()));
  if (rel === 'robots.txt' || rel === 'sitemap.xml') { /* still scanned */ }
  ok(hits.length === 0, `no banned words/prices: ${rel}${hits.length ? ' — HITS: ' + hits.join(', ') : ''}`);
}

// 3. SSR key content in HTML source (墨引 §8 硬约束)
const home = readFileSync(join(DIST, 'index.html'), 'utf8');
ok(home.includes('<h1>Tattoo Lettering Generator</h1>'), 'home H1 in source');
ok((home.match(/class="card"/g) || []).length >= 20, `home SSR cards ≥20 (got ${(home.match(/class="card"/g) || []).length})`);
// R17 (t_58e67ca1): top disclose banner removed site-wide; full text lives in the
// footer .fdisc block; hero carries the 12px .notice short form. Regex avoids the
// literal <details class="navgrp"> string (gone in R17; guard below asserts that).
ok((home.match(/<details>/g) || []).length === 8, 'home 8 FAQ items in source');
ok(home.includes('application/ld+json'), 'home JSON-LD server-side');
ok(home.includes('What you see here is a font preview'), 'disclosure text present (R17: footer .fdisc)');
ok(home.includes('fonts.googleapis.com') === false, 'no fonts.googleapis.com runtime request');
ok(home.includes('/fonts/fonts.css'), 'self-hosted fonts.css linked');
// R13.10: home carries 2 adslot placeholders, both empty & hidden (regression guard)
ok(home.includes('Ad slot') === false, 'home: no Ad slot dev copy');
const homeAdslots = [...home.matchAll(/<div class="adslot"[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1].trim());
ok(homeAdslots.length === 2 && homeAdslots.every(t => t === ''), `home: 2 empty adslot divs (got ${homeAdslots.length})`);
ok(home.includes('.adslot{display:none}'), 'home: adslot display:none override in CSS');

for (const s of ['cursive', 'calligraphy', 'old-english', 'fine-line', 'chicano', 'celtic', 'numbers']) {
  const p = join(DIST, s + '-tattoo-lettering/index.html');
  const html = readFileSync(p, 'utf8');
  // R23a numbers page: romanyear card upgraded to the date-converter entry in the
  // same grid slot → 5 font cards + 1 .rn-card (not a 6th font card).
  const minCards = s === 'numbers' ? 5 : 6;
  ok((html.match(/class="card"/g) || []).length >= minCards, `${s}: preset cards ≥${minCards} (got ${(html.match(/class="card"/g) || []).length})`);
  const wantFaq = s === 'cursive' ? 8 : s === 'old-english' ? 7 : s === 'chicano' ? 8 : s === 'numbers' ? 6 : 5; // R24a: OE +2 (7) / cursive +2 (8) / chicano +3 (8); R15.2 #20: cursive script 问；R23a: numbers +1 meaning 问
  ok((html.match(/<details>/g) || []).length === wantFaq, `${s}: FAQ ${wantFaq} items (R11.8 + R15.2)`);
  ok(html.includes('Frequently asked questions'), `${s}: FAQ section present`);
  ok(html.includes('Is it free?'), `${s}: keeps top-value generic FAQ (Is it free?)`);
  // FAQ schema and visible block carry the same per-style questions
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const faqSchema = blocks.map(b => b[1]).find(t => t.includes('FAQPage'));
  const schemaQs = [...faqSchema.matchAll(/"name":"((?:[^"\\]|\\.)*)"/g)].map(m => m[1]);
  const visibleQs = [...html.matchAll(/<summary><span class="q">Q\d<\/span>([^<]*)<\/summary>/g)].map(m => m[1]);
  ok(schemaQs.length === wantFaq && visibleQs.length === wantFaq, `${s}: schema & visible FAQ both ${wantFaq} questions`);
  ok(JSON.stringify(schemaQs) === JSON.stringify(visibleQs), `${s}: FAQ schema ↔ visible block identical`);
  ok(html.includes('BreadcrumbList') || html.includes('breadcrumb'), `${s}: breadcrumb present`);
  // R13.10: adslot div must exist as reserved placeholder but carry NO visible copy (regression guard: copy reappearing = FAIL)
  const adslotDivs = [...html.matchAll(/<div class="adslot"[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1].trim());
  ok(adslotDivs.length >= 1, `${s}: ad slot placeholder div present`);
  ok(adslotDivs.every(t => t === ''), `${s}: ad slot div has no visible text`);
  ok(html.includes('Ad slot') === false, `${s}: no 'Ad slot' dev copy anywhere`);
}

// 4. canonical self-referencing absolute
for (const p of PAGES) {
  const html = readFileSync(join(DIST, p), 'utf8');
  const m = html.match(/rel="canonical" href="([^"]+)"/);
  ok(!!m && m[1].startsWith(SITE.baseUrl), `canonical absolute: ${p}`);
  const nRobots = (html.match(/name="robots"/g) || []).length;
  // R12: contact now indexable like all pages (was noindex); workers.dev noindex lives in the Worker header, not page HTML
  ok(nRobots === 1 && html.includes('index, follow'), `robots meta correct: ${p}`);
}

// 5. JSON-LD parses
for (const p of PAGES) {
  const html = readFileSync(join(DIST, p), 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let good = true;
  for (const b of blocks) { try { JSON.parse(b[1]); } catch { good = false; } }
  ok(good, `JSON-LD valid: ${p} (${blocks.length} blocks)`);
}

// 6. internal links resolve to built pages
const INTERNAL = /href="(\/[a-z0-9\-/]*)"/g;
// R16.2: batch-2 URLs join the whitelist; /tattoo-price-calculator/ is the approved
// forward bridge link on the size hub (moyin §6.2 — page ships in a later batch).
const validPaths = new Set(['/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/', '/old-english-tattoo-lettering/', '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/celtic-tattoo-lettering/', '/numbers-tattoo-lettering/', '/tattoo-font-generator-copy-and-paste/', '/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/korean-tattoo-generator/', '/greek-tattoo-generator/', '/arabic-tattoo-generator/', '/viking-tattoo-generator/', '/ambigram-tattoo-generator/', '/tribal-tattoo-lettering/', '/about/', '/privacy/', '/terms/', '/contact/', '/fonts/fonts.css',
  '/lettering-styles/', '/writing-systems/', '/tattoo-size-chart/',
  ...['wrist', 'arm', 'chest', 'neck', 'back', 'leg', 'hand', 'ankle'].map(s => '/tattoo-size-chart/' + s + '/'),
  '/random-tattoo-placement-generator/', '/tattoo-price-calculator/',
  // R23a (t_2ac9f100): 3 style pages + A–Z aggregate + morse generator
  '/typewriter-tattoo-lettering/', '/graffiti-tattoo-lettering/', '/handwriting-tattoo-lettering/', '/tattoo-lettering-alphabet/', '/morse-code-tattoo-generator/',
  // R25c (t_933178ec): meaning-cluster pages
  '/rune-tattoo-meanings/', '/celtic-tattoo-meanings/',
  // strat-2026-12-07-4bc23dc3: gothic font generator tool_variant
  '/gothic-font-generator/',
  // 增长·12-31: the two aesthetic tool pages join the link whitelist
  '/aesthetic-font-generator/', '/aesthetic-bio-maker/',
  // 新内页 (task_81cc60f481f243ab81bd): the tattoo translator tool page joins
  // the link whitelist — both URL shapes resolve to the same page (assets
  // html_handling = auto-trailing-slash; the page's canonical is the no-slash
  // form), so home/adjacent-tool inlinks validate in either shape.
  '/tattoo-translator/', '/tattoo-translator']);
for (const p of PAGES) {
  const html = readFileSync(join(DIST, p), 'utf8');
  let m, bad = [];
  while ((m = INTERNAL.exec(html)) !== null) {
    const href = m[1];
    if (!validPaths.has(href) && !href.startsWith('/#') && href !== '/') bad.push(href);
  }
  ok(bad.length === 0, `internal links OK: ${p}${bad.length ? ' bad=' + bad.join(',') : ''}`);
}

// 7. sitemap = 41 URLs (R15: 19 → R16.2: +11 = 31 → R23a: +5 = 36 → R25c: +2 = 38 → R27c: +2 = 40 → strat-2026-12-07-4bc23dc3: +1 = 41)
const sm = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = sm.match(/<loc>/g) || [];
ok(locs.length === 43, `sitemap 43 URLs (gothic tool_variant +1, aesthetic pages +2, got ${locs.length})`);
// 增长·12-31 (chg_7d55da18ec724cafbe53): the two aesthetic tool pages ship exactly once
for (const u of ['/aesthetic-font-generator/', '/aesthetic-bio-maker/']) {
  ok((sm.match(new RegExp(u.replace(/\//g, '\\/') + '<')) || []).length === 1, `sitemap lists exactly once: ${u}`);
}
// R27c (t_74caf335): the two new routes ship exactly once
for (const u of ['/korean-tattoo-generator/', '/greek-tattoo-generator/']) {
  ok((sm.match(new RegExp(u.replace(/\//g, '\\/') + '<')) || []).length === 1, `sitemap lists exactly once: ${u}`);
}
// R23a: the five new routes ship exactly once
for (const u of ['/typewriter-tattoo-lettering/', '/graffiti-tattoo-lettering/', '/handwriting-tattoo-lettering/', '/tattoo-lettering-alphabet/', '/morse-code-tattoo-generator/']) {
  ok((sm.match(new RegExp(u.replace(/\//g, '\\/') + '<')) || []).length === 1, `sitemap lists exactly once: ${u}`);
}
// strat-2026-12-07-4bc23dc3: gothic tool_variant ships exactly once
ok((sm.match(/\/gothic-font-generator\/</g) || []).length === 1, 'sitemap lists exactly once: /gothic-font-generator/');
ok(sm.includes('/contact/'), 'sitemap includes contact (R12)');
ok(sm.includes('/celtic-tattoo-lettering/') && sm.includes('/numbers-tattoo-lettering/'), 'sitemap includes celtic + numbers (R13.6)');
// R16.2: all 11 new URLs listed exactly once; no price-calculator URL (已砍)
for (const u of ['/lettering-styles/', '/writing-systems/', '/tattoo-size-chart/',
  '/tattoo-size-chart/wrist/', '/tattoo-size-chart/arm/', '/tattoo-size-chart/chest/', '/tattoo-size-chart/neck/',
  '/tattoo-size-chart/back/', '/tattoo-size-chart/leg/', '/tattoo-size-chart/hand/', '/tattoo-size-chart/ankle/']) {
  ok((sm.match(new RegExp(u.replace(/\//g, '\\/') + '<')) || []).length === 1, `sitemap lists exactly once: ${u}`);
}
ok(!sm.includes('price-calculator'), 'sitemap has no price-calculator URL (batch cut)');
  ok(sm.startsWith('<?xml'), 'sitemap is xml');
// R20.1: placement generator listed exactly once
ok((sm.match(/\/random-tattoo-placement-generator\/</g) || []).length === 1, 'R20.1: sitemap lists placement generator exactly once');
// robots
const rb = readFileSync(join(DIST, 'robots.txt'), 'utf8');
ok(rb.includes('Allow: /') && rb.includes('Sitemap: ' + SITE.baseUrl + '/sitemap.xml'), 'robots.txt correct');

// 8. GA4 events present in tool.js
const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
for (const ev of ['preview_triggered', 'style_detail_open', 'copy_text', 'download_png', 'upgrade_click', 'waitlist_submit']) {
  ok(tool.includes("'" + ev + "'") || tool.includes('"' + ev + '"'), `GA4 event coded: ${ev}`);
}
// P1 dead events NOT present
for (const ev of ['checkout_start', 'purchase', 'signup_google_start', 'trial_credit_used', 'credits_purchase', 'credits_spend']) {
  ok(!tool.includes(ev), `P1 event NOT pre-embedded: ${ev}`);
}

// 9. no .ttf/.otf download entry
for (const p of PAGES) {
  const html = readFileSync(join(DIST, p), 'utf8');
  ok(!/\.ttf|\.otf/.test(html), `no ttf/otf downloads: ${p}`);
}

// 10. copy-and-paste page: SSR rows are real Unicode variants (R9.6 P0-1)
{
  const html = readFileSync(join(DIST, 'tattoo-font-generator-copy-and-paste/index.html'), 'utf8');
  // R11.8: cp FAQ = 3 tool Qs + 3 fancy-text/instagram long-tail Qs
  ok((html.match(/<details>/g) || []).length === 6, `cp: FAQ 6 items (R11.8)`);
  ok(html.includes('Instagram or TikTok bio') && html.includes('Instagram font changer'), 'cp: fancy-text/instagram long-tail FAQ present');
  const rows = [...html.matchAll(/<div class="cprow"[^>]*data-style="([a-zA-Z]+)"[^>]*><span class="lbl">([^<]*)<\/span><span class="txt"[^>]*>([^<]*)<\/span>/g)];
  ok(rows.length === 8, `cp page 8 cprow rows with data-style (got ${rows.length})`);
  const texts = rows.map(r => r[3]);
  const unique = new Set(texts);
  ok(unique.size === 8, `cp rows mutually distinct (got ${unique.size} unique of ${texts.length})`);
  const hasAstral = texts.every(t => /[\u{10000}-\u{10FFFF}]/u.test(t));
  ok(hasAstral, 'every cp row contains astral-plane Unicode (not raw text)');
  ok(!texts.includes('Maria'), 'no row renders the raw example text');
  ok(html.includes('<script type="module" src="/cp.js"'), 'cp.js loaded as ES module');
  ok(existsSync(join(DIST, 'unicode-map.js')), 'unicode-map.js emitted to dist');
  const map = readFileSync(join(DIST, 'unicode-map.js'), 'utf8');
  ok(map.includes('CP_STYLES') && map.includes('unicodeStyle'), 'unicode map exports present');
  // no raw-alphabet fallback path: renderer must reference data-style
  const cpjs = readFileSync(join(DIST, 'cp.js'), 'utf8');
  ok(cpjs.includes("data-style") && cpjs.includes('unicodeStyle'), 'cp.js maps rows via unicodeStyle + data-style');
  // stale toast copy gone (P0-1 sub-item)
  for (const js of [cpjs, readFileSync(join(DIST, 'tool.js'), 'utf8')]) {
    ok(!js.includes('Ctrl/Cmd+C'), 'stale toast "Ctrl/Cmd+C" removed');
    ok(js.includes('Press Ctrl+C (or Cmd+C) to copy'), 'fallback toast matches source copy');
  }
}

// 11. wrangler config runs the Worker for asset hits (P1-3 noindex is live code)
{
  const toml = readFileSync(join(ROOT, 'wrangler.toml'), 'utf8');
  ok(/run_worker_first\s*=\s*true/.test(toml), 'wrangler.toml sets run_worker_first = true');
  const wk = readFileSync(join(ROOT, 'worker', 'worker.js'), 'utf8');
  ok(wk.includes("endsWith('.workers.dev')") && wk.includes('X-Robots-Tag'), 'worker noindex logic present');
}

// 11b. R17.2 — waitlist source field name parity between client and Worker
{
  const wk = readFileSync(join(ROOT, 'worker', 'worker.js'), 'utf8');
  ok(/body\.source_page\s*\|\|\s*body\.source/.test(wk), 'R17.2: worker accepts both source_page and source (first non-empty)');
  // every route the client can send (dist sitemap URLs) must pass the Worker whitelist
  const wlSrc = wk.slice(wk.indexOf('SOURCE_WHITELIST'), wk.indexOf('EMAIL_RE'));
  const sm = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const routes = [...sm.matchAll(/<loc>[^<]*\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  const missing = routes.filter(r => !wlSrc.includes("'" + r + "'"));
  ok(missing.length === 0, `R17.2: whitelist covers every sitemap route (missing=${missing.join(',') || 'none'})`);
}

// 11c. R18 (t_44b1dba5) — waitlist feature 字段全链路一致性（静态断言；运行时链路见 r18-waitlist-e2e.mjs）
{
  const wk = readFileSync(join(ROOT, 'worker', 'worker.js'), 'utf8');
  const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
  // worker: feature 白名单 + INSERT 带 feature 列
  ok(wk.includes('FEATURE_WHITELIST'), 'R18: worker FEATURE_WHITELIST present');
  ok(/INSERT INTO waitlist \(email, source_page, created_at, feature\)/.test(wk), 'R18: worker INSERT includes feature column');
  ok(/FEATURE_WHITELIST\.has\(feature\)/.test(wk) && /feature = 'generic'/.test(wk), 'R18: worker feature whitelist fallback → generic');
  // 枚举逐字对齐：worker 白名单 ↔ tool.js WL_FEATURES ↔ modal data-control ↔ footer data-feature
  const FEATURE_IDS = ['true_size_svg', 'stencil_outline', 'mirror_transfer', 'hi_res', 'photo_mockup', 'b2_ai_image', 'generic'];
  for (const f of FEATURE_IDS) {
    ok(wk.includes("'" + f + "'"), `R18: worker whitelist contains ${f}`);
    ok(tool.includes(f + ':'), `R18: tool.js WL_FEATURES contains ${f}`);
  }
  // client: 提交体带 feature；data-control 透传；data-feature 覆盖
  ok(/feature:\s*feature/.test(tool), 'R18: client POST body includes feature');
  ok(/btn\.getAttribute\('data-control'\)/.test(tool), 'R18: modal button data-control → feature passthrough');
  ok(/a\.getAttribute\('data-feature'\)/.test(tool), 'R18: [data-cta=waitlist] data-feature override read');
  // modal 文案含功能名（wlfeat 行渲染自 WL_FEATURES）
  ok(/class=\\"wlfeat\\"|class="wlfeat"/.test(tool) && /You are waiting for/.test(tool) === false, 'R18: wlfeat feature line rendered from WL_FEATURES');
  // 四个 tool 弹层按钮 + photo_mockup 意向按钮的 data-control
  for (const f of ['true_size_svg', 'stencil_outline', 'mirror_transfer', 'hi_res', 'photo_mockup']) {
    ok(tool.includes('data-control="' + f + '"'), `R18: modal Join waitlist button data-control=${f}`);
  }
  // footer: 每个静态页 HTML 含 waitlist 信号链接组 + 同一套 feature ID
  const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
  ok(/data-cta="waitlist" data-feature="true_size_svg"/.test(homeHtml), 'R18: footer waitlist signal link true_size_svg in home HTML');
  for (const f of ['stencil_outline', 'mirror_transfer', 'hi_res', 'photo_mockup']) {
    ok(homeHtml.includes('data-feature="' + f + '"'), `R18: footer signal link ${f} in home HTML`);
  }
  // 所有 dist 页面（含法律页）都加载 tool.js（信号链接需要 openWaitlist 绑定）
  {
    const { readdirSync, statSync } = await import('node:fs');
    const walk = (d) => readdirSync(d).flatMap(f => {
      const p = join(d, f);
      return statSync(p).isDirectory() ? walk(p) : (p.endsWith('.html') ? [p] : []);
    });
    const pages = walk(DIST);
    const noTool = pages.filter(p => !readFileSync(p, 'utf8').includes('/tool.js'));
    ok(noTool.length === 0, `R18: every dist page loads tool.js (missing=${noTool.map(p => p.replace(DIST, '')).join(',') || 'none'})`);
  }
  // CSS: wlfeat 样式已注入
  {
    const css = (homeHtml.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
    ok(css.includes('.wl .wlfeat'), 'R18: .wlfeat CSS shipped in page <style>');
  }
}

// 12. R10.2 B1 — legal pages body must match legal-pages/*.md (modun v0 定稿, 逐段比对)
{
  const LEGAL = { 'about/index.html': 'about.md', 'privacy/index.html': 'privacy.md', 'terms/index.html': 'terms.md', 'contact/index.html': 'contact.md' };
  for (const [page, mdName] of Object.entries(LEGAL)) {
    const html = readFileSync(join(DIST, page), 'utf8');
    // build parity (task_7d8c8b3e19ab4a8fb574): legal-pages now lives INSIDE the
    // repository — scripts/build.mjs reads legal-pages/ at ROOT, so verify must
    // diff against the same in-repo source (no '../' escape beyond ROOT).
    const m = readFileSync(join(ROOT, 'legal-pages', mdName), 'utf8');
    // extract article body, drop tags, unescape entities → page text
    const article = (html.match(/<article class="prose[^"]*"[^>]*>([\s\S]*?)<\/article>/) || [,''])[1];
    const pageText = article.replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ').trim();
    const missing = [];
    for (const rawLine of m.split('\n')) {
      const t = mdLineText(rawLine);
      if (!t) continue;
      if (!pageText.includes(t)) missing.push(t.slice(0, 60));
    }
    ok(missing.length === 0, `legal md ↔ dist body match: ${mdName}${missing.length ? ' — MISSING: ' + missing.join(' | ') : ''}`);
    ok(!html.includes('[P0 baseline'), `old P0 placeholder gone: ${page}`);
  }
  // refund policy P1 input must NOT be published
  ok(!existsSync(join(DIST, 'refund-policy')), 'refund-policy-P1 not published (P1-only)');
  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  ok(!sitemap.includes('refund'), 'sitemap has no refund route');
}

// 13. R10.2 C2 — legal-page meta descriptions are not title echoes
{
  const LEGAL = { 'about/index.html': 'About ', 'privacy/index.html': 'Privacy Policy', 'terms/index.html': 'Terms of Service', 'contact/index.html': 'Contact' };
  for (const [page, tpart] of Object.entries(LEGAL)) {
    const html = readFileSync(join(DIST, page), 'utf8');
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [,''])[1];
    ok(desc.length > 40, `meta description substantive: ${page} (${desc.length} chars)`);
    ok(!desc.includes(SITE.brand), `meta description not a title echo (no brand suffix): ${page}`);
  }
}

// 14. R10.2 C1 — per-font license line + manifest published
{
  ok(existsSync(join(DIST, 'fonts', 'license-manifest.md')), 'license-manifest.md published to dist');
  const manifest = readFileSync(join(DIST, 'fonts', 'license-manifest.md'), 'utf8');
  // count licensed font rows (table rows with a Google Fonts source URL), not literal OFL strings
  // (the manifest's License column uses "同上" ditto cells, per C2 白名单 single-license table)
  const rows = (manifest.match(/^\| [^|]+ \| https:\/\/fonts\.google\.com/gm) || []).length;
  ok(rows >= 31, `manifest lists ≥31 licensed fonts (got ${rows})`);
  ok(manifest.includes('OFL-1.1') && manifest.includes('openfontlicense.org'), 'manifest carries OFL-1.1 license + reference link');
  const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
  ok(tool.includes('license-manifest.md') && tool.includes('SIL Open Font License 1.1'), 'style detail modal carries per-font license line + manifest link');
}

// 15. R17 (t_58e67ca1) — nav: two .ngrp button dropdowns (8/5) + Size Chart &
// Copy & Paste top-level + hamburger; all 15 links ship on every page.
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
  // R11.1 intent survives R17: nav links must not be hidden outside the ≤640px
  // drawer mechanism. The R17 media block hides nav.main ONLY inside ≤640px (the
  // hamburger opens it); assert no display:none on nav.main outside media blocks.
  const outsideMedia = css.replace(/@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  ok(!/nav\.main\{[^}]*display:\s*none/.test(outsideMedia), 'no nav.main display:none outside media blocks (R11.1, R17-scoped)');
  ok(!/navgrp|\.navmenu|details\.navgrp/.test(css), 'R17: zero R15.6 navgrp/navmenu CSS residue');
  ok(css.includes('header.site.r17{background:#1a1713'), 'R17: deep-ink shell #1a1713 in CSS');
  ok(css.includes('.crumb.r17{font-size:12.5px'), 'R17: .crumb.r17 shipped');
  ok(css.includes('.fdisc{'), 'R17: .fdisc footer block shipped');
  ok(css.includes('.notice{font-size:12px'), 'R17: hero .notice 12px shipped');
  const NAV_LINKS = ['cursive-tattoo-lettering', 'calligraphy-tattoo-lettering', 'old-english-tattoo-lettering',
    'fine-line-tattoo-lettering', 'chicano-tattoo-lettering', 'celtic-tattoo-lettering', 'numbers-tattoo-lettering',
    'tribal-tattoo-lettering', 'chinese-tattoo-generator', 'kanji-tattoo-generator', 'korean-tattoo-generator',
    'greek-tattoo-generator', 'arabic-tattoo-generator',
    'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tattoo-font-generator-copy-and-paste',
    'tattoo-size-chart'];
  for (const p of PAGES) {
    const html = readFileSync(join(DIST, p), 'utf8');
    const nav = (html.match(/<nav class="main"[^>]*>([\s\S]*?)<\/nav>/) || [,''])[1];
    const missing = NAV_LINKS.filter(l => !nav.includes('/' + l + '/'));
    ok(missing.length === 0, `nav ships all 17 links (2 groups + Size Chart + C&P) on ${p}${missing.length ? ' — MISSING: ' + missing.join(',') : ''}`);
    if (p === 'index.html') {
      const groups = [...nav.matchAll(/<button class="grpbtn"[^>]*>([^<]+?)&nbsp;/g)].map(m => m[1].trim());
      ok(groups.length === 2 && groups[0] === 'Lettering' && groups[1] === 'Writing', `R17: two grpbtn menus [${groups.join(' | ')}]`);
      const counts = [...nav.matchAll(/<div class="grpmenu">([\s\S]*?)<\/div>/g)].map(m => (m[1].match(/<a href/g) || []).length);
      ok(counts.length === 2 && counts[0] === 8 && counts[1] === 7, `R17+R27: menu counts [8,7] (got [${counts.join(',')}])`);
      const lsMenu = nav.match(/Lettering&nbsp;Styles[\s\S]*?<div class="grpmenu">([\s\S]*?)<\/div>/) || [,''];
      const wsMenu = nav.match(/Writing&nbsp;Systems[\s\S]*?<div class="grpmenu">([\s\S]*?)<\/div>/) || [,''];
      ok(lsMenu[1].includes('/tribal-tattoo-lettering/'), 'R17: Tribal under Lettering Styles');
      ok(!wsMenu[1].includes('/tribal-tattoo-lettering/'), 'R17: Tribal NOT under Writing Systems');
      // top-level exposed links after the two groups
      ok(/<\/div>\s*<a href="\/tattoo-size-chart\/">Size&nbsp;Chart<\/a>\s*<a href="\/tattoo-font-generator-copy-and-paste\/">/.test(nav), 'R17: Size Chart + Copy & Paste top-level after groups');
      ok(html.includes('<button class="navgbtn"') && html.includes('aria-controls="navmain"'), 'R17: hamburger button with aria-controls');
      ok(html.includes('<script src="/r17.js" defer>'), 'R17: r17.js loaded');
      ok(existsSync(join(DIST, 'r17.js')), 'R17: r17.js emitted to dist');
      // R17.3 (t_16459aa9): top-level links share the .grpbtn vertical layout —
      // desktop nav.main>a must carry inline-flex + centering + the 61px min-height
      // box (incl. 2px underline border), and the ≤640px drawer must reset it.
      // CDP-level textTop parity (spread ≤1px @1280/1440) lives in scripts/r173-verify.mjs.
      ok(/nav\.main>a\{[^}]*display:inline-flex;align-items:center/.test(css)
        && /nav\.main>a\{[^}]*min-height:61px/.test(css)
        && /nav\.main>a\{[^}]*border-bottom:2px solid transparent/.test(css)
        && /nav\.main>a:hover\{border-bottom-color:var\(--flash-red\)\}/.test(css),
        'R17.3: desktop top-level nav links vertically centered with grpbtn (61px box, transparent underline)');
      ok(/nav\.main>a\{[^}]*min-height:0/.test(css), 'R17.3: mobile drawer resets min-height for plain links');
    }
  }
}

// 15b. R17 — disclose relocation + breadcrumb structure (all pages)
{
  // legal 4 pages keep their plain layout (30-page matrix: 现状各自维持) —
  // no hero notice, no crumb; their .fdisc FAQ link points at /#faq.
  const LEGAL_PAGES = new Set(['about/index.html', 'privacy/index.html', 'terms/index.html', 'contact/index.html']);
  for (const p of PAGES) {
    const html = readFileSync(join(DIST, p), 'utf8');
    ok(!html.includes('class="disclose"'), `R17: no top disclose banner: ${p}`);
    const footerHtml = (html.match(/<footer class="site">[\s\S]*?<\/footer>/) || [,''])[0];
    ok(/<div class="fdisc">[\s\S]*?What you see here is a font preview — not a tattoo stencil\./.test(footerHtml), `R17: .fdisc full text in footer: ${p}`);
    ok(footerHtml.includes('See FAQ</a> for what to bring your artist.'), `R17: .fdisc FAQ link: ${p}`);
    const notice = (html.match(/<p class="notice">([\s\S]*?)<\/p>/) || [,''])[1];
    if (LEGAL_PAGES.has(p)) {
      ok(!notice, `R17: legal page keeps plain layout (no hero notice): ${p}`);
    } else {
      ok(notice.includes('Font preview only — not a tattoo stencil.') && notice.includes('See FAQ</a>'), `R17: hero .notice short form: ${p}`);
    }
    // breadcrumb: first element below header, .full/.back both present
    // (legal pages are the documented exception — plain layout, no crumb)
    const after = html.split(/<\/header>/)[1] || '';
    const firstEl = (after.match(/^\s*<div class="wrap"><nav class="crumb r17"/m) || [])[0];
    ok(!!firstEl || LEGAL_PAGES.has(p), `R17: crumb.r17 is the first element after header: ${p}`);
    const crumbNav = (html.match(/<nav class="crumb r17"[\s\S]*?<\/nav>/) || [,''])[0];
    if (LEGAL_PAGES.has(p)) {
      ok(!crumbNav, `R17: legal page ships no crumb (plain layout): ${p}`);
    } else {
      ok(crumbNav.includes('class="full"') && crumbNav.includes('class="back"'), `R17: crumb .full + .back shipped: ${p}`);
      const backHref = (crumbNav.match(/<a class="back" href="([^"]+)"/) || [,''])[1];
      ok(backHref === '/' || backHref === '/lettering-styles/' || backHref === '/writing-systems/' || backHref === '/tattoo-size-chart/', `R17: back link targets a real aggregate: ${p} (got ${backHref})`);
    }
  }
  // crumb middle-layer mapping spot checks
  {
    const cel = readFileSync(join(DIST, 'celtic-tattoo-lettering/index.html'), 'utf8');
    ok(/class="back" href="\/lettering-styles\/"[^>]*>.*?Lettering Styles/.test(cel), 'R17: celtic back link → /lettering-styles/');
    const cn = readFileSync(join(DIST, 'chinese-tattoo-generator/index.html'), 'utf8');
    ok(/class="back" href="\/writing-systems\/"[^>]*>.*?Writing Systems/.test(cn), 'R17: chinese back link → /writing-systems/');
    const wr = readFileSync(join(DIST, 'tattoo-size-chart/wrist/index.html'), 'utf8');
    ok(/class="back" href="\/tattoo-size-chart\/"[^>]*>.*?Tattoo Size Chart/.test(wr), 'R17: wrist back link → /tattoo-size-chart/');
    const cp = readFileSync(join(DIST, 'tattoo-font-generator-copy-and-paste/index.html'), 'utf8');
    ok(/class="back" href="\/"[^>]*>.*?Home/.test(cp), 'R17: cp back link → Home');
    const lsHub = readFileSync(join(DIST, 'lettering-styles/index.html'), 'utf8');
    ok(/class="back" href="\/"[^>]*>.*?Home/.test(lsHub), 'R17: aggregate back link → Home');
  }
}

// 16. R11.3 — desktop two-column layout, touch targets, math-glyph fallback, waitlist feedback
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];

  // A. two-column: ≥1024px block must exist and apply columns:2 to .faq and .prose.cols
  ok(/@media\(min-width:1024px\)/.test(css), 'CSS has ≥1024px desktop block (R11.3 A)');
  ok(/\.faq\{[^}]*columns:2/.test(css), '.faq becomes columns:2 at ≥1024px');
  ok(/\.prose\.cols\{[^}]*columns:2/.test(css), '.prose.cols becomes columns:2 at ≥1024px');
  ok(!/nav\.main\{[^}]*columns/.test(css), 'nav.main untouched by column layout');
  // markup: What-is prose (style pages), cp page prose, legal 4 pages carry .cols
  for (const p of PAGES) {
    const html = readFileSync(join(DIST, p), 'utf8');
    if (/class="prose(?! cols)"/.test(html)) ok(false, `single-col .prose without cols in ${p}`);
  }

  // B. touch targets: ≤860px block must raise .mini/.chip/.btn font to ≥12px
  const mob = (css.match(/@media\(max-width:860px\)\{([\s\S]*?)(?:@media|$)/) || [,''])[1];
  ok(/\.mini\{[^}]*font-size:12px/.test(mob) || /\.mini\{[^}]*font-size:1[2-9]px/.test(css), '.mini ≥12px font on mobile');
  ok(/\.chip\{[^}]*font-size:12px/.test(mob) || /\.chip\{[^}]*font-size:1[2-9]px/.test(css), '.chip ≥12px font on mobile');

  // C. math fallback: cp page rows must carry 'Noto Sans Math' before the generic
  const cp = readFileSync(join(DIST, 'tattoo-font-generator-copy-and-paste/index.html'), 'utf8');
  const rowFams = [...cp.matchAll(/class="txt" style="font-family:([^"]*)"/g)].map(m => m[1]);
  ok(rowFams.length === 8, `cp page has 8 unicode rows (got ${rowFams.length})`);
  ok(rowFams.every(f => f.includes("'Noto Sans Math'")), "every cp row font stack includes 'Noto Sans Math'");
  // correct order = Noto BEFORE the generic fallback (math glyphs must hit Noto first)
  ok(rowFams.every(f => !/(cursive|serif|sans-serif|monospace)[^]*'Noto Sans Math'/.test(f)), 'Noto Sans Math precedes the generic fallback');
  ok(existsSync(join(DIST, 'fonts', 'NotoSansMath-400-normal.woff2')), 'NotoSansMath-400-normal.woff2 published to dist/fonts');
  const fontsCss = readFileSync(join(DIST, 'fonts', 'fonts.css'), 'utf8');
  ok(/font-family:\s*'Noto Sans Math'/.test(fontsCss) && fontsCss.includes('NotoSansMath-400-normal.woff2'), 'fonts.css carries the Noto Sans Math @font-face');
  const manifest = readFileSync(join(DIST, 'fonts', 'license-manifest.md'), 'utf8');
  ok(manifest.includes('Noto Sans Math'), 'license manifest lists Noto Sans Math');

  // D. waitlist submit feedback: success + failure states present in shipped tool.js
  // (source file contains JS-escaped \' so match the em-dash tail instead)
  const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
  ok(/on the list .{0,3} we.{0,3}ll email you at launch/.test(tool), "waitlist success toast (You're on the list) ships in tool.js");
  ok(tool.includes('waitlist_submit'), 'GA4 waitlist_submit event preserved');
  ok(/didn't send|try again/i.test(tool), 'waitlist failure feedback present');
}

// 17. R11.6 — mobile card Copy/Zoom: text labels restored (owner rejected icon-only),
// both buttons share 44px height + same font + button style; priority rule in tokens.
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
  // mob = the R11.6 ≤860px block ONLY — CSS up to the next @media after the
  // R11.6 comment (R11.9 adds a later ≤360px block that intentionally collapses
  // the Zoom label; it must not weaken the ≤860px text-label rule above it).
  const r119At = css.indexOf('/* ===== R11.9');
  const mob = css.slice(css.lastIndexOf('@media(max-width:860px)', r119At), r119At);
  // Zoom ships as .mini.zoom with visible text label + aria-label on every card
  ok((home.match(/class="mini zoom"/g) || []).length >= 20, `home SSR cards carry .mini.zoom (got ${(home.match(/class="mini zoom"/g) || []).length})`);
  ok(!/\.mini\.zoom\{[^}]*font-size:0/.test(mob), 'R11.6: no font-size:0 icon-collapse on Zoom (text label stays)');
  ok(!/\.mini\.zoom::before/.test(mob), 'R11.6: no ::before glyph hack on Zoom');
  ok(/\.card \.meta \.mini\{[^}]*min-height:44px/.test(mob), '≤860px: card Copy/Zoom share min-height:44px (unified size)');
  ok(/\.card \.meta \.mini\.copy\{min-width:44px\}/.test(mob), '≤860px: Copy keeps ≥44px width hit box');
  ok(/\.card \.meta \.mini\.zoom\{min-width:44px/.test(mob), '≤860px: Zoom keeps ≥44px width hit box');
  ok(/BUTTON-TIGHTENING PRIORITY/.test(mob), 'tokens carry button-tightening priority rule (padding→shorten→icon last)');
  ok((home.match(/class="mini zoom" type="button" aria-label="[^"]+"/g) || []).length >= 20, 'every Zoom button has a non-empty aria-label');
  // all pages share the same CSS + zoom markup on card-bearing pages
  for (const p of PAGES) {
    const html = readFileSync(join(DIST, p), 'utf8');
    const pageCss = (html.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
    const p119 = pageCss.indexOf('/* ===== R11.9');
    const pMob = pageCss.slice(pageCss.lastIndexOf('@media(max-width:860px)', p119), p119);
    ok(/\.card \.meta \.mini\.zoom\{min-width:44px/.test(pageCss), `R11.6 CSS present: ${p}`);
    ok(!/\.mini\.zoom\{[^}]*font-size:0/.test(pMob), `R11.6 no icon-collapse: ${p}`);
    const nCards = (html.match(/class="card"/g) || []).length;
    const nZoom = (html.match(/class="mini zoom"/g) || []).length;
    ok(nZoom === nCards, `every card's Zoom button has .zoom class: ${p} (${nZoom}/${nCards})`);
  }
}

// 18. R11.7 — zoom modal must stay closable on short viewports (owner-measured:
// modal 802px vs viewport 633px clipped the header/close button off-screen) and
// every Copy affordance carries the plain-text education hint (墨影 copy, 1 line).
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
  // a+b: height cap + internal scroll + safe center alignment
  ok(/\.modal\{[^}]*max-height:calc\(100svh - 2rem\)[^}]*max-height:calc\(100dvh - 2rem\)[^}]*overflow:auto/.test(css), 'R11.7: .modal max-height 100svh→100dvh - 2rem + overflow:auto');
  ok(/\.overlay\{[^}]*align-items:safe center/.test(css), 'R11.7: .overlay align-items:safe center');
  // c: sticky header keeps ESC/close reachable while scrolling inside
  ok(/\.modal \.mhead\{[^}]*position:sticky;top:0[^}]*background:var\(--paper\)/.test(css), 'R11.7: .mhead sticky with paper background');
  // R11.11 owner veto: the per-card 'Copy gives plain text…' hint is removed everywhere
  // (37/37 cards; too noisy, wrong audience). Correct education lands in R12 (FAQ/dedicated
  // copy by 墨影). The zoom-modal Copy-row hint (different, 1-line copy) stays.
  for (const p of PAGES) {
    const html = readFileSync(join(DIST, p), 'utf8');
    const pageCss = (html.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
    ok(/max-height:calc\(100dvh - 2rem\)/.test(pageCss), `R11.7 modal CSS present: ${p}`);
    const nHints = (html.match(/Copy gives plain text/g) || []).length;
    ok(nHints === 0, `R11.11 card hint removed on every card: ${p} (${nHints} left)`);
  }
  // modal Copy row hint in shipped tool.js (zoom modal is JS-rendered)
  const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
  ok(/Copy Unicode text<\/strong><span class="hint">plain text/.test(tool), 'R11.7 zoom modal Copy row carries hint (dist tool.js)');
  const toolSrc = readFileSync(join(ROOT, 'src', 'tool.js'), 'utf8');
  ok(/Copy Unicode text<\/strong><span class="hint">plain text/.test(toolSrc), 'R11.7 zoom modal Copy row carries hint (src tool.js)');
  // design truth source stays in sync (gen.py regenerates mockups + tokens.css).
  // build-fallback parity (scripts/build.mjs FALLBACK_BASE_CSS): ../design-mockups
  // was never committed to the repository. When the sibling truth file is absent,
  // build ships its documented in-repo fallback stylesheet and there is no external
  // truth left to diff against — mirror that fallback path here (and keep asserting
  // the fallback exists in build.mjs) instead of crashing on ENOENT.
  const GEN_PY = join(ROOT, '..', 'design-mockups', 'gen.py');
  if (existsSync(GEN_PY)) {
    const gen = readFileSync(GEN_PY, 'utf8');
    ok(/align-items:safe center/.test(gen) && /max-height:calc\(100dvh - 2rem\)/.test(gen), 'R11.7 truth source gen.py in sync');
  } else {
    const buildSrc = readFileSync(join(ROOT, 'scripts', 'build.mjs'), 'utf8');
    ok(/const FALLBACK_BASE_CSS = `/.test(buildSrc), 'R11.7 truth source: ../design-mockups/gen.py absent — build uses the documented in-repo FALLBACK_BASE_CSS (scripts/build.mjs), nothing external to sync');
  }
}

// 19. R11.9 — ≤360px small phones (moshuai 320px measurement: card content box
// ~72px, Copy 44px + "⤢ Zoom" 54px = 98px overflowed the frame by 7px on 37/37
// cards). Fix: ≤360px Zoom visually collapses to the lone "⤢" glyph via
// font-size:0 + ::before, aria-label keeps the accessible name, ≥44×44 hit area.
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [,''])[1];
  const r119 = css.slice(css.indexOf('/* ===== R11.9'));
  ok(/@media\(max-width:360px\)/.test(r119), 'R11.9: ≤360px media query present');
  ok(/\.card \.meta \.mini\.zoom\{font-size:0\}/.test(r119), 'R11.9: card Zoom collapses text at ≤360px (font-size:0)');
  ok(/\.card \.meta \.mini\.zoom::before\{content:"⤢";font-size:12px/.test(r119), 'R11.9: ::before restores the ⤢ glyph at 12px');
  ok(/aria-label="Zoom in to preview"/.test(home), 'R11.9: Zoom accessible name kept via aria-label (DOM text is hidden but still read)');
  for (const p of PAGES) {
    const pageCss = ((readFileSync(join(DIST, p), 'utf8').match(/<style>([\s\S]*?)<\/style>/)) || [,''])[1];
    ok(/R11.9 \(mojie\)/.test(pageCss) && /@media\(max-width:360px\)/.test(pageCss), `R11.9 CSS present: ${p}`);
  }
  // truth sources in sync: gen.py + tokens.css + 4 mockups.
  // build-fallback parity (scripts/build.mjs FALLBACK_BASE_CSS): ../design-mockups
  // was never committed to the repository. When the sibling truth files are absent,
  // build ships its documented in-repo fallback stylesheet and there is nothing
  // external to diff against — mirror that fallback path here (and keep asserting
  // the fallback exists in build.mjs) instead of crashing on ENOENT.
  const MOCK_DIR = join(ROOT, '..', 'design-mockups');
  const truthPresent = existsSync(join(MOCK_DIR, 'gen.py')) && existsSync(join(MOCK_DIR, 'assets', 'tokens.css'));
  if (truthPresent) {
    const gen = readFileSync(join(MOCK_DIR, 'gen.py'), 'utf8');
    const tokens = readFileSync(join(MOCK_DIR, 'assets', 'tokens.css'), 'utf8');
    ok(/R11.9 \(mojie\)/.test(gen) && /\.mini\.zoom::before\{content:"⤢"/.test(gen), 'R11.9 truth source gen.py in sync');
    ok(/R11.9 \(mojie\)/.test(tokens) && /\.mini\.zoom::before\{content:"⤢"/.test(tokens), 'R11.9 tokens.css in sync');
    for (const m of ['mockup-home.html', 'mockup-style-chicano.html', 'mockup-states.html', 'mockup-copy-paste.html']) {
      const muPath = join(MOCK_DIR, m);
      const mu = existsSync(muPath) ? readFileSync(muPath, 'utf8') : '';
      ok(/R11.9 \(mojie\)/.test(mu) && /\.mini\.zoom::before\{content:"⤢"/.test(mu), `R11.9 mockup in sync: ${m}`);
    }
  } else {
    const buildSrc = readFileSync(join(ROOT, 'scripts', 'build.mjs'), 'utf8');
    ok(/const FALLBACK_BASE_CSS = `/.test(buildSrc), 'R11.9 truth sources: ../design-mockups absent — build uses the documented in-repo FALLBACK_BASE_CSS (scripts/build.mjs), nothing external to sync');
  }
}

// 20. R13.6 — M1 two new pages: celtic + numbers (moyin-new-urls-seo-v0 §1 verbatim SEO,
// irish/gaelic absorbed in copy, no converter on numbers page, interlinks per §1/§4)
{
  // celtic — Title/H1/Meta verbatim from moyin §1.1
  {
    const html = readFileSync(join(DIST, 'celtic-tattoo-lettering/index.html'), 'utf8');
    ok(html.includes('<title>Celtic Tattoo Lettering Generator – Free Preview</title>'), 'celtic: Title verbatim (moyin §1.1)');
    ok(html.includes('<h1>Celtic Tattoo Lettering Generator</h1>'), 'celtic: H1 verbatim');
    ok(html.includes('content="Type a name or phrase and preview it in Celtic tattoo lettering styles — uncial and insular fonts with Irish roots. Free to copy and download."'), 'celtic: Meta verbatim');
    ok(/irish/i.test(html) && /gaelic/i.test(html), 'celtic: irish/gaelic semantics absorbed (no separate page)');
    ok(/Book of Kells/.test(html), 'celtic: uncial/insular/Book of Kells 考据 present');
    ok(html.includes('href="/old-english-tattoo-lettering/"'), 'celtic: vs old-english 辨析内链 present');
    ok(html.includes('href="/numbers-tattoo-lettering/"'), 'celtic: → numbers 内链 present (date 场景共现)');
    const crumb = html.match(/BreadcrumbList[\s\S]{0,400}?celtic-tattoo-lettering\//);
    ok(!!crumb, 'celtic: breadcrumb item URL = real slug');
  }
  // numbers — Title/H1/Meta verbatim from moyin §1.2
  {
    const html = readFileSync(join(DIST, 'numbers-tattoo-lettering/index.html'), 'utf8');
    ok(html.includes('<title>Tattoo Numbers Generator – Fonts for Dates &amp; Numerals</title>'), 'numbers: Title verbatim (moyin §1.2)');
    ok(html.includes('<h1>Tattoo Numbers Generator</h1>'), 'numbers: H1 verbatim');
    ok(html.includes('content="Preview dates, years and lucky numbers in tattoo number fonts — blackletter, roman and script numerals. Free to copy and download."'), 'numbers: Meta verbatim');
    ok(/roman numeral/i.test(html), 'numbers: roman numeral 长尾 absorbed');
    // R23a (t_2ac9f100) 红线反转：numbers 页现在有转换器（moyin-r22-outlines §5）。
    // 旧断言「不做转换器」随之作废 —— 现在 assert 转换器组件真实落地。
    ok(/converter/i.test(html), 'numbers: converter present (R23a red line flipped)');
    ok(html.includes('id="rnCard"') && html.includes('id="rnConv"'), 'numbers: rnCard grid entry + rnConv widget present');
    ok(html.includes('id="roman-numeral-dates"'), 'numbers: #roman-numeral-dates anchor present');
    ok((html.match(/class="rn-row"/g) || []).length === 6, `numbers: converter widget 6 layouts (got ${(html.match(/class="rn-row"/g) || []).length})`);
    ok(html.includes('<script src="/r23.js" defer>'), 'numbers: r23.js loaded');
    ok(!html.includes('romanyear'), 'numbers: romanyear preset card gone (upgraded to converter entry)');
    ok(html.includes('href="/old-english-tattoo-lettering/"'), 'numbers: ↔ old-english 内链 (blackletter 数字同源)');
    ok(html.includes('href="/fine-line-tattoo-lettering/"'), 'numbers: → fine-line 内链 (细线小数字场景)');
    ok(html.includes('href="/tattoo-font-generator-copy-and-paste/"'), 'numbers: copy-and-paste 分流 present');
    // per-page example: SSR cards show a year, not the name
    const firstSamp = html.match(/class="samp"[^>]*>([^<]*)</);
    ok(firstSamp && /^\d{4}$/.test(firstSamp[1]), `numbers: SSR example is a year (got ${firstSamp && firstSamp[1]})`);
    const crumb = html.match(/BreadcrumbList[\s\S]{0,400}?numbers-tattoo-lettering\//);
    ok(!!crumb, 'numbers: breadcrumb item URL = real slug');
    // tattoo numbers 主词在前，无 AI-generator 头词
    ok(!/ai tattoo generator/i.test(html), 'numbers: no ai-generator head term');
  }
  // home matrix 5→7 (moyin §4 rule 1) → R23a: +3 style cards + alphabet + morse = 18
  {
    const home = readFileSync(join(DIST, 'index.html'), 'utf8');
    const cards = (home.match(/class="stylecard"/g) || []).length;
    ok(cards === 18, `home style matrix = 18 cards (11 lettering+alphabet + 6 writing systems incl. morse, got ${cards})`);
    ok(home.includes('href="/celtic-tattoo-lettering/"') && home.includes('href="/numbers-tattoo-lettering/"'), 'home matrix links celtic + numbers');
  }
  // celtic ↔ numbers interlink both ways (§1.1 出链 + §1.2 互链)
  {
    const celtic = readFileSync(join(DIST, 'celtic-tattoo-lettering/index.html'), 'utf8');
    const nums = readFileSync(join(DIST, 'numbers-tattoo-lettering/index.html'), 'utf8');
    ok(celtic.includes('href="/numbers-tattoo-lettering/"') && nums.includes('href="/celtic-tattoo-lettering/"'), 'celtic ↔ numbers interlinked both ways');
  }
  // preset fonts only from existing family catalog (all shipped files self-hosted)
  {
    const fontsJs = readFileSync(join(ROOT, 'src', 'fonts.js'), 'utf8');
    const distFams = readdirSync(join(DIST, 'fonts')).filter(f => f.endsWith('.woff2')).length;
    // R15→R23a: culture cluster shipped 901 woff2; R27c (t_74caf335): +korean
    // numbered unicode-range slices + greek named subsets = 1854 self-hosted woff2
    ok(distFams === 1854, `culture font files shipped (dist woff2 = ${distFams}, expect 1854)`);
    // code entries only (strip comments) may not introduce families beyond the shipped woff2 files
    const codeOnly = fontsJs.replace(/\/\/[^\n]*/g, '');
    const famsUsed = [...codeOnly.matchAll(/family:\s*"'([^']+)'"/g)].map(m => m[1]);
    const shipped = new Set(readdirSync(join(DIST, 'fonts')).filter(f => f.endsWith('.woff2')).map(f => f.replace(/-400-normal\.greek\.woff2$|-400-normal\.woff2$|-500-normal\.woff2$|-700-normal\.woff2$|-800-normal\.woff2$|-400-italic\.woff2$|-500-italic\.woff2$|-600-normal\.woff2$|-600-italic\.woff2$|-400-normal\.\d+\.woff2$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2')));
    const unknown = famsUsed.filter(f => !shipped.has(f));
    ok(unknown.length === 0, `fonts.js families all map to shipped woff2 files${unknown.length ? ' — UNKNOWN: ' + unknown.join(',') : ''}`);
  }
  // tool.js hydration reads per-page example from DOM
  {
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(tool.includes("querySelector('.card .samp')"), 'tool.js reads SSR example from DOM (per-page example hydration)');
  }
  // R13.9 watermark params regression (真源 moying-watermark-spec-v0.md §3/§4, 稿A) — 防后续改丢
  {
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(tool.includes("text: 'tattooletter.site'"), 'wm: text = tattooletter.site');
    ok(tool.includes('opacity: 0.45'), 'wm: fill-opacity 45%');
    ok(tool.includes('sizeRatio: 0.03'), 'wm: size = short side ×3%');
    ok(tool.includes('minSizeRatio: 0.025'), 'wm: arbitration floor 2.5% (spec §4)');
    ok(tool.includes("inkDark: '#14120E'") && tool.includes("inkLight: '#F3EEE4'"), 'wm: dark/light ink versions = --ink/--paper tokens');
    ok(tool.includes('lumThreshold: 0.5'), 'wm: luminance threshold 0.5 (light→dark-ink, dark→light-ink)');
    ok(tool.includes("'Space Mono','Courier New',ui-monospace,monospace'") || tool.includes('"\'Space Mono\',\'Courier New\',ui-monospace,monospace"'), 'wm: Space Mono with monospace fallback');
    ok(tool.includes('rotate(Math.PI)'), 'wm: canvas twin drawn at 180°');
    ok(tool.includes('rotate(180 '), 'wm: SVG group twin rotate(180 cx cy) — spec §3 template shape');
    ok(tool.includes('id="tlg-watermark"'), 'wm: SVG group id = tlg-watermark (spec §3)');
    ok(/drawWatermark\(ctx/.test(tool), 'wm: wired into free PNG export (exportPNG canvas)');
    ok(/SVG downloaded — screen size, no watermark/.test(tool), 'wm: SVG export stays clean (free tier split per PRD §B3/N5)');
    ok(!/SVG downloaded[^']*watermark included/.test(tool), 'wm: no watermark on SVG export path');
    // 禁删孪生/禁挪位 red lines: upright + twin must both be drawn at the same corner coords
    ok((tool.match(/ctx\.fillText\(WM\.text, x, y\)/g) || []).length === 2, 'wm: exactly two canvas text draws (upright + rotated twin)');
  }
  // .wm-demo watermark demo band must NOT ship in build output (老板已批去掉, R13.9)
  {
    let hits = [];
    for (const fp of listFiles(DIST)) {
      if (!/\.(html|css|js)$/.test(fp)) continue;
      if (readFileSync(fp, 'utf8').includes('wm-demo')) hits.push(fp.replace(DIST + '/', ''));
    }
    ok(hits.length === 0, `no .wm-demo band in build output${hits.length ? ' — HITS: ' + hits.join(', ') : ''}`);
  }
}

// 22. R13.11 — style pages: chips only render this page's cats; empty-state element present
{
  const stylePages = [
    ['cursive', 'cursive'], ['calligraphy', 'calligraphy'], ['old-english', 'old english'],
    ['fine-line', 'fine line'], ['chicano', 'chicano'], ['celtic', 'celtic'], ['numbers', 'numbers'],
  ];
  for (const [slug, cat] of stylePages) {
    const html = readFileSync(join(DIST, slug + '-tattoo-lettering/index.html'), 'utf8');
    const chipCats = [...html.matchAll(/class="chip"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    ok(chipCats.length === 2 && chipCats.includes('all') && chipCats.includes(cat),
      `${slug}: chips = All + ${cat} only (got [${chipCats.join(',')}])`);
    // every other CATEGORIES value must be absent from the chip row of this page
    const otherCats = ['cursive', 'calligraphy', 'old english', 'fine line', 'chicano', 'celtic', 'numbers', 'script', 'gothic']
      .filter(c => c !== cat && c !== 'all');
    const stray = otherCats.filter(c => chipCats.includes(c));
    ok(stray.length === 0, `${slug}: no unrelated cat chips${stray.length ? ' — STRAY: ' + stray.join(',') : ''}`);
    // R13.13: full-site escape hatch — 'All styles →' link at the chip-row tail, href '/'
    const allStylesLinks = [...html.matchAll(/<a class="chip-link" href="([^"]*)">All styles →<\/a>/g)].map(m => m[1]);
    ok(allStylesLinks.length === 1 && allStylesLinks[0] === '/',
      `${slug}: exactly one all-styles link with href='/' (got ${JSON.stringify(allStylesLinks)})`);
    ok(html.includes('.chip-link{'), `${slug}: chip-link CSS shipped (inlined)`);
    ok(html.includes('id="grid-empty"') && html.includes('No fonts in this style on this page'), `${slug}: empty-state element + copy present`);
  }
  // home + copy-paste unaffected — R15 regroups the home chips into All + Lettering 7 + Writing systems 6
  {
    const home = readFileSync(join(DIST, 'index.html'), 'utf8');
    const chipCats = [...home.matchAll(/class="chip"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    ok(chipCats.length === 17, `home: full chip set intact (R23a: 17 = All + Lettering 11 incl. Tribal/Typewriter/Graffiti/Handwriting + Writing 5, got ${chipCats.length})`);
    // R13.13: all-styles link is style-pages only (CSS class ships everywhere; the anchor must not)
    ok(!/<a class="chip-link"/.test(home), 'home: no all-styles link (style pages only)');
    ok(home.includes('id="grid-empty"'), 'home: empty-state element present');
    // CSS is inlined per page (<style>${css}</style> in build.mjs page())
    ok(/\.empty\[hidden\]\{display:none\}/.test(home) && /\.empty\{/.test(home), 'css: .empty styles shipped (inlined)');
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(tool.includes('updateEmpty') && tool.includes("$('#grid-empty')"), 'tool.js: empty-state toggle wired');
  }
}

// 23. R15 — culture cluster: 6 new pages, verified bar, render-don't-translate, RTL, chips grouping, merged cats
{
  const CULTURE = [
    ['chinese-tattoo-generator', 'Chinese Tattoo Generator', true],
    ['kanji-tattoo-generator', 'Kanji Tattoo Generator', true],
    ['arabic-tattoo-generator', 'Arabic Tattoo Generator', true],
    ['viking-tattoo-generator', 'Viking Tattoo Generator', true],
    ['ambigram-tattoo-generator', 'Ambigram Tattoo Generator', false],
    ['tribal-tattoo-lettering', 'Tribal Tattoo Lettering Generator', false],
    // R27c batch-1 (t_74caf335)
    ['korean-tattoo-generator', 'Korean Tattoo Generator', true],
    ['greek-tattoo-generator', 'Greek Tattoo Generator', true],
  ];
  for (const [slug, h1, hasVerifiedBar] of CULTURE) {
    const html = readFileSync(join(DIST, slug + '/index.html'), 'utf8');
    ok(html.includes(`<h1>${h1}</h1>`), `${slug}: H1 verbatim`);
    ok((html.match(/class="card"/g) || []).length >= 6, `${slug}: preset cards ≥6`);
    // R25c (t_933178ec): chinese/kanji FAQ grew 5→7 (mistake-check questions, outline §3/§4)
    // R27c (t_74caf335): korean/greek ship shared 'Is it free?' + 6 own = 7
    const faqExpected = { 'chinese-tattoo-generator': 7, 'kanji-tattoo-generator': 7, 'korean-tattoo-generator': 7, 'greek-tattoo-generator': 7 }[slug] ?? 5;
    ok((html.match(/<details>/g) || []).length === faqExpected, `${slug}: FAQ ${faqExpected} items`);
    ok(html.includes('Frequently asked questions'), `${slug}: FAQ section present`);
    // sitemap entry
    ok(readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes(`/${slug}/`), `${slug}: in sitemap`);
    // R13.11 behavior: chips render only this page's cat + All; R13.13 all-styles link kept
    const chipCats = [...html.matchAll(/class="chip"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    ok(chipCats[0] === 'all', `${slug}: first chip is All`);
    ok(chipCats.length >= 2, `${slug}: page chips rendered`);
    ok(/<a class="chip-link" href="\/">All styles →<\/a>/.test(html), `${slug}: all-styles link href='/'`);
    // no fonts.googleapis.com runtime request (大陆禁令)
    ok(!html.includes('fonts.googleapis.com'), `${slug}: no fonts.googleapis.com`);
    if (hasVerifiedBar) {
      ok(html.includes('class="verified"'), `${slug}: verified bar present`);
      ok(/we render it, we don't translate it|letter mapping, not translation/.test(html), `${slug}: render-not-translate copy`);
    }
    // FAQ Q2 red line: translation refused (chinese/kanji/arabic/viking per mockup spec §2.2)
    if (slug !== 'ambigram-tattoo-generator' && slug !== 'tribal-tattoo-lettering') {
      ok(/Can you translate|translate for me|translation/i.test(html), `${slug}: translation red-line FAQ present`);
    }
  }
  // arabic: RTL sample styling + dir=rtl input wiring in tool.js
  {
    const ar = readFileSync(join(DIST, 'arabic-tattoo-generator/index.html'), 'utf8');
    ok(/\.samp\.rtl\{direction:rtl;unicode-bidi:isolate\}/.test(ar), 'arabic: .samp.rtl rule shipped');
    ok((ar.match(/class="samp rtl"/g) || []).length >= 6, `arabic: RTL sample cards ≥6 (got ${(ar.match(/class="samp rtl"/g) || []).length})`);
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(/input\.dir = cat === 'arabic' \? 'rtl' : 'auto'/.test(tool), 'tool.js: input dir switches to rtl for arabic');
    ok(/data-URI|data:font|btoa/.test(tool), 'tool.js: SVG export embeds font via data-URI');
  }
  // viking: rune mapping conversion in tool.js + runic fonts self-hosted
  {
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(/toRunes|runicMap|elderFuthark/i.test(tool), 'tool.js: rune mapping conversion wired');
    ok(existsSync(join(DIST, 'fonts')) && readdirSync(join(DIST, 'fonts')).some(f => /runic/i.test(f)), 'fonts: Noto Runic self-hosted in dist');
  }
  // ambigram: dual input + rotate button + watermark unit reuse
  {
    const am = readFileSync(join(DIST, 'ambigram-tattoo-generator/index.html'), 'utf8');
    ok((am.match(/Rotate 180°/g) || []).length >= 1, 'ambigram: rotate button present');
    ok(/id="amb-a"|dual/i.test(am), 'ambigram: dual input markup present');
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(tool.includes('window.tlgWatermark'), 'tool.js: tlgWatermark unit shipped (B3 ambigram reuse)');
  }
  // R15.6 home chips grouping: two titled groups with breadcrumb anchors, All inside Lettering Styles
  {
    const home = readFileSync(join(DIST, 'index.html'), 'utf8');
    const rows = [...home.matchAll(/<div class="chips-row" id="([a-z-]+)"><span class="glabel">([^<]+)<\/span>/g)].map(m => `${m[1]}:${m[2]}`);
    ok(rows.length === 2 && rows[0] === 'lettering-styles:Lettering Styles' && rows[1] === 'writing-systems:Writing Systems', `home: two titled groups with anchors [${rows.join(' | ')}]`);
    const lettering = home.match(/chips-row" id="lettering-styles"[\s\S]*?<\/div><\/div>/) || [''];
    for (const c of ['All', 'Cursive', 'Calligraphy', 'Old English', 'Fine Line', 'Chicano', 'Celtic', 'Numbers', 'Tribal']) {
      ok(lettering[0].includes(`>${c}<`), `home: Lettering Styles chip "${c}"`);
    }
    const ws = home.match(/chips-row" id="writing-systems"[\s\S]*?<\/div><\/div>/) || [''];
    for (const c of ['Chinese', 'Kanji', 'Arabic', 'Viking', 'Ambigram']) {
      ok(ws[0].includes(`>${c}<`), `home: Writing Systems chip "${c}"`);
    }
    // R15.6 regroup: Tribal in Lettering Styles, not Writing Systems
    ok(!ws[0].includes('>Tribal<'), 'home: Tribal NOT in Writing Systems chips (owner-approved regroup)');
    // anchors unique on the page (chips groups own them; hub sections below carry no id)
    ok((home.match(/id="lettering-styles"/g) || []).length === 1 && (home.match(/id="writing-systems"/g) || []).length === 1, 'home: anchors appear exactly once (on the chips groups)');
    // .glabel is a span, not a button/chip — group labels carry no control semantics
    ok(!/<button[^>]*class="glabel"/.test(home) && !/class="glabel"[^>]*data-cat/.test(home), 'home: .glabel is text, not a control');
    // merged cats gone from the GLOBAL cat namespace: no script/gothic data-cat on home/style pages
    // (ambigram page keeps page-local chips Symmetric/Script/Serif/Gothic per moying §2.2 ④ — exempt)
    {
      let stray = [];
      for (const fp of listFiles(DIST)) {
        if (!/\.html$/.test(fp)) continue;
        if (/ambigram-tattoo-generator/.test(fp)) continue; // page-local chips, not global cats
        const raw = readFileSync(fp, 'utf8');
        if (/data-cat="script"|data-cat="gothic"/.test(raw)) stray.push(fp.replace(DIST + '/', ''));
      }
      ok(stray.length === 0, `no script/gothic data-cat after R15 merge${stray.length ? ' — HITS: ' + stray.join(', ') : ''}`);
    }
  }
  // style pages: chips grouping NOT applied (R13.11 single-cat rows unchanged; groups are home-only)
  {
    const cel = readFileSync(join(DIST, 'celtic-tattoo-lettering/index.html'), 'utf8');
    ok(!cel.includes('class="glabel"'), 'celtic: no group labels on style page (home-only grouping)');
  }
  // cjk/arabic self-hosted: unicode-range split files present (R14.2 §6 plan B)
  {
    const files = readdirSync(join(DIST, 'fonts'));
    ok(files.some(f => /^\[?[0-9]/.test(f) === false && /arabic\.woff2$/.test(f)) || files.some(f => /\.arabic\.woff2$/.test(f)), 'fonts: arabic unicode-range subsets shipped');
    const cjk = files.filter(f => /Noto(Serif|Sans)(SC|JP)/.test(f));
    ok(cjk.length > 0, `fonts: CJK subset files shipped (got ${cjk.length})`);
  }
}

// 26. R15.4 — 墨盾 A1/A2 修复 + R15.2 定稿落地 + 墨测 P1/P2 复验口径回归守卫
{
  const cn = readFileSync(join(DIST, 'chinese-tattoo-generator/index.html'), 'utf8');
  ok(cn.includes('renders them in print-ready font styles'), 'A1: chinese answer uses print-ready wording');
  const ar = readFileSync(join(DIST, 'arabic-tattoo-generator/index.html'), 'utf8');
  ok(ar.includes('religious or cultural significance for many people'), 'A2: arabic neutral religious/cultural note present');
  // R15.2 定稿抽查（全量 24 项见 mojie-r154-culture-fixes-v0.md）
  ok(ar.includes('even the dots matter'), 'R15.2 #9: arabic missing-dot risk sentence');
  const kb = readFileSync(join(DIST, 'kanji-tattoo-generator/index.html'), 'utf8');
  ok(kb.includes('Single characters and short compounds preview best'), 'R15.2 #7: kanji free-preview hint');
  const vk = readFileSync(join(DIST, 'viking-tattoo-generator/index.html'), 'utf8');
  ok(vk.includes('norse rune lettering'), 'R15.2 #10: viking norse rune lettering absorbed');
  const tr = readFileSync(join(DIST, 'tribal-tattoo-lettering/index.html'), 'utf8');
  ok(tr.includes('Filipino tribal lettering'), 'R15.2 #15: tribal Filipino absorbed');
  const am = readFileSync(join(DIST, 'ambigram-tattoo-generator/index.html'), 'utf8');
  ok(am.includes('one per box'), 'R15.2 #14: ambigram dual-input copy');
  // P1-1: OE/cursive gothic+script 吸收三落点（moyin §7.1/7.2）
  const oe = readFileSync(join(DIST, 'old-english-tattoo-lettering/index.html'), 'utf8');
  ok(oe.includes('gothic tattoo fonts or blackletter lettering'), 'P1-1: OE 首段 gothic 同指句');
  ok(oe.includes('Gothic tattoo fonts and Old English — same family?'), 'P1-1: OE gothic 辨析 H3');
  ok(oe.includes('Are gothic and Old English tattoo fonts the same thing?'), 'P1-1: OE gothic FAQ（Q3 合并版）');
  const cu = readFileSync(join(DIST, 'cursive-tattoo-lettering/index.html'), 'utf8');
  ok(cu.includes('also called script lettering'), 'P1-1: cursive 首段 script 同指句');
  ok(cu.includes('Script vs cursive tattoo fonts — what'), 'P1-1: cursive script 辨析 H3');
  ok(cu.includes('difference between script and cursive tattoo fonts'), 'P1-1: cursive script FAQ');
  // P1-2: ambigram 卡片样本非 null + 双输入接卡
  ok(!am.includes('>null<'), 'P1-2: ambigram SSR cards carry no literal null');
  const amSamps = [...am.matchAll(/class="samp[^"]*"[^>]*>([^<]*)</g)].map(m => m[1]);
  ok(amSamps.length === 6 && amSamps.every(t => t.trim() !== ''), `P1-2: ambigram 6 card samples non-empty (first: ${JSON.stringify(amSamps[0])})`);
  const toolSrc2 = readFileSync(join(ROOT, 'src', 'tool.js'), 'utf8');
  ok(toolSrc2.includes('ambText'), 'P1-2: src tool.js wires dual inputs into card text flow');
  const toolDist2 = readFileSync(join(DIST, 'tool.js'), 'utf8');
  ok(toolDist2.includes('ambText'), 'P1-2: dist tool.js ships ambigram dual-input wiring');
  // P2-1: 页内 chips ↔ 卡片集合闭合（无藏卡）
  for (const slug of ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering', 'korean-tattoo-generator', 'greek-tattoo-generator']) {
    const html = readFileSync(join(DIST, slug + '/index.html'), 'utf8');
    const chipCats = [...html.matchAll(/class="chip"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    const cardCats = [...html.matchAll(/class="card"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    const hidden = [...new Set(cardCats)].filter(c => !chipCats.includes(c));
    ok(hidden.length === 0, `P2-1: ${slug} chips cover all card cats${hidden.length ? ' — HIDDEN: ' + hidden.join(',') : ''}`);
  }
}

// 27. R16.2 — batch-2: 26-point breadcrumb retarget, 11 new pages, home entries
{
  // a) old /#anchor middle-layer links: ZERO left anywhere in dist HTML+JSON-LD
  {
    let hits = [];
    for (const fp of listFiles(DIST)) {
      if (!/\.html$/.test(fp)) continue;
      const raw = readFileSync(fp, 'utf8');
      for (const anchor of ['/#lettering-styles', '/#writing-systems']) {
        const n = (raw.match(new RegExp(anchor.replace(/\//g, '\\/'), 'g')) || []).length;
        if (n) hits.push(`${fp.replace(DIST + '/', '')}: ${anchor} ×${n}`);
      }
    }
    ok(hits.length === 0, `R16.2: old /#anchor middle-layer links fully retargeted (26 pts)${hits.length ? ' — HITS: ' + hits.join(', ') : ''}`);
  }
  // b) retarget count: 26 = 13 HTML crumb links + 13 JSON-LD BreadcrumbList items
  // (8 style pages + tribal → /lettering-styles/, 5 culture → /writing-systems/;
  // aggregate pages' own CollectionPage/ItemList URL strings are excluded — only
  // BreadcrumbList position-2 items with an aggregate URL count.)
  {
    let crumbs = 0, jsonN = 0;
    for (const fp of listFiles(DIST)) {
      if (!/\.html$/.test(fp)) continue;
      const raw = readFileSync(fp, 'utf8');
      const crumbDiv = (raw.match(/<nav class="crumb r17"[\s\S]*?<\/nav>/) || [''])[0];
      if (/href="(\/lettering-styles\/|\/writing-systems\/)"/.test(crumbDiv)) crumbs++;
      const bcs = [...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map(b => { try { return JSON.parse(b[1]); } catch { return null; } })
        .filter(s => s && s['@type'] === 'BreadcrumbList');
      for (const s of bcs) {
        const items = s.itemListElement || [];
        const mid = items.find((it, i) => i === 1 && /\/(lettering-styles|writing-systems)\/$/.test(it.item || ''));
        // aggregate pages' own breadcrumb ends AT the aggregate URL (it is the current
        // page, not a middle layer) — only count it when a deeper item follows
        if (mid && items.length > 2) jsonN++;
      }
    }
    ok(crumbs === 22, `R16.2+R23a+R25c+R27c: HTML crumb middle-layer links = 22 pages (13 + 5 new + 2 meanings + 2 R27c, got ${crumbs})`);
    ok(jsonN === 22, `R16.2+R23a+R25c+R27c: JSON-LD breadcrumb middle layer = 22 pages (got ${jsonN})`);
    ok(crumbs + jsonN === 44, `R16.2+R23a+R25c+R27c: total retargeted middle-layer points = 44 (got ${crumbs + jsonN})`);
  }
  // c) 11 new pages: H1 unique in source, canonical self, FAQ schema ↔ visible identical
  const R162P = [
    ['tattoo-size-chart/index.html', 'Tattoo Size Chart', 5],
    ['tattoo-size-chart/wrist/index.html', 'Wrist Tattoo Size Chart', 4],
    ['tattoo-size-chart/arm/index.html', 'Arm Tattoo Size Chart', 4],
    ['tattoo-size-chart/chest/index.html', 'Chest Tattoo Size Chart', 4],
    ['tattoo-size-chart/neck/index.html', 'Neck Tattoo Size Chart', 4],
    ['tattoo-size-chart/back/index.html', 'Back Tattoo Size Chart', 4],
    ['tattoo-size-chart/leg/index.html', 'Leg Tattoo Size Chart', 4],
    ['tattoo-size-chart/hand/index.html', 'Hand &amp; Finger Tattoo Size Chart', 4],
    ['tattoo-size-chart/ankle/index.html', 'Ankle Tattoo Size Chart', 4],
    ['lettering-styles/index.html', 'Tattoo Lettering Styles', 5],
    ['writing-systems/index.html', 'Tattoo Writing Systems &amp; Ambigrams', 5],
  ];
  for (const [p, h1, nFaq] of R162P) {
    const html = readFileSync(join(DIST, p), 'utf8');
    ok((html.match(/<h1>/g) || []).length === 1 && html.includes('<h1>' + h1 + '</h1>'), `R16.2: single H1: ${p}`);
    const canon = html.match(/rel="canonical" href="([^"]+)"/)[1];
    const want = p.replace(/index\.html$/, '');
    ok(canon === SITE.baseUrl + '/' + want, `R16.2: canonical self: ${p}`);
    ok((html.match(/<details>/g) || []).length === nFaq, `R16.2: FAQ ${nFaq} items: ${p}`);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const schemas = blocks.map(b => JSON.parse(b[1]));
    const types = schemas.map(s => s['@type']).sort().join('+');
    const wantTypes = p.startsWith('tattoo-size-chart/') && p !== 'tattoo-size-chart/index.html'
      ? 'Article+BreadcrumbList+FAQPage' : 'BreadcrumbList+CollectionPage+FAQPage';
    ok(types === wantTypes, `R16.2: schema ${wantTypes}: ${p} (got ${types})`);
    // FAQPage text ↔ visible answer text (strip tags/entities both sides)
    const faqSch = schemas.find(s => s['@type'] === 'FAQPage');
    const stripT = s => s.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '\u2019').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const schA = faqSch.mainEntity.map(q => stripT(q.acceptedAnswer.text));
    const visA = [...html.matchAll(/<summary><span class="q">Q\d<\/span>[^<]*<\/summary>[\s\S]*?<div class="a">([\s\S]*?)<\/div>/g)].map(m => stripT(m[1]));
    ok(visA.length === nFaq, `R16.2: visible FAQ count: ${p} (got ${visA.length})`);
    ok(JSON.stringify(schA) === JSON.stringify(visA), `R16.2: FAQ schema ↔ visible identical: ${p}`);
    // content pages: no WebApplication schema (moyin §1 诚实定位)
    ok(!schemas.some(s => s['@type'] === 'WebApplication'), `R16.2: no WebApplication schema: ${p}`);
  }
  // d) hub ↔ subpage link contract: hub lists all 8, each subpage links hub + 2 siblings
  {
    const hub = readFileSync(join(DIST, 'tattoo-size-chart/index.html'), 'utf8');
    for (const s of ['wrist', 'arm', 'chest', 'neck', 'back', 'leg', 'hand', 'ankle']) {
      ok(hub.includes(`href="/tattoo-size-chart/${s}/"`), `R16.2: hub links subpage /${s}/`);
    }
    const stylesHub = readFileSync(join(DIST, 'lettering-styles/index.html'), 'utf8');
    const systemsHub = readFileSync(join(DIST, 'writing-systems/index.html'), 'utf8');
    for (const [n, h] of [['Cursive', '/cursive-tattoo-lettering/'], ['Calligraphy', '/calligraphy-tattoo-lettering/'], ['Old English', '/old-english-tattoo-lettering/'], ['Fine Line', '/fine-line-tattoo-lettering/'], ['Chicano', '/chicano-tattoo-lettering/'], ['Celtic', '/celtic-tattoo-lettering/'], ['Numbers', '/numbers-tattoo-lettering/'], ['Tribal', '/tribal-tattoo-lettering/']]) {
      ok(stylesHub.includes(`href="${h}"`), `R16.2: styles hub links ${n}`);
    }
    for (const h of ['/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/korean-tattoo-generator/', '/greek-tattoo-generator/', '/arabic-tattoo-generator/', '/viking-tattoo-generator/', '/ambigram-tattoo-generator/']) {
      ok(systemsHub.includes(`href="${h}"`), `R16.2/R27c: systems hub links ${h}`);
    }
    ok(systemsHub.includes('href="/lettering-styles/"') && systemsHub.includes('tattoo lettering styles'), 'R16.2: systems → styles 互见 link');
    ok(systemsHub.includes('Not a writing system'), 'R16.2: ambigram "not a writing system" red line');
    ok(systemsHub.includes('we don&rsquo;t translate it') || systemsHub.includes('we don\u2019t translate it'), 'R16.2: systems safety headline');
    const wr = readFileSync(join(DIST, 'tattoo-size-chart/wrist/index.html'), 'utf8');
    ok(wr.includes('href="/tattoo-size-chart/ankle/"') && wr.includes('href="/tattoo-size-chart/hand/"') && wr.includes('href="/tattoo-size-chart/"'), 'R16.2: wrist links hub + 2 related');
  }
  // e) home: 2 new viewall entries + anchors untouched
  {
    const home = readFileSync(join(DIST, 'index.html'), 'utf8');
    ok(home.includes('href="/lettering-styles/">All lettering styles →'), 'R16.2: home "All lettering styles →" entry');
    ok(home.includes('href="/writing-systems/">All writing systems →'), 'R16.2: home "All writing systems →" entry');
    ok((home.match(/id="lettering-styles"/g) || []).length === 1 && (home.match(/id="writing-systems"/g) || []).length === 1, 'R16.2: home chips anchors intact');
    // footer: 3 decision-layer links on every page
    for (const p of PAGES) {
      const html = readFileSync(join(DIST, p), 'utf8');
      ok(html.includes('href="/tattoo-size-chart/">Tattoo Size Chart') && html.includes('href="/lettering-styles/">Lettering Styles') && html.includes('href="/writing-systems/">Writing Systems'), `R16.2: footer guides column: ${p}`);
    }
  }
  // f) neck thin-sourcing + honest-source lines
  {
    const neck = readFileSync(join(DIST, 'tattoo-size-chart/neck/index.html'), 'utf8');
    ok(neck.includes('treat as guidance') || neck.includes('treat these ranges as guidance'), 'R16.2: neck thin-sourcing caveat inline');
    const hub2 = readFileSync(join(DIST, 'tattoo-size-chart/index.html'), 'utf8');
    ok(/Ranges compiled 2026-10 from five\s+public guides/.test(hub2), 'R16.2: hub ladder sources line');
    ok(hub2.includes('href="/tattoo-price-calculator/"'), 'R16.2: hub keeps approved price-calculator bridge link');
  }
}

// 30. R20.1 (t_8eaa43ff) — /random-tattoo-placement-generator/: SEO verbatim,
// D4 no-URL-state, schema 4 types, inlinks ×2, sitemap, crypto RNG in shipped JS.
{
  const html = readFileSync(join(DIST, 'random-tattoo-placement-generator/index.html'), 'utf8');
  // a) Title / H1 / Meta verbatim (moyin §2)
  ok(html.includes('<title>Random Tattoo Placement Generator – Spin &amp; Decide</title>'), 'R20.1: Title verbatim (§2)');
  ok(html.includes('<h1>Random Tattoo Placement Generator</h1>') && (html.match(/<h1>/g) || []).length === 1, 'R20.1: single H1 verbatim (§2)');
  const meta = (html.match(/<meta name="description" content="([^"]*)"/) || [,''])[1];
  ok(meta === `Can't decide where your next tattoo should go? Spin for a random placement plus a lettering style suggestion, then preview your text free — no sign-up.`, 'R20.1: Meta verbatim (§2)');
  // b) D4 no-parameter-page: canonical clean, zero ?-URLs in page, no URL state in JS
  const canon = html.match(/rel="canonical" href="([^"]+)"/)[1];
  ok(canon === SITE.baseUrl + '/random-tattoo-placement-generator/', 'R20.1: canonical = clean self URL (D4)');
  ok(!/[?"']\?/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'R20.1: no ?query anywhere in page markup (D4)');
  const rjs = readFileSync(join(DIST, 'r201.js'), 'utf8');
  ok(rjs.includes('crypto.getRandomValues'), 'R20.1: crypto RNG in shipped r201.js');
  const rjsCode = rjs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
  ok(!/pushState|replaceState|location\.search|location\.hash\s*=/.test(rjsCode), 'R20.1: r201.js never writes URL state (D4)');
  ok(!/localStorage|sessionStorage/.test(rjsCode), 'R20.1: nothing stored (no localStorage/sessionStorage)');
  ok(rjs.includes('placement_spin'), 'R20.1: GA4 placement_spin event coded');
  // c) schema = exactly WebApplication + FAQPage + BreadcrumbList + HowTo (§7)
  {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const schemas = blocks.map(b => JSON.parse(b[1]));
    const types = schemas.map(s => s['@type']).sort().join('+');
    ok(types === 'BreadcrumbList+FAQPage+HowTo+WebApplication', `R20.1: schema 4 types (got ${types})`);
    // FAQPage ↔ visible text verbatim (§5 hard rule)
    const faqSch = schemas.find(s => s['@type'] === 'FAQPage');
    ok(faqSch.mainEntity.length === 6, `R20.1: FAQPage 6 questions (got ${faqSch.mainEntity.length})`);
    const stripT = s => s.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '\u2019').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const schQ = faqSch.mainEntity.map(q => stripT(q.name));
    const schA = faqSch.mainEntity.map(q => stripT(q.acceptedAnswer.text));
    const visQ = [...html.matchAll(/<summary><span class="q">Q\d<\/span>([^<]*)<\/summary>/g)].map(m => stripT(m[1]));
    const visA = [...html.matchAll(/<div class="a">([\s\S]*?)<\/div>/g)].map(m => stripT(m[1]));
    ok(JSON.stringify(schQ) === JSON.stringify(visQ) && visQ.length === 6, 'R20.1: FAQ schema questions ↔ visible identical (§5)');
    ok(JSON.stringify(schA) === JSON.stringify(visA), 'R20.1: FAQ schema answers ↔ visible identical (§5)');
    // HowTo 3 steps, names in order
    const how = schemas.find(s => s['@type'] === 'HowTo');
    ok(how.step.length === 3 && how.step[0].name === 'Spin', 'R20.1: HowTo 3 steps (§4.3/§7)');
    // WebApplication: name = H1, free offer
    const wa = schemas.find(s => s['@type'] === 'WebApplication');
    ok(wa.name === 'Random Tattoo Placement Generator' && wa.offers.price === 0, 'R20.1: WebApplication name=H1 free (§7)');
    // BreadcrumbList = Home > page (§6)
    const bc = schemas.find(s => s['@type'] === 'BreadcrumbList');
    ok(bc.itemListElement.length === 2 && bc.itemListElement[1].item === SITE.baseUrl + '/random-tattoo-placement-generator/', 'R20.1: BreadcrumbList Home > page (§6)');
    // D8 honesty: no aggregateRating/review anywhere
    ok(!html.includes('aggregateRating') && !html.includes('"review"'), 'R20.1: no aggregateRating/review (D8)');
  }
  // d) 7 content sections present in SSR source (§4)
  for (const frag of [
    'picks a tattoo spot for you at random',                    // 1 GEO answer
    'id="plSpin"',                                               // 2 tool
    'How to use a random placement generator',                   // 3 HowTo
    'Placement × lettering style decision table',                // 4 table
    'What to weigh before locking a placement',                  // 5 factors
    'Lettering first or placement first?',                       // 6 divert
    'Frequently asked questions',                                // 7 FAQ
  ]) ok(html.includes(frag), `R20.1: SSR section content: ${frag.slice(0, 40)}`);
  // decision table: 8 rows, every row links its size-chart page (内链闭环主载体)
  const rows = [...html.matchAll(/<tr><td data-label="Placement">([\s\S]*?)<\/tr>/g)];
  ok(rows.length === 8, `R20.1: decision table 8 rows (got ${rows.length})`);
  ok((html.match(/href="\/tattoo-size-chart\/(wrist|arm|chest|neck|back|leg|hand|ankle)\/"/g) || []).length >= 8, 'R20.1: table Chart column links 8 placement pages');
  // exclude chips ×3 + text-tattoo toggle + RNG trust line (§3 + §8 P1)
  const chips = [...html.matchAll(/class="chip"[^>]*>([^<]+)<\/button>/g)].map(m => m[1]);
  ok(JSON.stringify(chips) === JSON.stringify(['Already tattooed', 'Never (visible at work)', 'No go']), 'R20.1: 3 exclude chips verbatim (§3)');
  ok(html.includes('id="plText"') && html.includes('Text tattoo?'), 'R20.1: text-tattoo toggle (§3)');
  ok(html.includes("Powered by your browser's random generator — nothing is stored."), 'R20.1: RNG trust line (§8 P1)');
  // FAQ count guard (6 details — page-level FAQ only)
  ok((html.match(/<details>/g) || []).length === 6, `R20.1: exactly 6 FAQ details (got ${(html.match(/<details>/g) || []).length})`);
  // e) r201.js emitted + loaded
  ok(html.includes('<script src="/r201.js" defer>'), 'R20.1: r201.js loaded by the page');
  ok(existsSync(join(DIST, 'r201.js')), 'R20.1: r201.js emitted to dist');
  // f) 入链 2 处 (§6)
  const hub = readFileSync(join(DIST, 'tattoo-size-chart/index.html'), 'utf8');
  ok(hub.includes('href="/random-tattoo-placement-generator/"') && hub.includes('random tattoo placement generator'), 'R20.1: inlink 1 — size-chart hub card-block tail (§6)');
  const lsHub = readFileSync(join(DIST, 'lettering-styles/index.html'), 'utf8');
  ok(lsHub.includes('href="/random-tattoo-placement-generator/"') && lsHub.includes('random tattoo placement generator'), 'R20.1: inlink 2 — lettering-styles how-to-choose tail (§6)');
  // g) 不进导航/footer（§6 规则: 防膨胀）
  ok(!/<nav class="main"[\s\S]*?random-tattoo-placement-generator/.test(html), 'R20.1: not in global nav (§6)');
  ok(!/<footer class="site">[\s\S]*?random-tattoo-placement-generator/.test(html), 'R20.1: not in footer (§6)');
}

// ===== R23a (t_2ac9f100) — 3 style pages + A–Z aggregate + morse generator =====
{
  // a) Title/H1/Meta verbatim (mobi-r23-batch-copy §1/§2/§3/§6 + outline tables)
  const R23A = [
    ['typewriter-tattoo-lettering', 'Typewriter Tattoo Lettering Generator – Free Preview', 'Typewriter Tattoo Lettering Generator',
      'Preview your name, dates and quotes in typewriter tattoo lettering — monospaced, Courier-style fonts with a vintage literary look. Free to copy and download.'],
    ['graffiti-tattoo-lettering', 'Graffiti Tattoo Lettering Generator – Free Preview', 'Graffiti Tattoo Lettering Generator',
      'Preview your name and words in graffiti tattoo lettering — tag, bubble and wildstyle-inspired fonts with street energy. Free to copy and download.'],
    ['handwriting-tattoo-lettering', 'Handwriting Tattoo Lettering Generator + Real Script Guide', 'Handwriting Tattoo Lettering Generator',
      'Preview your name in handwriting tattoo fonts, or learn how to turn a loved one\u0027s real handwriting into a tattoo — photo tips, sizing and artist prep.'],
    ['tattoo-lettering-alphabet', 'Tattoo Lettering Alphabet – A to Z in 20+ Free Styles', 'Tattoo Lettering Alphabet',
      'See every letter from A to Z in 20+ tattoo lettering styles — cursive, Old English, Chicano and more. Compare glyphs side by side, then preview your own text free.'],
    ['morse-code-tattoo-generator', 'Morse Code Tattoo Generator – Names &amp; Dates in Dots and Dashes', 'Morse Code Tattoo Generator',
      'Turn a name, date or word into Morse code dots and dashes and preview it as a tattoo — layouts sized for wrist, spine and collarbone. Free, no sign-up.'],
  ];
  for (const [slug, title, h1, meta] of R23A) {
    const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
    ok(html.includes(`<title>${title}</title>`), `${slug}: Title verbatim`);
    ok(html.includes(`<h1>${h1}</h1>`), `${slug}: H1 verbatim`);
    ok(html.includes(`content="${meta}"`), `${slug}: Meta verbatim`);
    // FAQ schema ↔ visible identical (same contract as the original style pages)
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const faqN = (html.match(/<details>/g) || []).length;
    ok(faqN === 5, `${slug}: FAQ 5 items (got ${faqN})`);
    const faqSchema = blocks.map(b => b[1]).find(t => t.includes('FAQPage'));
    const schemaQs = [...faqSchema.matchAll(/"name":"((?:[^"\\]|\\.)*)"/g)].map(m => m[1]);
    const visibleQs = [...html.matchAll(/<summary><span class="q">Q\d<\/span>([^<]*)<\/summary>/g)].map(m => m[1]);
    ok(schemaQs.length === faqN && visibleQs.length === faqN, `${slug}: schema & visible FAQ both ${faqN} questions`);
    ok(JSON.stringify(schemaQs) === JSON.stringify(visibleQs), `${slug}: FAQ schema ↔ visible identical`);
    ok(html.includes('/r23.js" defer'), `${slug}: r23.js loaded`);
  }

  // b) license red line: Special Elite = Apache-2.0, never labeled OFL (outline §7)
  {
    const tw = readFileSync(join(DIST, 'typewriter-tattoo-lettering/index.html'), 'utf8');
    ok(tw.includes('data-license="Apache-2.0"'), 'typewriter: Special Elite card carries data-license="Apache-2.0"');
    ok(!/data-license="OFL/.test(tw), 'typewriter: no OFL data-license on Apache cards');
    const tool = readFileSync(join(DIST, 'tool.js'), 'utf8');
    ok(tool.includes("=== 'Apache-2.0'") && tool.includes('Apache License 2.0'), 'tool.js: modal license line branches on data-license (Apache-2.0)');
    const manifest = readFileSync(join(DIST, 'fonts', 'license-manifest.md'), 'utf8');
    ok(/Special Elite[^|]*Apache-2\.1?0?/.test(manifest) || manifest.includes('Special Elite') && manifest.includes('Apache'), 'manifest: Special Elite listed under Apache');
  }

  // c) typewriter/graffiti/handwriting: preset chips + no az link on new pages
  for (const slug of ['typewriter-tattoo-lettering', 'graffiti-tattoo-lettering', 'handwriting-tattoo-lettering']) {
    const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
    ok((html.match(/class="chip preset-chip"/g) || []).length === 3, `${slug}: 3 preset chips`);
    ok(!html.includes('View the full A–Z alphabet'), `${slug}: no az link (new cluster pages)`);
  }
  // the 7 original style pages get the az escape link (outline §3 入链清单)
  for (const slug of ['cursive-tattoo-lettering', 'calligraphy-tattoo-lettering', 'old-english-tattoo-lettering', 'fine-line-tattoo-lettering', 'chicano-tattoo-lettering', 'celtic-tattoo-lettering', 'numbers-tattoo-lettering']) {
    const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
    ok(html.includes('href="/tattoo-lettering-alphabet/">View the full A–Z alphabet</a>'), `${slug}: az escape link present`);
  }

  // d) handwriting hybrid: visible HowTo steps + HowTo schema in lockstep
  {
    const html = readFileSync(join(DIST, 'handwriting-tattoo-lettering/index.html'), 'utf8');
    ok(html.includes('id="turn-handwriting-into-tattoo"'), 'handwriting: HowTo anchor present');
    const lis = [...html.matchAll(/<ol class="steps">([\s\S]*?)<\/ol>/g)].map(m => (m[1].match(/<li>/g) || []).length);
    ok(lis.reduce((a, b) => a + b, 0) === 4, `handwriting: 4 visible HowTo steps (got ${lis.join(',')})`);
    ok(/"@type":"HowTo"/.test(html), 'handwriting: HowTo schema present');
    const schemaSteps = (html.match(/"@type":"HowToStep"/g) || []).length;
    ok(schemaSteps === 4, `handwriting: HowTo schema 4 steps (got ${schemaSteps})`);
  }

  // e) alphabet: 10 specimen groups × 2 engines, chips, pairs grid, ItemList schema
  {
    const html = readFileSync(join(DIST, 'tattoo-lettering-alphabet/index.html'), 'utf8');
    ok((html.match(/class="az-group"/g) || []).length === 10, 'alphabet: 10 specimen groups');
    ok((html.match(/class="spec"/g) || []).length === 20, 'alphabet: 20 font specimens');
    ok((html.match(/class="spec-row[ "]/g) || []).length === 80, 'alphabet: 80 spec rows (10×2×4)');
    ok((html.match(/class="chip"/g) || []).length === 11, 'alphabet: 11 filter chips (All + 10 styles)');
    ok((html.match(/class="az-pairrow[^"]*"/g) || []).length === 4, 'alphabet: pairs grid = head + 3 rows');
    ok(/"@type":"ItemList"/.test(html), 'alphabet: ItemList schema present');
    const ilBlock = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(b => b[1]).find(t => t.includes('"@type":"ItemList"'));
    const ilItems = (ilBlock.match(/"@type":"ListItem"/g) || []).length;
    ok(ilItems === 10, `alphabet: ItemList 10 items (got ${ilItems})`);
    ok(html.includes('id="azText"'), 'alphabet: live preview input present');
  }

  // f) morse: 3 layouts + 36-cell mapping table + count line + GEO copy
  {
    const html = readFileSync(join(DIST, 'morse-code-tattoo-generator/index.html'), 'utf8');
    ok((html.match(/class="morse-lay"/g) || []).length === 3, 'morse: 3 placement layouts');
    ok(html.includes('Wrist row') && html.includes('Spine column') && html.includes('Collarbone split'), 'morse: layout labels verbatim');
    ok((html.match(/class="morsecell"/g) || []).length === 36, 'morse: mapping table 36 cells (A–Z + 0–9)');
    ok(/This text is \d+ dots and dashes/.test(html), 'morse: dot-dash count line present');
    ok(html.includes('id="morseText"'), 'morse: live encode input present');
    ok(html.includes('href="/viking-tattoo-generator/"') && html.includes('href="/writing-systems/"'), 'morse: viking bridge + writing-systems outlinks');
  }

  // g) hubs: lettering-styles 11 rows + See A–Z glyphs link; writing-systems 6 cards incl. morse
  {
    const ls = readFileSync(join(DIST, 'lettering-styles/index.html'), 'utf8');
    ok((ls.match(/class="hubcard"/g) || []).length === 11, `lettering-styles: 11 cards (got ${(ls.match(/class="hubcard"/g) || []).length})`);
    ok((ls.match(/<tr>/g) || []).length === 12, 'lettering-styles: 12 table rows (thead + 11)');
    ok(ls.includes('The 11 lettering styles, compared'), 'lettering-styles: h2 count updated 8→11');
    ok(ls.includes('See A–Z glyphs'), 'lettering-styles: See A–Z glyphs link (outline §3 入链)');
    const ws = readFileSync(join(DIST, 'writing-systems/index.html'), 'utf8');
    ok((ws.match(/class="hubcard"/g) || []).length === 8, `r27 W1: writing-systems 8 cards = 6 + korean + greek (got ${(ws.match(/class="hubcard"/g) || []).length})`);
    ok(ws.includes('Eight systems, eight different contracts'), 'r27 W1: writing-systems h2 count updated 6→8');
    ok(ws.includes('href="/morse-code-tattoo-generator/"'), 'writing-systems: morse card links out');
  }

  // h) r23.js emitted to dist + SSR/live conversion truth parity (toRoman spot check)
  {
    ok(existsSync(join(DIST, 'r23.js')), 'r23.js emitted to dist');
    const r23 = readFileSync(join(DIST, 'r23.js'), 'utf8');
    ok(r23.includes('MCMXCVIII') === false && r23.includes('[1000, \'M\'], [900, \'CM\']'), 'r23.js: roman table mirrors build.mjs');
    const numbers = readFileSync(join(DIST, 'numbers-tattoo-lettering/index.html'), 'utf8');
    ok(numbers.includes('MCMXCVIII'), 'numbers: SSR default year renders (1998 → MCMXCVIII)');
  }
}

// ===== R25c (t_933178ec): meaning-cluster content pages =====
{
  // a) /rune-tattoo-meanings/ — verbatim SEO fields, 24 rune entries w/ anchors,
  //    safety section is TEXT-ONLY (no runic glyphs U+16A0–16FF inside #rune-context)
  const rune = readFileSync(join(DIST, 'rune-tattoo-meanings/index.html'), 'utf8');
  ok(rune.includes('<title>Rune Tattoo Meanings – All 24 Elder Futhark Runes Explained</title>'), 'r25 rune: Title verbatim');
  ok(rune.includes('<h1>Rune Tattoo Meanings</h1>'), 'r25 rune: H1 verbatim');
  ok((rune.match(/class="r25-entry"/g) || []).length === 24, 'r25 rune: 24 rune entries');
  for (const a of ['fehu', 'uruz', 'thurisaz', 'ansuz', 'raidho', 'kaunan', 'gebo', 'wunjo', 'hagalaz', 'naudhiz', 'isa', 'jera', 'eihwaz', 'perthro', 'algiz', 'sowilo', 'tiwaz', 'berkanan', 'ehwaz', 'mannaz', 'laguz', 'ingwaz', 'othala', 'dagaz']) {
    if (!rune.includes(`id="${a}"`)) { ok(false, `r25 rune: anchor #${a} present`); break; }
  }
  ok(['fehu','othala','dagaz'].every(a => rune.includes(`id="${a}"`)), 'r25 rune: spot anchors present');
  const ctxSection = rune.slice(rune.indexOf('id="rune-context"'), rune.indexOf('Frequently asked'));
  ok(!/[\u16A0-\u16FF]/.test(ctxSection), 'r25 rune: safety section TEXT-ONLY (no runic glyphs)');
  ok(ctxSection.includes('https://www.adl.org/'), 'r25 rune: ADL database link present');
  ok((rune.match(/rel="noopener"/g) || []).length >= 1, 'r25 rune: external links carry rel=noopener');
  ok((rune.match(/<details>/g) || []).length === 7, 'r25 rune: FAQ 7 items');
  ok(rune.includes('id="futhark-meanings"'), 'r25 rune: #futhark-meanings section id');
  // b) /celtic-tattoo-meanings/ — verbatim SEO fields, 5 main + 3 secondary symbols
  const celtic = readFileSync(join(DIST, 'celtic-tattoo-meanings/index.html'), 'utf8');
  ok(celtic.includes('<title>Celtic Tattoo Meanings: Knots, Trinity, Tree of Life &amp; More</title>'), 'r25 celtic: Title verbatim');
  ok(celtic.includes('<h1>Celtic Tattoo Meanings</h1>'), 'r25 celtic: H1 verbatim');
  ok((celtic.match(/class="r25-entry"/g) || []).length === 8, 'r25 celtic: 8 symbol entries (5 main + 3 secondary)');
  for (const a of ['celtic-knot', 'trinity-knot', 'tree-of-life', 'claddagh', 'dara-knot']) {
    if (!celtic.includes(`id="${a}"`)) { ok(false, `r25 celtic: anchor #${a} present`); break; }
  }
  ok(['celtic-knot','claddagh'].every(a => celtic.includes(`id="${a}"`)), 'r25 celtic: spot anchors present');
  ok((celtic.match(/<details>/g) || []).length === 7, 'r25 celtic: FAQ 7 items');
  // c) internal-link contract (大纲 §5): anchors exist on their target pages
  const viking = readFileSync(join(DIST, 'viking-tattoo-generator/index.html'), 'utf8');
  const chinese = readFileSync(join(DIST, 'chinese-tattoo-generator/index.html'), 'utf8');
  const kanji = readFileSync(join(DIST, 'kanji-tattoo-generator/index.html'), 'utf8');
  ok(viking.includes('id="futhark-table"'), 'r25 contract R1: viking #futhark-table exists');
  ok(viking.includes('id="bind-runes"'), 'r25 contract R2: viking #bind-runes exists');
  ok((viking.match(/href="\/rune-tattoo-meanings\/#futhark-meanings"/g) || []).length >= 2, 'r25 contract R5/R6: viking → meanings links ≥2');
  ok((viking.match(/meaning →/g) || []).length === 24, 'r25 contract R4: viking mapping table 24 Meaning links');
  // R25g (t_3b0a2d6b): R3 was in the §5 contract but never asserted (R25e item 10
  // FAIL — "R1–R6 逐条" claim was not true). Assert both directions of the respect
  // cluster now, plus the frozen sentence itself (mobi-r25f-interlink-sentence-v1 §1).
  ok((rune.match(/href="\/celtic-tattoo-meanings\/"/g) || []).length >= 1, 'r25 contract R3: rune → celtic meanings respect-cluster link present');
  ok(celtic.includes('href="/rune-tattoo-meanings/"'), 'r25 contract C2: celtic → rune meanings link present (reverse direction)');
  ok(rune.includes('The same question travels across traditions: see our <a href="/celtic-tattoo-meanings/">Celtic tattoo meanings</a> page for its side of the respect question.'), 'r25 contract R3: interlink sentence verbatim (mobi-r25f v1, FAQ⑤ answer tail)');
  ok(rune.includes('Celtic tattoo meanings page (/celtic-tattoo-meanings/)'), 'r25 contract R3: FAQPage schema keeps plain-text URL form (mobi-r25f §5)');
  ok(kanji.includes('id="kanji-mistakes-checklist"'), 'r25 contract X1: kanji #kanji-mistakes-checklist exists');
  ok(chinese.includes('id="chinese-mistakes-checklist"'), 'r25 contract X1: chinese #chinese-mistakes-checklist exists');
  ok(kanji.includes('href="/chinese-tattoo-generator/#chinese-mistakes-checklist"') && chinese.includes('href="/kanji-tattoo-generator/#kanji-mistakes-checklist"'), 'r25 contract X1: checklist cross-links both ways');
  const celticLet = readFileSync(join(DIST, 'celtic-tattoo-lettering/index.html'), 'utf8');
  ok((celticLet.match(/href="\/celtic-tattoo-meanings\/"/g) || []).length >= 2, 'r25 contract C3/C4: celtic lettering → meanings links ≥2');
  const ws = readFileSync(join(DIST, 'writing-systems/index.html'), 'utf8');
  ok(ws.includes('href="/rune-tattoo-meanings/"') && ws.includes('href="/celtic-tattoo-meanings/"'), 'r25 contract W1: writing-systems symbol-guides line');
  // d) schema present on both new pages
  for (const [slug, html] of [['rune-tattoo-meanings', rune], ['celtic-tattoo-meanings', celtic]]) {
    ok(html.includes('"@type":"Article"') && html.includes('"@type":"FAQPage"') && html.includes('"@type":"BreadcrumbList"'), `r25 ${slug}: Article+FAQPage+BreadcrumbList schemas`);
    ok(html.includes(`rel="canonical" href="https://tattooletter.site/${slug}/"`), `r25 ${slug}: canonical self`);
  }
}

// ===== R25g (t_3b0a2d6b): runtime viewport assertions — R25e rework suggestion #3 =====
// verify.mjs previously had NO viewport coverage, so the rune-page mobile overflow
// (24 .rune-mean tables at forced 640px) passed self-check. Spawn the CDP viewport
// script (7 R25 pages × 320/390/1280, scrollWidth−clientWidth=0) and fail verify
// outright if any check or the chrome binary is missing.
{
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'r25-verify-viewport.mjs')], { stdio: 'inherit' });
  if (r.status !== 0) ok(false, 'r25g: CDP viewport block exited non-zero (see FAIL lines above)');
  else ok(true, 'r25g: CDP viewport block all green (7 pages × 3 viewports)');
}

// 34. R27c batch-1 (t_74caf335) — korean + greek tool pages: SEO verbatim, tool
// wiring (presets / romanization host / letter panel), fonts subsets, interlink
// contract K1-K3/G2/G2R/G3/S1, hub W1/W2/W3, FAQ baseline + shared question.
{
  const kr = readFileSync(join(DIST, 'korean-tattoo-generator/index.html'), 'utf8');
  const gr = readFileSync(join(DIST, 'greek-tattoo-generator/index.html'), 'utf8');

  // a) Title/H1/Meta verbatim (moyin-r27 §1/§2 定稿表)
  ok(kr.includes('<title>Korean Tattoo Generator – Hangul Lettering &amp; Tattoo Fonts</title>'), 'r27: korean Title verbatim');
  ok(gr.includes('<title>Greek Tattoo Generator – Greek Letters &amp; Fraternity Fonts</title>'), 'r27: greek Title verbatim');
  ok((kr.match(/<h1>/g) || []).length === 1 && kr.includes('<h1>Korean Tattoo Generator</h1>'), 'r27: korean single H1 verbatim');
  ok((gr.match(/<h1>/g) || []).length === 1 && gr.includes('<h1>Greek Tattoo Generator</h1>'), 'r27: greek single H1 verbatim');
  const krMeta = (kr.match(/<meta name="description" content="([^"]*)"/) || [,''])[1];
  const grMeta = (gr.match(/<meta name="description" content="([^"]*)"/) || [,''])[1];
  ok(krMeta === 'Type Hangul, preview it in Korean tattoo fonts — brush, display and handwriting presets, with romanization help. Bring verified text; we render, we don\'t translate.', 'r27: korean Meta verbatim');
  ok(grMeta === 'Preview Greek letters in tattoo fonts — fraternity combinations, Alpha–Omega and single letters, on a 24-letter panel. Bring verified text; we render, we don\'t translate.', 'r27: greek Meta verbatim');

  // b) canonical self + section anchors (outline §1/§2 节锚)
  for (const [h, slug] of [[kr, 'korean-tattoo-generator'], [gr, 'greek-tattoo-generator']]) {
    ok((h.match(/rel="canonical" href="([^"]+)"/) || [])[1] === SITE.baseUrl + '/' + slug + '/', `r27: ${slug} canonical self`);
  }
  for (const a of ['hangul-lettering', 'korean-fonts', 'korean-names', 'typing-hangul']) ok(kr.includes(`id="${a}"`), `r27: korean anchor #${a}`);
  for (const a of ['greek-lettering', 'greek-fonts', 'letters-vs-words', 'fraternity-letters']) ok(gr.includes(`id="${a}"`), `r27: greek anchor #${a}`);

  // b1) R27c frozen copy (mobi-r27-batch1-copy-v1, 墨帅核验) — GEO answer verbatim +
  // 40–60-word budget, tool-area sub/helper/placeholder, romanization block, preset
  // note, CTA divert, section shape. Copy is frozen; these lock it into the build.
  {
    const GEO_KR = 'What is a Korean tattoo generator? It renders Korean text you already have — Hangul, the alphabet created in 1443 under Sejong — in tattoo fonts. Type or paste Hangul, preview brush, display and handwriting styles, and download the files. It renders text; it does not translate English into Korean.';
    const GEO_GR = 'What is a Greek tattoo generator? Greek tattoos are usually letters — initials, Alpha–Omega, fraternity and sorority combinations — not Greek sentences. This generator renders your Greek letters in tattoo fonts from a 24-letter input panel. For a Greek phrase, bring text verified against a reliable source.';
    for (const [h, geo, slug, sec] of [[kr, GEO_KR, 'korean', '1.1'], [gr, GEO_GR, 'greek', '2.1']]) {
      ok(h.includes(geo), `r27: ${slug} GEO answer verbatim (mobi §${sec})`);
      const words = geo.split(/\s+/).length;
      ok(words >= 40 && words <= 60, `r27: ${slug} GEO block 40–60 words (got ${words})`);
    }
    ok(kr.includes('Paste verified Hangul and preview it in Korean tattoo fonts — brush, display and handwriting presets. Free to copy and download.'), 'r27: korean sub frozen (mobi §1.0)');
    ok(kr.includes('Your Hangul text…'), 'r27: korean placeholder frozen');
    ok(kr.includes('Paste the Korean you already verified — this tool renders text, it does not translate.'), 'r27: korean input helper frozen');
    ok(kr.includes('Romanization → Hangul suggestions') && kr.includes('annyeong → 안녕 · sarang → 사랑 · him → 힘') && kr.includes('One-way suggestions, not conversions — verify before inking.'), 'r27: korean romanization block frozen (label + example + one-way note)');
    ok(kr.includes('Meanings shown are literal — confirm the sense with a native speaker before you commit.'), 'r27: korean preset note frozen');
    ok(kr.includes('Rendering other writing systems?') && kr.includes('Chinese Tattoo Generator</a> · <a href="/kanji-tattoo-generator/">Kanji Tattoo Generator</a>'), 'r27: korean CTA divert frozen (K1 other half)');
    ok(gr.includes('Tap Greek letters into the panel and preview them in tattoo fonts — classical serif and modern display presets. Free to copy and download.'), 'r27: greek sub frozen (mobi §2.0)');
    ok(gr.includes('Bring verified text — we render, we don\'t translate.'), 'r27: greek input helper frozen');
    ok(gr.includes('ΑΩ (Alpha–Omega)'), 'r27: greek ΑΩ chip carries its label');
    ok((kr.match(/<h3/g) || []).length === 6 && (gr.match(/<h3/g) || []).length === 6, 'r27: both pages 4 prose H3 + 2 ladder H3 per frozen outline');
  }

  // c) tool wiring — preset word chips, romanization host + r27.js, greek 24-letter panel
  ok((kr.match(/class="chip preset-chip"/g) || []).length === 10, 'r27: korean 10 preset word chips (white list)');
  for (const w of ['사랑', '가족', '힘', '자유', '용기', '꿈', '별', '하나', '순간', '영원']) ok(kr.includes(`data-preset="${w}"`), `r27: korean preset ${w}`);
  ok(kr.includes('id="r27sug"') && kr.includes('<script src="/r27.js" defer>'), 'r27: korean romanization host + r27.js loaded');
  ok(existsSync(join(DIST, 'r27.js')), 'r27: r27.js emitted to dist');
  ok((gr.match(/class="chip gk"/g) || []).length === 56, 'r27: greek panel 56 letter buttons (24 + 25 lower incl ς + 7 tonos)');
  ok(gr.includes('Enter your own organization') && gr.includes('we preset no organization'), 'r27: greek panel note frozen (own combination, no org presets)');
  const grPresets = [...gr.matchAll(/class="chip preset-chip"[^>]*data-preset="([^"]+)"/g)].map(m => m[1]);
  ok(JSON.stringify(grPresets) === JSON.stringify(['ΑΩ', 'Δ', 'Λ', 'Σ', 'Φ', 'Ψ', 'Ω', 'Θ']), 'r27: greek presets = ΑΩ + 7 single letters only (no org combos)');
  ok((gr.match(/<script src="\/r27.js" defer>/g) || []).length === 1, 'r27: greek loads r27.js');
  ok((kr.match(/<script src="\/r23.js" defer>/g) || []).length === 1 && (gr.match(/<script src="\/r23.js" defer>/g) || []).length === 1, 'r27: both pages load r23.js for preset chips');
  ok((kr.match(/data-license="OFL"/g) || []).length === 10, 'r27: korean 10 cards carry data-license=OFL (§5 table)');
  ok((gr.match(/data-license="OFL"/g) || []).length === 8, 'r27: greek 8 cards carry data-license=OFL (§5 table)');

  // d) r27.js romanization engine — the outline's hard 10-case acceptance, run
  // against the shipped dist file (correct form must be among top-3 candidates)
  {
    const src = readFileSync(join(DIST, 'r27.js'), 'utf8');
    const eng = src.match(/\/\/ ---------- romanization[\s\S]*?function romanizeToHangul[\s\S]*?\n  \}/)[0].replace(/var \$.*;/g, '');
    const romanize = new Function(eng + '; return romanizeToHangul;')();
    const T = [['annyeong', '안녕'], ['sarang', '사랑'], ['gajok', '가족'], ['him', '힘'], ['jayu', '자유'], ['yonggi', '용기'], ['kkum', '꿈'], ['byeol', '별'], ['hana', '하나'], ['sungan', '순간'], ['yeongwon', '영원'], ['hanguk', '한국']];
    for (const [lat, hg] of T) {
      const got = romanize(lat, 3);
      ok(got.includes(hg), `r27: romanize ${lat} → ${hg} in candidates (got ${got.join(' | ')})`);
    }
  }

  // e) fonts shipped — korean numbered slices + greek named subsets in fonts.css
  {
    const css = readFileSync(join(DIST, 'fonts', 'fonts.css'), 'utf8');
    ok(/BlackHanSans-400-normal\.\d+\.woff2/.test(css) && /unicode-range/.test(css), 'r27: korean numbered slices with unicode-range in fonts.css');
    ok(css.includes('NotoSerifKR-400-normal.') && css.includes('NanumBrushScript-400-normal.'), 'r27: Noto Serif KR + Nanum Brush slices shipped');
    ok(/GFSDidot-400-normal\.greek\.woff2/.test(css) && /EBGaramond-400-normal\.greek\.woff2/.test(css), 'r27: greek named subsets shipped');
    ok(css.includes("'East Sea Dokdo'") && css.includes("'Do Hyeon'") && css.includes("'Libertinus Serif Display'"), 'r27: all 18 new families in fonts.css');
    const manifest = readFileSync(join(DIST, 'fonts', 'license-manifest.md'), 'utf8');
    for (const f of ['Black Han Sans', 'Noto Serif KR', 'GFS Didot', 'Oi', 'Libertinus Serif Display']) ok(manifest.includes(`| ${f} |`), `r27: license manifest lists ${f}`);
  }

  // f) interlink contract (moyin-r27 §4): K1/K2/K3, G2/G2R/G3, S1, W1/W2/W3
  {
    const chi = readFileSync(join(DIST, 'chinese-tattoo-generator/index.html'), 'utf8');
    const kan = readFileSync(join(DIST, 'kanji-tattoo-generator/index.html'), 'utf8');
    const vik = readFileSync(join(DIST, 'viking-tattoo-generator/index.html'), 'utf8');
    const hub = readFileSync(join(DIST, 'writing-systems/index.html'), 'utf8');
    ok(kr.includes('href="/chinese-tattoo-generator/"') && kr.includes('href="/kanji-tattoo-generator/"'), 'r27 K1: korean routes to chinese + kanji');
    ok(chi.includes('href="/korean-tattoo-generator/"'), 'r27 K2: chinese tail links korean');
    ok(kan.includes('href="/korean-tattoo-generator/"'), 'r27 K3: kanji tail links korean');
    ok(gr.includes('href="/viking-tattoo-generator/"'), 'r27 G2: greek #letters-vs-words links viking');
    ok(vik.includes('href="/greek-tattoo-generator/"'), 'r27 G2R: viking section links greek');
    ok(gr.includes('href="/tattoo-lettering-alphabet/"'), 'r27 G3: greek #fraternity-letters links alphabet page');
    ok(kr.includes('href="/tattoo-size-chart/"') && gr.includes('href="/tattoo-size-chart/"'), 'r27 S1: both new pages link the size chart');
    ok(hub.includes('Korean Hangul') && hub.includes('Greek letters'), 'r27 W1: hub cards korean + greek');
    ok((hub.match(/href="\/korean-tattoo-generator\/"/g) || []).length >= 2 && (hub.match(/href="\/greek-tattoo-generator\/"/g) || []).length >= 2, 'r27 W1: hub card + table rows link both pages');
    ok(hub.includes('Korean Hangul') && hub.includes('Greek letters'), 'r27 W2: hub comparison table carries korean + greek rows');
    const hubMeta = (hub.match(/<meta name="description" content="([^"]*)"/) || [,''])[1];
    ok(hubMeta.includes('Korean Hangul') && hubMeta.includes('Greek letters') && hubMeta.length <= 175, `r27 W3: hub meta lists new systems, ≤175 chars (got ${hubMeta.length})`);
  }

  // g) FAQ: shared question verbatim on both pages + korea-law fact single-sentence scope
  for (const [h, slug] of [[kr, 'korean'], [gr, 'greek']]) {
    ok(h.includes('Is it free?') && h.includes('prepaid credits — one credit per file'), `r27: ${slug} shared 'Is it free?' verbatim`);
  }
  ok(kr.includes('Are tattoos legal in South Korea?') && kr.includes('1992') && kr.includes('medical procedure'), 'r27: korea law FAQ = single fact (medical procedure, per frozen K④), no travel advice');
  ok(!kr.includes('travel'), 'r27: korea law FAQ carries no travel/consumption advice');
  ok(gr.includes('Alpha–Omega (ΑΩ)') && gr.includes('Book of Revelation'), 'r27: greek ΑΩ FAQ provenance line');

  // h) nav N1: Writing Systems order Chinese, Kanji, Korean, Greek, Arabic, Viking, Ambigram
  {
    const nav = (readFileSync(join(DIST, 'index.html'), 'utf8').match(/Writing&nbsp;Systems[\s\S]*?<div class="grpmenu">([\s\S]*?)<\/div>/) || [,''])[1];
    const order = [...nav.matchAll(/href="\/([a-z-]+)\/"/g)].map(m => m[1]);
    ok(JSON.stringify(order) === JSON.stringify(['chinese-tattoo-generator', 'kanji-tattoo-generator', 'korean-tattoo-generator', 'greek-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator']), `r27 N1: nav writing-systems order (got ${order.join(',')})`);
  }

  // i) FAQ site-wide baseline grew 184 → 198 (14 new questions, 2 shared reused verbatim)
  {
    const seen = new Map();
    let total = 0;
    for (const fp of listFiles(DIST)) {
      if (!/\.html$/.test(fp)) continue;
      const raw = readFileSync(fp, 'utf8');
      for (const b of raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        let s; try { s = JSON.parse(b[1]); } catch { continue; }
        if (!s || s['@type'] !== 'FAQPage') continue;
        for (const q of s.mainEntity || []) {
          total++;
          const key = q.name;
          // R27: the zero-duplicate contract covers the 14 NEW questions (moyin §6:
          // baseline 184 already contains 3 known shared questions on older pages —
          // index/copy-paste and size-chart wrist/ankle pairs predate this batch).
          // Flag a duplicate only when one side is a new R27 page.
          const isNewPage = /r27|korean-tattoo-generator|greek-tattoo-generator/.test(fp);
          if (seen.has(key) && key !== 'Is it free?' && (isNewPage || seen.get(key) !== null && /korean-tattoo-generator|greek-tattoo-generator/.test(seen.get(key))))
            ok(false, `r27: new FAQ duplicates across site: ${key} (${seen.get(key)} and ${fp})`);
          if (!seen.has(key)) seen.set(key, fp);
        }
      }
    }
    ok(total === 213, `r27+gothic+ae: site FAQPage total = 184 + 14 + 5 + 10 = 213 (got ${total})`);
  }
}

// ===== 35. 增长·12-31 (chg_7d55da18ec724cafbe53) — aesthetic 工具页必检锚点 =====
// PAGES 清单已覆盖存在性/canonical/robots/JSON-LD/内链/nav/crumb；本块锁定工具
// 行为锚点：SSR 转换产物 ↔ 出厂引擎逐行一致、模板库平台覆盖、符号、预览非空、
// 复制按钮与客户端脚本真实产出（tattoo-text-generator 404 教训：新路由必须在
// dist 里存在且可校验，不能只存在于 app/ 的 Next.js 文件里）。
{
  const afg = readFileSync(join(DIST, 'aesthetic-font-generator/index.html'), 'utf8');
  const abm = readFileSync(join(DIST, 'aesthetic-bio-maker/index.html'), 'utf8');
  // a) font generator — SSR rows are real converted Unicode, never the raw text
  ok(afg.includes('<h1>Aesthetic Font Generator</h1>') && (afg.match(/<h1>/g) || []).length === 1, 'ae: font generator single H1 verbatim');
  ok(afg.includes('id="afgText"'), 'ae: font generator live input present');
  const aeRows = [...afg.matchAll(/<div class="cprow" data-style="([a-z]+)"><span class="lbl">([^<]*)<\/span><span class="txt">([^<]*)<\/span><button class="ae-copy"/g)];
  ok(aeRows.length === 12, `ae: font generator 12 unicode style rows (got ${aeRows.length})`);
  ok(new Set(aeRows.map(r => r[1])).size === 12, 'ae: style rows mutually distinct');
  ok(aeRows.every(r => r[3] !== 'aesthetic'), 'ae: no row renders the raw default text');
  ok(aeRows.some(r => /[\u{1D400}-\u{1D7FF}]/u.test(r[3])), 'ae: astral math-alphabet style present');
  ok(aeRows.some(r => /[\u{FF01}-\u{FF5E}]/u.test(r[3])), 'ae: fullwidth vaporwave style present');
  ok(afg.includes('ａ ｅ ｓ ｔ ｈ ｅ ｔ ｉ ｃ'), 'ae: spaced aesthetic SSR sample present');
  ok((afg.match(/class="ae-copy"/g) || []).length === 12, `ae: one copy button per style row (got ${(afg.match(/class="ae-copy"/g) || []).length})`);
  // SSR ↔ shipped engine parity: the dist module must reproduce every SSR row
  ok(existsSync(join(DIST, 'ae-core.js')), 'ae: ae-core.js emitted to dist');
  const aeCoreSrc = readFileSync(join(DIST, 'ae-core.js'), 'utf8');
  const aeCore = await import('data:text/javascript;base64,' + Buffer.from(aeCoreSrc, 'utf8').toString('base64'));
  for (const r of aeRows) {
    ok(r[3] === aeCore.transform(r[1], 'aesthetic'), `ae: SSR row ${r[1]} matches the shipped engine`);
  }
  const afgJs = readFileSync(join(DIST, 'aesthetic-font-generator', 'afg.js'), 'utf8');
  ok(afgJs.includes("from '/ae-core.js'") && afgJs.includes('afgText') && afgJs.includes('clipboard'), 'ae: afg.js wires live input + copy via the shared engine');
  ok(afg.includes('<script type="module" src="/aesthetic-font-generator/afg.js"'), 'ae: page loads afg.js');
  ok(afg.includes('href="/cursive-tattoo-lettering/"') && afg.includes('href="/handwriting-tattoo-lettering/"'), 'ae: font generator back-links cursive + handwriting');
  ok((afg.match(/href="\/aesthetic-bio-maker\/"/g) || []).length >= 1, 'ae: font generator links the bio maker');
  // b) bio maker — template library × platform coverage + symbols + live preview
  ok(abm.includes('<h1>Aesthetic Bio Maker</h1>') && (abm.match(/<h1>/g) || []).length === 1, 'ae: bio maker single H1 verbatim');
  ok(abm.includes('id="abmName"') && abm.includes('id="abmOut"') && abm.includes('id="abmCopy"'), 'ae: bio maker name input + preview + copy present');
  const tplBtns = [...abm.matchAll(/<button class="ae-chip" type="button" data-tpl="([a-z0-9]+)" data-platform="([^"]+)"/g)];
  ok(tplBtns.length === 8, `ae: bio maker 8 bio templates (got ${tplBtns.length})`);
  for (const plat of ['Instagram', 'TikTok', 'Discord', 'Roblox']) {
    ok(tplBtns.filter(b => b[2] === plat).length >= 2, `ae: bio maker ≥2 ${plat} templates`);
  }
  ok((abm.match(/class="ae-chip ae-sym"/g) || []).length >= 8, `ae: bio maker decorative symbol chips present (got ${(abm.match(/class="ae-chip ae-sym"/g) || []).length})`);
  ok((abm.match(/data-biofont="/g) || []).length >= 5, 'ae: bio maker font-style chips present');
  const ssrOut = (abm.match(/<div class="bio-out" id="abmOut">([\s\S]*?)<\/div>/) || [, ''])[1];
  ok(ssrOut.trim().length > 20, 'ae: bio maker SSR preview non-empty');
  ok(ssrOut.includes('Luna'), 'ae: bio maker SSR preview carries the default name');
  const abmJs = readFileSync(join(DIST, 'aesthetic-bio-maker', 'abm.js'), 'utf8');
  ok(abmJs.includes("from '/ae-core.js'") && abmJs.includes('data-tpl') && abmJs.includes('clipboard'), 'ae: abm.js wires template + name + copy');
  ok(abm.includes('<script type="module" src="/aesthetic-bio-maker/abm.js"'), 'ae: page loads abm.js');
  ok((abm.match(/href="\/aesthetic-font-generator\/"/g) || []).length >= 1, 'ae: bio maker links the font generator');
  ok(abm.includes('href="/cursive-tattoo-lettering/"') && abm.includes('href="/handwriting-tattoo-lettering/"'), 'ae: bio maker back-links cursive + handwriting');
  // c) FAQ + canonical + sitemap parity for both pages
  ok((afg.match(/<details>/g) || []).length === 5, 'ae: font generator FAQ 5 items');
  ok((abm.match(/<details>/g) || []).length === 5, 'ae: bio maker FAQ 5 items');
  ok(afg.includes('rel="canonical" href="' + SITE.baseUrl + '/aesthetic-font-generator/"'), 'ae: font generator canonical self');
  ok(abm.includes('rel="canonical" href="' + SITE.baseUrl + '/aesthetic-bio-maker/"'), 'ae: bio maker canonical self');
  const sm2 = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  ok((sm2.match(/\/aesthetic-font-generator\/></g) || []).length === 1 && (sm2.match(/\/aesthetic-bio-maker\/></g) || []).length === 1, 'ae: both aesthetic pages listed in the shipped sitemap exactly once');
}

// 36. name-tattoo-fonts-generator (task_eae7795ee4df4e3987a7) — 404-lesson必检项:
// the new route must exist in dist AND be checked, not just exist as an app/
// Next.js file (tattoo-text-generator lesson). Deliberately NOT added to PAGES:
// this page keeps the app/ tool-page layout, so shell-level PAGES contracts
// (nav.main / .fdisc / .notice / crumb) do not apply to it — here we assert only
// static-artifact existence + non-empty content.
{
  const ntfPath = join(DIST, 'name-tattoo-fonts-generator', 'index.html');
  ok(existsSync(ntfPath), 'ntfg: dist/name-tattoo-fonts-generator/index.html exists');
  ok(existsSync(ntfPath) && readFileSync(ntfPath, 'utf8').trim().length > 0, 'ntfg: route artifact non-empty');
}

// 37. tattoo-translator (change 新内页：tattoo translator 工具页, task_81cc60f481f243ab81bd)
// — 404-lesson必检项: the new route must exist in dist AND be checked, not just
// exist as an app/ Next.js file (tattoo-text-generator lesson). Like
// name-tattoo-fonts-generator (section 36), this page keeps the app/ tool-page
// layout, so shell-level PAGES contracts (nav.main / .fdisc / .notice / crumb)
// do not apply to it and it stays out of PAGES. Assert the static artifact
// exists + non-empty and carries the head-keyword SEO fields plus the live-tool
// SSR anchors — a missing build output now fails verify instead of 404-ing live.
{
  const ttPath = join(DIST, 'tattoo-translator', 'index.html');
  ok(existsSync(ttPath), 'tt: dist/tattoo-translator/index.html exists');
  if (existsSync(ttPath)) {
    const tt = readFileSync(ttPath, 'utf8');
    ok(tt.trim().length > 0, 'tt: route artifact non-empty');
    ok(tt.includes('<h1>Tattoo Translator</h1>'), 'tt: H1 on head keyword');
    ok(/<title>[^<]*Tattoo Translator/.test(tt), 'tt: title on head keyword');
    const ttCanon = (tt.match(/rel="canonical" href="([^"]+)"/) || [,''])[1];
    ok(ttCanon.endsWith('/tattoo-translator'), 'tt: canonical self (/tattoo-translator)');
    ok(tt.includes('id="tt-input"') && tt.includes('id="tt-preview"'), 'tt: live tool input + preview SSR anchors');
    ok(tt.includes('id="tt-download"'), 'tt: export .txt button present');
    ok(tt.includes('window.__TT_DATA'), 'tt: serialized translator data embedded for the inline script');
  }
  // sitemap parity (source-level): the dist sitemap is the legacy 43-URL list
  // and deliberately does not carry app/ routes, so generated-sitemap inclusion
  // is guarded against app/sitemap.ts itself — the route declared exactly once.
  const smSrc = readFileSync(join(ROOT, 'app', 'sitemap.ts'), 'utf8');
  ok((smSrc.match(/path:\s*"\/tattoo-translator"/g) || []).length === 1, 'tt: app/sitemap.ts declares /tattoo-translator exactly once');
}

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
