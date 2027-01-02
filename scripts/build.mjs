// build.mjs — pure-Node SSG: renders 10 approved URLs to dist/, verbatim design-mockup CSS,
// SSR'd first-screen text / style list / FAQ / JSON-LD, trailing-slash canonical URLs.
import { mkdirSync, writeFileSync, copyFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, 'dist');
const { SITE, absUrl } = await import(join(ROOT, 'src', 'site.config.js'));
import { FONTS, CATEGORIES, LICENSE_MANIFEST } from '../src/fonts.js';
import { legalInner } from '../src/legal-md.mjs';
// R15: culture cluster (6 pages) + rune mapping + chips grouping
const { CULTURE } = await import(join(ROOT, 'src', 'culture.js'));
const { ELDER_TABLE, RUNE_MAPS, toRunes } = await import(join(ROOT, 'src', 'runic-map.js'));
// R25c (t_933178ec): meaning-cluster content (2 new pages + rune data)
const { RUNES, RUNE_PAGE, CELTIC_PAGE } = await import(join(ROOT, 'src', 'r25.js'));
const R25_RUNE_BY_GLYPH = new Map(RUNES.map(r => [r.glyph, r]));
// build-time guard: every viking mapping-table row must link a meanings anchor
for (const [latin, glyph] of ELDER_TABLE) {
  if (!R25_RUNE_BY_GLYPH.has(glyph)) throw new Error(`R25: ELDER_TABLE row ${latin} (${glyph}) has no r25.js RUNES entry`);
}
if (new Set(RUNES.map(r => r.anchor)).size !== 24) throw new Error('R25: rune anchors not unique');
const C = await import(join(ROOT, 'src', 'content.js'));
const { unicodeStyle } = await import(join(ROOT, 'src', 'unicode-map.js'));
const GA_ID = process.env.GA_MEASUREMENT_ID || SITE.gaMeasurementId;

mkdirSync(DIST, { recursive: true });

// build-fallback-fix (task_defa1fb018af45789637): embedded base stylesheet used ONLY when
// ../design-mockups/mockup-home.html is absent (that directory was never committed to the
// repository, which broke every CI/production build at the unconditional read below).
// Tokens and layout are reconstructed from the flash-sheet system the override blocks
// appended to `css` rely on (ink borders, hard offset shadow, 2px radius, mono
// micro-labels, paper/ink/red palette). Not byte-identical to the mockup truth; when the
// mockup exists it is used verbatim and this constant is bypassed entirely.
const FALLBACK_BASE_CSS = `/* FALLBACK BASE STYLESHEET — in-repo fallback for the never-committed design-mockup <style> block. Used only when ../design-mockups/mockup-home.html is absent. */
:root{--paper:#F3EEE4;--paper-deep:#EBE3D2;--ink:#14120E;--ink-70:#4C483F;--ink-45:#8C8678;--line:#E5DED2;--flash-red:#C22F2F;--flash-red-deep:#A12525;--border:1.5px solid var(--ink);--radius:2px;--shadow:4px 4px 0 var(--ink);--sp-3:16px;--sp-4:24px;--sp-5:40px;--font-display:'EB Garamond',Georgia,'Times New Roman',serif;--font-mono:'Space Mono','Courier Prime',ui-monospace,'Courier New',monospace}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
[id]{scroll-margin-top:72px}
body{background:var(--paper);color:var(--ink);font-family:var(--font-display);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased}
button{font:inherit}
img,svg{max-width:100%}
a{color:inherit}
h1,h2,h3{font-weight:600;line-height:1.15}
h1{font-size:42px}
h2{font-size:30px;margin-top:var(--sp-4)}
h3{font-size:19px;margin-top:var(--sp-3)}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
section{margin-top:var(--sp-5)}
header.site{position:sticky;top:0;background:var(--paper);border-bottom:var(--border)}
.site-inner{display:flex;align-items:center;gap:18px;max-width:1080px;margin:0 auto;padding:0 20px}
.wordmark{font-weight:700;font-size:17px;letter-spacing:.02em;color:var(--ink)}
.wordmark em{color:var(--flash-red)}
nav.main{display:flex;align-items:center;gap:16px;margin-left:auto}
.hero{padding:var(--sp-5) 0 0}
.sub{font-size:17px;color:var(--ink-70);margin-top:8px}
.lede{font-size:15px;color:var(--ink-70);margin-top:8px}
.answer{font-size:16px;margin-top:10px}
.tool{border:var(--border);background:var(--paper);border-radius:var(--radius);box-shadow:var(--shadow);padding:var(--sp-4);margin-top:var(--sp-3)}
.inputrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.inputrow input{flex:1 1 260px;font-family:var(--font-display);font-size:20px;padding:12px 14px;border:var(--border);border-radius:var(--radius);background:#fff;color:var(--ink)}
.inputrow input:focus{box-shadow:3px 3px 0 var(--flash-red);outline:none}
.helper{font-size:12.5px;color:var(--ink-45)}
.btn{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;padding:8px 14px;border:var(--border);border-radius:var(--radius);background:var(--paper);color:var(--ink);cursor:pointer}
.btn:hover{background:var(--ink);color:var(--paper)}
.chips{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px}
.chip{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;line-height:normal;padding:5px 12px;border:var(--border);border-radius:var(--radius);background:var(--paper);color:var(--ink);cursor:pointer}
.chip:hover,.chip[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:16px}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.grid{grid-template-columns:1fr}}
.card{border:var(--border);background:var(--paper);border-radius:var(--radius);padding:var(--sp-3)}
.card .samp{font-size:32px;line-height:1.2;padding:8px 4px 10px;overflow-wrap:anywhere}
.card .meta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px}
.card .name{font-family:var(--font-mono);font-size:11px;letter-spacing:.06em;color:var(--ink-70)}
.card .acts{display:flex;gap:6px}
.styles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:16px}
.stylecard{border:var(--border);background:var(--paper);padding:var(--sp-3);display:block;color:var(--ink);text-decoration:none}
.stylecard:hover{transform:translate(-2px,-2px);box-shadow:var(--shadow)}
.stylecard .swash{font-size:34px;line-height:1.2}
.stylecard .nm{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-top:8px}
.stylecard p{font-size:13px;color:var(--ink-70);margin-top:4px}
@media(max-width:900px){.styles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.styles{grid-template-columns:1fr}}
.viewall{font-family:var(--font-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--flash-red);text-decoration:none}
.viewall:hover{text-decoration:underline}
.prose{max-width:780px}
.prose.cols{column-width:340px;column-gap:44px;margin-top:12px}
.prose h3{break-inside:avoid}
.prose p{margin-top:10px;font-size:15px}
.prose a{color:var(--flash-red);text-decoration:underline;text-underline-offset:3px}
.prose code{font-family:var(--font-mono);font-size:13px;background:var(--paper-deep);padding:1px 5px;border-radius:var(--radius)}
.steps{margin:10px 0 0 20px;color:var(--ink-70);font-size:15px}
.steps li{margin-bottom:6px}
.divert{border:var(--border);background:#FBF8F0;padding:12px 16px;margin-top:var(--sp-4);font-size:14.5px}
.divert a{color:var(--flash-red)}
.tablewrap{overflow-x:auto;margin-top:12px}
table{width:100%;min-width:640px;border-collapse:collapse;font-size:14px}
th,td{border:var(--border);padding:8px 10px;text-align:left;vertical-align:top}
th{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--paper-deep)}
.ex{font-size:20px}
.ladder{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px}
.tier{border:var(--border);background:var(--paper);padding:var(--sp-4)}
.tier h3{margin:0}
.tier ul{margin:10px 0 0 20px;font-size:14.5px;color:var(--ink-70)}
.badge{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;padding:2px 7px;border:1px solid var(--ink);border-radius:var(--radius);margin-left:4px;vertical-align:2px}
.badge.free{background:var(--ink);color:var(--paper)}
.badge.soon{color:var(--ink-45)}
.cta{display:block;text-align:center;padding:12px 16px;margin-top:14px;font-family:var(--font-mono);font-size:13px;letter-spacing:.1em;text-transform:uppercase;text-decoration:none}
.cta.ghost{border:var(--border);background:var(--paper);color:var(--ink)}
.cta.ghost:hover{background:var(--ink);color:var(--paper)}
.cta.red{border:1.5px solid var(--flash-red);background:var(--flash-red);color:var(--paper)}
.cta.red:hover{background:var(--flash-red-deep)}
.note{font-size:12.5px;color:var(--ink-45);margin-top:10px}
.faq{max-width:780px}
.faq details{border:var(--border);background:var(--paper);border-radius:var(--radius);padding:10px 14px;margin-top:10px}
.faq summary{cursor:pointer;font-size:15px;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq .q{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;color:var(--flash-red);margin-right:8px}
.faq .a{font-size:14.5px;color:var(--ink-70);margin-top:8px}
.faq .a a{color:var(--flash-red)}
.finalcta{border-top:var(--border);background:var(--paper-deep);margin-top:var(--sp-5);padding:var(--sp-4) 0;text-align:center}
.finalcta h2{margin:0}
.finalcta a{display:inline-block;margin-top:12px;font-family:var(--font-mono);font-size:13px;letter-spacing:.1em;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px}
footer.site{border-top:var(--border);background:var(--ink);color:var(--paper);margin-top:var(--sp-5);padding:var(--sp-4) 0}
.footcols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;max-width:1080px;margin:0 auto;padding:0 20px}
.footcols h4{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.footcols ul{list-style:none;margin:8px 0 0}
.footcols a{font-size:13.5px;text-decoration:none}
.footcols a:hover{color:var(--flash-red);text-decoration:underline}
.footnote{max-width:1080px;margin:16px auto 0;padding:0 20px;font-size:12px;color:rgba(243,238,228,.75)}
.cplist{margin-top:12px}
.cprow{display:flex;align-items:center;gap:12px;border:var(--border);background:var(--paper);padding:10px 14px;margin-top:8px}
.cprow .lbl{font-family:var(--font-mono);font-size:11px;letter-spacing:.08em;color:var(--ink-45);flex:0 0 160px}
.cprow .txt{flex:1;font-size:20px;overflow-wrap:anywhere}
@media(max-width:860px){.ladder{grid-template-columns:1fr}.footcols{grid-template-columns:repeat(2,minmax(0,1fr))}}`;

// ---------- CSS (verbatim from design-mockups — 墨影真源) ----------
// build-fallback-fix (task_defa1fb018af45789637): read the mockup only if it exists.
// Present → identical extraction as before. Absent → warn and use the embedded base
// stylesheet so the build produces styled pages instead of aborting.
const MOCK = join(ROOT, '..', 'design-mockups');
const MOCK_HOME = join(MOCK, 'mockup-home.html');
let cssBase;
if (existsSync(MOCK_HOME)) {
  cssBase = readFileSync(MOCK_HOME, 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
} else {
  console.warn('[build] warning: ../design-mockups/mockup-home.html not found (design-mockups was never committed to the repo). Falling back to the embedded base stylesheet — pages stay styled, but re-verify visuals; restore the mockup dir for the mockup-verbatim CSS.');
  cssBase = FALLBACK_BASE_CSS;
}
const css = cssBase
  // R13.10: hide the reserved ad slot placeholder (empty div, no dev copy) — remove this override when ads ship.
  // R13.11: empty-state style for the 0-results filter safety net (copy via hidden attr, JS unhides).
  + '\n/* R13.10 adslot hidden: reserved placeholder, no visible box */\n.adslot{display:none}'
  + '\n/* R13.11 grid empty state (unhidden by tool.js when filter yields 0 cards) */\n.empty[hidden]{display:none}\n.empty{grid-column:1/-1;border:var(--border);background:var(--paper);border-radius:var(--radius);padding:var(--sp-4) var(--sp-3);text-align:center;font-size:14px;color:var(--ink-70,#444)}\n.empty a{color:inherit;text-underline-offset:3px}'
  // R13.13: 'All styles →' link appended to the chip row on style pages only.
  // Styled from the same 墨影 tokens as .chip (mono/12px/border/radius/paper) so it
  // reads as part of the family, but underlined + hover-invert so it is clearly a
  // link, not a filter button. Deliberately NOT class="chip" — tool.js binds filter
  // click handlers to .chip and manage aria-pressed there.
  + '\n/* R13.13 all-styles link in chip row (style pages): chip-family styling, link affordance */\n.chip-link{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;line-height:normal;padding:5px 12px;border:var(--border);border-radius:var(--radius);background:var(--paper);color:var(--ink);text-decoration:underline;text-underline-offset:3px;display:inline-block}\n.chip-link:hover{background:var(--ink);color:var(--paper)}\n/* R13.13: follow the R11.3 site-wide touch-target rule so the link is not 16px shorter than the chips beside it on phones */\n@media(max-width:860px){.chip-link{font-size:12px;padding:14px 16px}}'
  // R17 (t_58e67ca1, truth design-mockups/mockup-r17-nav.html "R17 — THE ONLY NEW CSS"
  // block, extracted verbatim via scripts/r17-extract-css.mjs): deep-ink nav shell
  // #1a1713, .ngrp/.grpbtn/.grpmenu dropdowns (desktop) + hamburger drawer (≤640px),
  // .crumb.r17 (full/back), .fdisc footer disclosure, .notice hero line.
  // Two documented deltas vs the raw mockup block (owner mock nav-mock-mobile.html):
  //   1. .navgbtn .btxt::after 'close' text rule REMOVED — owner mock shows an
  //      icon-only burger (☰→✕); the .btxt span itself is not shipped either.
  //   2. .demo-strip rules REMOVED — mockup-only state banner, not production UI.
  // The R15.6 navgrp block that lived here is deleted (verify guards zero residue).
  + `
/* Nav bar carries its own deep-ink skin (#1a1713) per owner mock; the page
   below stays paper. Aesthetic language (1.5px ink borders, hard offset
   shadow, 2px radius, mono labels) is the R5 flash-sheet system unchanged. */

/* 1. deep-ink sticky nav shell */
header.site.r17{background:#1a1713;border-bottom:0;z-index:60}
header.site.r17 .site-inner{align-items:center;padding:0 var(--sp-4);min-height:56px}
header.site.r17 .wordmark{color:var(--paper);display:flex;align-items:center}
header.site.r17 .wordmark em{color:var(--flash-red)}

/* 2. desktop dropdown groups (replaces the R15.6 native-summary groups) */
nav.main .ngrp{position:relative}
nav.main .ngrp>.grpbtn{display:inline-flex;align-items:center;gap:6px;background:none;
  border:0;color:var(--paper);font:inherit;font-size:13.5px;cursor:pointer;
  padding:19px 2px;border-bottom:2px solid transparent}
nav.main .ngrp>.grpbtn .caret{width:0;height:0;border-left:4px solid transparent;
  border-right:4px solid transparent;border-top:5px solid rgba(243,238,228,.8);
  transition:transform .18s ease}
nav.main .ngrp.is-open>.grpbtn{border-bottom-color:var(--flash-red)}
nav.main .ngrp.is-open>.grpbtn .caret{transform:rotate(180deg)}
nav.main .ngrp .grpmenu{position:absolute;top:calc(100% + 7px);left:0;z-index:50;
  background:var(--paper);border:var(--border);border-radius:var(--radius);
  box-shadow:var(--shadow);min-width:198px;padding:7px 0;
  opacity:0;transform:translateY(-6px);visibility:hidden;
  transition:opacity .18s ease,transform .18s ease,visibility .18s}
nav.main .ngrp.is-open .grpmenu{opacity:1;transform:translateY(0);visibility:visible}
nav.main .ngrp .grpmenu a{display:block;padding:10px 16px;font-size:13.5px;
  border-bottom:0;white-space:nowrap}
nav.main .ngrp .grpmenu a:hover{background:var(--ink);color:var(--paper);border-bottom-color:transparent}
nav.main>a{color:var(--paper);display:inline-flex;align-items:center;
  padding:0 2px;min-height:61px;border-bottom:2px solid transparent}
/* R17.3 (t_16459aa9, moshuai CDP evidence): Size Chart / Copy & Paste used the
   base nav.main a (inline, padding 2px 0) → text baseline y=3 while .grpbtn's
   19px vertical padding centers its label at y=20. Give top-level links the
   same box as .grpbtn (19px padding ≈ 61px tall incl. 2px underline border;
   expressed as min-height 61px + align-items:center so text baseline matches
   the buttons within 1px). Border mirrors .grpbtn's transparent underline so
   the hover red underline replaces a same-size block (no height shift). */
nav.main>a:hover{border-bottom-color:var(--flash-red)}
header.site.r17 nav.main{align-items:stretch}

/* 3. breadcrumb — one line directly under the nav, nothing between them */
.crumb.r17{font-size:12.5px;color:var(--ink-45);white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;padding:8px 0 0}
.crumb.r17 a{text-decoration:none;color:var(--ink-45)}
.crumb.r17 a:hover{color:var(--flash-red);text-decoration:underline}

/* 4. hero one-line notice (12px, NOT a banner) */
.notice{font-size:12px;color:var(--ink-45);margin-top:14px}

/* 5. footer disclaimer block (disclose banner full text relocated here) */
.fdisc{margin-top:var(--sp-4);border:1px solid rgba(243,238,228,.35);border-radius:var(--radius);
  padding:12px 16px;font-family:var(--font-mono);font-size:12px;line-height:1.6;
  color:rgba(243,238,228,.85)}
.fdisc .vk{color:var(--flash-red);letter-spacing:.12em;text-transform:uppercase;
  font-size:10.5px;display:block;margin-bottom:4px}
.fdisc a{color:var(--paper);text-decoration:underline}

/* 6. hamburger (mobile only) */
.navgbtn{display:none;margin-left:auto;background:none;border:0;cursor:pointer;
  padding:10px 2px;color:var(--paper);font:inherit;font-size:13.5px;
  font-family:var(--font-mono);letter-spacing:.08em;text-transform:uppercase;
  align-items:center;gap:8px}
.navgbtn .bars{display:inline-flex;flex-direction:column;gap:4px}
.navgbtn .bars i{display:block;width:18px;height:2px;background:var(--paper);transition:transform .18s ease,opacity .18s ease}
.navgbtn[aria-expanded="true"] .bars i:first-child{transform:translateY(6px) rotate(45deg)}
.navgbtn[aria-expanded="true"] .bars i:nth-child(2){opacity:0}
.navgbtn[aria-expanded="true"] .bars i:last-child{transform:translateY(-6px) rotate(-45deg)}

/* ---- mobile ≤640px ---- */
@media(max-width:640px){
  header.site.r17 .site-inner{flex-wrap:wrap;padding:0 var(--sp-3);min-height:48px}
  .wordmark{padding:12px 0}
  /* back-link breadcrumb replaces the full string */
  .crumb.r17{font-size:13px;padding:10px 0 0}
  .crumb.r17 .full{display:none}
  .crumb.r17 .back{display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:var(--ink-70)}
  .crumb.r17 .back:hover{color:var(--flash-red)}
  .crumb.r17 .back .arr{font:700 15px/1 var(--font-mono)}
  /* hamburger replaces the inline menu */
  .navgbtn{display:inline-flex}
  header.site.r17 nav.main{display:none;order:3;flex:1 1 100%;flex-direction:column;
    align-items:flex-start;gap:0;padding:0 0 12px;margin-left:0}
  header.site.r17 nav.main.open{display:flex}
  nav.main .ngrp{width:100%}
  nav.main .ngrp>.grpbtn{width:100%;justify-content:space-between;padding:12px 0;
    border-bottom:var(--border);color:var(--paper)}
  nav.main .ngrp.is-open>.grpbtn{border-bottom-color:var(--border)}
  nav.main .ngrp .grpmenu{position:static;opacity:1;transform:none;visibility:visible;
    background:transparent;border:0;box-shadow:none;border-radius:0;min-width:0;
    padding:0 0 4px 14px;display:none}
  nav.main .ngrp.is-open .grpmenu{display:block}
  nav.main .ngrp .grpmenu a{color:var(--paper);padding:9px 0}
  nav.main .ngrp .grpmenu a:hover{background:transparent;color:var(--flash-red)}
  nav.main>a{width:100%;padding:12px 0;min-height:0;border-bottom:var(--border)}
  .hero{padding-top:var(--sp-4)}
}
.crumb.r17 .back{display:none}
@media(max-width:640px){
  .crumb.r17 .back{display:inline-flex}
}`
  // R15 culture cluster + chips grouping (墨影 moying-chips-groups-culture-v0 §1/§2, verbatim from mockup truth source)
  + '\n/* R15 chips grouping: group label is text, not a control — .glabel carries no chip semantics, tool.js binds nothing to it */\n.chips-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px}\n.chips-row .glabel{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-45);flex:none;margin-right:2px}\n.chips-row .chip{margin:0}.chips-row .chips{margin:0}\n/* R15.6: anchors live on the chips groups (breadcrumb middle-layer closure); standalone hub sections below carry no id */\n.chips + .chips-row{margin-top:10px}\n@media(max-width:860px){.chips-row{align-items:flex-start;flex-direction:column;gap:6px}.chips-row .chips{margin-top:0}}'
  + '\n/* R15 B4 verified-text bar: first-screen structural element (red-line constraint gets red-line visual weight) */\n.verified{border:var(--border);background:#FBF8F0;padding:10px 14px;margin-top:var(--sp-3);display:flex;align-items:center;gap:10px;font-size:14px}\n.verified .vk{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--ink);color:var(--paper);padding:3px 8px;flex:none}\n.verified strong{font-weight:600}\n.verified .hint{display:block;font-size:12.5px;color:var(--ink-45);margin-top:2px}'
  + '\n/* R15 RTL card sample (arabic) */\n.card .samp.rtl{direction:rtl;unicode-bidi:isolate}'
  + '\n/* R15 rune card sample: single glyphs read as letterforms */\n.card .samp.rune{letter-spacing:.08em}'
  + '\n/* R15 CJK samples carry more glyph density — 40px per mockup truth */\n.card .samp.big{font-size:40px}'
  + '\n/* R15 ambigram dual inputs + dual view (PRD B3 / mockup-culture-ambigram) */\n.amb-inputs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;margin-top:4px}\n.amb-inputs .field label{display:block;font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45);margin-bottom:6px}\n.amb-inputs input{width:100%;font-family:var(--font-display);font-size:22px;padding:10px 14px;border:var(--border);border-radius:var(--radius);background:#fff}\n.amb-inputs input:focus{box-shadow:3px 3px 0 var(--flash-red);outline:none}\n@media(max-width:860px){.amb-inputs{grid-template-columns:minmax(0,1fr)}}\n.amb-view{display:grid;place-items:center;border:var(--border);background:#fff;border-radius:var(--radius);padding:34px 20px;margin-top:var(--sp-3);text-align:center}\n.amb-view .flipwrap{transition:transform .6s ease;transform-origin:50% 50%}\n.amb-view .flipwrap.flipped{transform:rotate(180deg)}\n.amb-view .wA,.amb-view .wB{font-size:56px;line-height:1.1;text-align:center;overflow-wrap:anywhere}\n.amb-view .wA{margin-bottom:34px}\n.amb-view .caption{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45);margin-top:18px}\n.amb-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:var(--sp-3)}\n@media(max-width:860px){.amb-view .wA,.amb-view .wB{font-size:44px}.amb-controls .btn,.amb-controls .mini{font-size:12px;padding:14px 16px}}'
  + '\n/* R18 (t_44b1dba5): waitlist modal 功能行 — "You are waiting for: <功能名>"。\n   复用 .wl .fine 的排版语言（12px ink-45），加虚线分隔与 pitch 区分开。 */\n.wl .wlfeat{margin:0 18px;padding:10px 0 14px;border-top:1px dashed rgba(20,18,14,.3);font-size:13px;color:var(--ink-70,#444)}\n.wl .wlfeat b{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45);font-weight:400;margin-right:6px}'
  + '\n/* R15 Elder Futhark mapping table (GEO table, moyin §4.2) */\n.rune-table{width:100%;border-collapse:collapse;font-size:14px}\n.rune-table th,.rune-table td{border:var(--border);padding:6px 10px;text-align:left}\n.rune-table th{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--paper)}\n.rune-table td.r{font-family:\'Noto Sans Runic\',serif;font-size:22px;line-height:1}'
  // R16.2 (t_c023665a, mojie-r161-breadcrumb-mobile-v0): breadcrumb mobile normalization.
  // Truth-source .crumb is 11.5px and unconstrained — folds to 2 lines at 390px with the
  // › separator dangling at line edges. Override appended per established pattern:
  // single line at all viewports, 12px floor (touch readability), separator kept with
  // both neighbors (spacing via spans, never a wrapping opportunity). Information
  // architecture untouched — middle layer still links /#anchor. Ellipsis eats the
  // current-page tail only (links keep flex:none, truncation targets the last item).
  + '\n/* R16.2 breadcrumb: one line everywhere — nowrap + ellipsis, 12px floor, separator never dangles */\n'
  + '.crumb{font-size:12px;display:flex;align-items:baseline;white-space:nowrap;overflow:hidden;text-overflow:clip}\n'
  + '.crumb>*{flex:none}\n'
  + '.crumb .c-trunc{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n'
  + '.crumb .c-sep{padding:0 4px;color:var(--ink-45);user-select:none}'
  // R16.2 (mojie): batch-2 additive components — moying-batch2-visual-v0 §1 R161_CSS
  // verbatim (hubcards / sechead+viewall / sizebar / safety block / table.r161
  // mobile card degradation). Note: moying truth also styles a .crumbs class at
  // 11.5px; the site instead ships the R15.6-normalized .crumb (12px single-line
  // truncation, owner-approved mojie-r161-breadcrumb-mobile-v0), so batch-2 pages
  // reuse .crumb and the .crumbs rules are intentionally NOT ported.
  + '\n/* ===== R16.2 (mojie) — batch-2: moying R161_CSS verbatim ===== */'
  + '\n.hubgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:var(--sp-4)}'
  + '\n.hubgrid.wide{grid-template-columns:repeat(3,minmax(0,1fr))}'
  + '\n.hubcard{border:var(--border);background:#FBF8F0;padding:var(--sp-3);text-decoration:none;display:flex;flex-direction:column;min-width:0;transition:transform .1s}'
  + '\n.hubcard:hover{transform:translate(-2px,-2px);box-shadow:var(--shadow)}'
  + '\n.hubcard .hc-top{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--flash-red)}'
  + '\n.hubcard .hc-name{font-family:var(--font-display);font-size:24px;font-weight:600;margin:4px 0 6px}'
  + '\n.hubcard p{font-size:13px;color:var(--ink-70);margin-bottom:8px}'
  + '\n.hubcard .hc-range{font-family:var(--font-mono);font-size:12px;letter-spacing:.04em;border-top:1px dashed rgba(20,18,14,.35);padding-top:8px;margin-top:auto}'
  + '\n.sechead{display:flex;align-items:baseline;gap:var(--sp-3);flex-wrap:wrap}'
  + '\n.sechead .viewall{font-family:var(--font-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--flash-red);text-decoration:none;white-space:nowrap}'
  + '\n.sechead .viewall:hover{text-decoration:underline}'
  + '\n.sizebar{position:relative;height:14px;background:var(--paper-deep);border:1.5px solid var(--ink);border-radius:var(--radius)}'
  + '\n.sizebar i{position:absolute;top:0;left:0;bottom:0;background:var(--ink)}'
  + '\ntd .ref{font-family:var(--font-mono);font-size:11px;color:var(--ink-45);letter-spacing:.06em}'
  + '\ntd .sub{display:block;font-size:12.5px;color:var(--ink-45);margin-top:2px}'
  + '\ntd b.cm{font-family:var(--font-mono);font-weight:400;font-size:12.5px;color:var(--ink-70)}'
  + '\n.safety{border:var(--border);background:#FBF8F0;padding:var(--sp-4);margin-top:var(--sp-4)}'
  + '\n.safety h3{font-family:var(--font-display);font-size:22px;font-weight:600;margin-bottom:8px}'
  + '\n.safety .vk{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--flash-red);display:block;margin-bottom:4px}'
  + '\n.safety p{font-size:14.5px;color:var(--ink-70);max-width:760px}'
  + '\n.safety ul{margin:10px 0 0 20px;font-size:14.5px;color:var(--ink-70)}'
  + '\n.safety li{margin-bottom:6px}'
  + '\ntable.r161{min-width:0}'
  + '\n@media(max-width:640px){table.r161 thead{display:none}table.r161 tr{display:block;border:1.5px solid var(--ink);border-radius:var(--radius);background:#FBF8F0;margin-bottom:10px;padding:4px 12px}table.r161 td{display:block;border:none;padding:7px 0;font-size:14px}table.r161 td::before{content:attr(data-label);display:block;font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45);margin-bottom:2px}table.r161 .sizebar{max-width:220px}}'
  + '\n@media(max-width:900px){.hubgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.hubgrid.wide{grid-template-columns:repeat(2,minmax(0,1fr))}}'
  + '\n@media(max-width:480px){.hubgrid{grid-template-columns:1fr}.hubgrid.wide{grid-template-columns:1fr}}'
  // R20.1 (t_8eaa43ff): random placement generator components — truth source
  // design-mockups/mockup-r201-placement.html "R20.1 (moying)" block, verbatim
  // mapping (mockup-only burger-glyph comment dropped: production ships the real
  // r17.js hamburger shell). Zero new tokens: R5 flash-sheet system throughout.
  + `
/* ===== R20.1 (t_8eaa43ff) — random tattoo placement generator components ===== */

/* spin button = the .cta.red pattern (tier ladder) as a real button */
.pl-spin{display:block;width:100%;padding:14px 16px;text-align:center;
  font-family:var(--font-mono);font-size:14px;letter-spacing:.12em;text-transform:uppercase;
  background:var(--flash-red);color:var(--paper);border:1.5px solid var(--flash-red);
  border-radius:var(--radius);cursor:pointer}
.pl-spin:hover{background:var(--flash-red-deep)}

/* RNG one-liner under the spin button (risk-table P1: trust line, no marketing) */
.pl-rngline{font-family:var(--font-mono);font-size:11px;letter-spacing:.03em;
  color:var(--ink-45);margin-top:8px;text-align:center}

/* result card = flash-sheet ticket: paper card, hard shadow, mono slot number */
.pl-result{border:var(--border);background:var(--paper);box-shadow:var(--shadow);
  margin-top:var(--sp-3);padding:var(--sp-4)}
.pl-result .pl-no{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;
  text-transform:uppercase;color:var(--ink-45)}
.pl-result h3{font-family:var(--font-display);font-size:34px;font-weight:600;
  line-height:1.05;margin:6px 0 2px}
.pl-result .pl-range{font-family:var(--font-mono);font-size:12.5px;letter-spacing:.04em;
  color:var(--ink-70);border-bottom:1px dashed rgba(20,18,14,.35);padding-bottom:10px;margin-bottom:10px}
.pl-result .pl-row{font-size:14.5px;color:var(--ink-70);margin-top:4px}
.pl-result .pl-row .k{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;
  text-transform:uppercase;color:var(--ink-45);display:inline-block;width:64px}
.pl-result .pl-row a{color:var(--flash-red)}

/* empty state before first spin = the .empty pattern, plain prompt */
.pl-empty{border:var(--border);background:#FBF8F0;border-radius:var(--radius);
  margin-top:var(--sp-3);padding:var(--sp-5) var(--sp-3);text-align:center;font-size:14px;
  color:var(--ink-45)}

/* result card actions row (Copy + Regenerate) */
.pl-acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px;
  border-top:1px dashed rgba(20,18,14,.35);padding-top:12px}
.pl-acts .mini{padding:8px 14px;font-size:12px}

/* text-tattoo toggle = chip-family styling on a real checkbox control */
.pl-toggle{display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono);
  font-size:12px;letter-spacing:.06em;padding:5px 12px;border:var(--border);
  border-radius:var(--radius);background:var(--paper);cursor:pointer;user-select:none}
.pl-toggle:hover{background:var(--ink);color:var(--paper)}
.pl-toggle[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.pl-toggle input{position:absolute;opacity:0;pointer-events:none}

@media(max-width:640px){
  .pl-result h3{font-size:28px}
  .chips-row{align-items:flex-start;flex-direction:column;gap:6px}
}`
  // R23a (t_2ac9f100): roman date converter / preset chips / A–Z specimen grid /
  // morse tool. Zero new design tokens — 墨影 mockup vars only. Components are
  // card-family (border+radius+paper) like .card/.hubcard; mono micro-labels
  // like .glabel. No design-mockup truth source exists for these (R23 组件归墨杰,
  // moyin-r22-outlines §5/§3/§6) — flag for the R24 design pass.
  + `
/* ===== R23a — preset chips, roman converter, A–Z specimens, morse tool ===== */

/* preset chips (typewriter/graffiti/handwriting): sample-text shortcuts, not
   filters — dashed border separates them from the cat-filter chip row above */
.preset-chips{margin-top:10px}
.preset-chip{border-style:dashed}
/* R27 (t_74caf335): greek 24-letter panel + korean romanization suggestion row */
.gpanel{margin-top:10px}
.gpanel .chips{margin-top:6px}
.chip.gk{min-width:34px;padding-left:8px;padding-right:8px;text-align:center;font-size:15px}
.r27-sug{margin-top:8px}
.r27-sug .chip{border-style:dashed}

/* roman numeral date converter — grid-slot entry card (numbers page tool grid) */
.rn-card{border:var(--border);border-radius:var(--radius);background:var(--paper);
  padding:14px;display:flex;flex-direction:column;gap:8px}
.rn-label,.rn-lbl2,.morse-lbl{font-family:var(--font-mono);font-size:10.5px;
  letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45)}
.rn-card input,.rn-conv input{border:var(--border);border-radius:var(--radius);
  background:var(--paper);padding:10px 12px;font-size:15px;width:100%}
.rn-out{font-size:22px;text-align:center;overflow-wrap:anywhere;min-height:30px}
.rn-card .meta,.rn-card .acts{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rn-card .name,.rn-row .rn-lbl{font-size:12.5px;color:var(--ink-70)}
.mini,.rn-rowcopy{font-family:var(--font-mono);font-size:11px;letter-spacing:.04em;
  padding:5px 10px;border:var(--border);border-radius:6px;background:var(--paper);
  color:var(--ink);cursor:pointer;text-decoration:none;display:inline-block}
.mini:hover,.rn-rowcopy:hover{background:var(--ink);color:var(--paper)}

/* roman converter widget (in-section, spans the prose columns) */
.rn-conv{column-span:all;break-inside:avoid;border:var(--border);border-radius:var(--radius);
  background:var(--paper);padding:16px;margin:14px 0}
.rn-conv .rn-input{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px}
.rn-conv .rn-input label{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;
  text-transform:uppercase;color:var(--ink-45)}
.rn-conv .rn-input input{flex:1 1 220px;width:auto}
.rn-row{display:grid;grid-template-columns:minmax(120px,1fr) auto auto auto;
  gap:10px;align-items:baseline;border-top:1px solid var(--line,#e5ded2);padding:8px 0}
.rn-val{font-size:20px;overflow-wrap:anywhere}
.rn-n{font-family:var(--font-mono);font-size:11px;color:var(--ink-45);white-space:nowrap}

/* A–Z specimen grid (tattoo-lettering-alphabet) */
.az-group{margin-top:30px}
.az-group h3{font-size:19px}
.spec{border:var(--border);border-radius:var(--radius);background:var(--paper);
  padding:16px;margin-top:10px;overflow-x:auto}
.spec-row{font-size:30px;line-height:1.5;white-space:nowrap}
.spec-row[data-az=lo]{font-size:26px}
.spec-row[data-az=dg]{font-size:24px;color:var(--ink-70)}
.spec-you{font-size:34px;color:var(--flash-red)}
.spec-name{font-family:var(--font-mono);font-size:11px;letter-spacing:.06em;
  color:var(--ink-45);margin-top:8px}
.az-pairs{break-inside:avoid;border:var(--border);border-radius:var(--radius);
  background:var(--paper);padding:12px 16px;margin:10px 0}
.az-pairrow{display:grid;grid-template-columns:64px 1fr 1fr 1fr;gap:12px;
  align-items:baseline;border-top:1px solid var(--line,#e5ded2);padding:7px 0}
.az-pairhead{border-top:none;font-family:var(--font-mono);font-size:10.5px;
  letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45)}
.az-pairrow span{font-size:24px;overflow-wrap:anywhere}
.az-pairrow .az-pl{font-family:var(--font-mono);font-size:13px;color:var(--ink-70)}
@media(max-width:640px){.az-pairrow{grid-template-columns:56px 1fr 1fr}.az-pairrow span:nth-child(4){display:none}}

/* morse code tool + mapping table */
.morse-layouts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
@media(max-width:860px){.morse-layouts{grid-template-columns:1fr}}
.morse-lay{border:var(--border);border-radius:var(--radius);background:var(--paper);padding:14px}
.morse-lbl{margin-bottom:8px}
.morse-out{font-family:var(--font-mono);font-size:26px;letter-spacing:.08em;
  overflow-wrap:anywhere;line-height:1.5}
.morse-count{margin-top:12px}
.morsetable{break-inside:avoid;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));
  gap:6px;border:var(--border);border-radius:var(--radius);background:var(--paper);
  padding:12px;margin:10px 0}
.morsecell{display:flex;justify-content:space-between;align-items:baseline;
  border:1px solid var(--line,#e5ded2);border-radius:6px;padding:4px 8px}
.morsecell b{font-family:var(--font-mono);font-size:13px}
.morsecell span{font-family:var(--font-mono);font-size:13px;letter-spacing:.1em}

/* ===== R25c (t_933178ec) — meaning-cluster content pages ===== */
/* No design-mockup truth source (组件归墨杰, R23a precedent): components are
   built from the flash-sheet token system only — ink border, paper bg, radius,
   mono micro-labels. CTA card mirrors .tier .cta.red affordance. */
.r25-cta{border:var(--border);border-radius:var(--radius);background:var(--paper);
  padding:16px 18px;max-width:560px;margin:16px 0 4px}
.r25-cta h3{margin:0 0 6px;font-size:17px}
.r25-cta p{margin:0 0 12px;color:var(--ink-70);font-size:14px}
.r25-cta a.cta{display:block;padding:11px 16px;text-align:center;font-size:14px;
  border:1.5px solid var(--flash-red);border-radius:var(--radius);
  background:var(--flash-red);color:var(--paper);text-decoration:none}
.r25-cta a.cta:hover{background:var(--flash-red-deep)}
/* rune / symbol dictionary entries (24 rune entries + 8 celtic entries) */
.r25-entry{border:var(--border);border-radius:var(--radius);background:var(--paper);
  padding:14px 16px;margin-top:12px;break-inside:avoid}
.r25-entry h3{margin:0;font-size:16.5px}
.r25-entry h3 .rg{font-family:'Noto Sans Runic',serif;font-size:24px;line-height:1;
  margin-right:8px;vertical-align:-2px}
.r25-entry h3 .rl{font-family:var(--font-mono);font-size:11px;letter-spacing:.08em;
  color:var(--ink-45);margin-left:6px}
/* R25g (t_3b0a2d6b): min-width:0 explicit reset — .rune-mean is a narrow two-column
   key/value table inside .r25-entry (~342px), the global table{min-width:640px}
   rule forced every one of the 24 tables to 640px → mobile overflow (R25e item 6,
   320: +353px / 390: +292px). Fix option 1 of the QA-approved three. */
.rune-mean{width:100%;min-width:0;border-collapse:collapse;font-size:13.5px;margin-top:8px}
.rune-mean th,.rune-mean td{border:var(--border);padding:6px 10px;text-align:left;vertical-align:top}
.rune-mean th{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.1em;
  text-transform:uppercase;white-space:nowrap;width:1%}
.r25-entry p{margin:8px 0 0;font-size:14px}
/* context note (Sowilo/Tiwaz/Othala rows) — mono micro-label link to #rune-context */
.r25-ctx{font-family:var(--font-mono);font-size:11.5px;letter-spacing:.05em;
  color:var(--ink-45);margin:8px 0 0}
.r25-ctx a{color:var(--flash-red)}
/* viking mapping-table Meaning column stays quiet (link only, no prose) */
.rune-table td.m a{font-family:var(--font-mono);font-size:12px;white-space:nowrap}`
  // 增长·12-31 (chg_7d55da18ec724cafbe53): aesthetic tool pages — flash-sheet
  // tokens only (R23a precedent: no design-mockup truth source; 组件归墨杰, R24
  // design pass 复核). Custom ae-* prefix so tool.js binds nothing here (these
  // pages carry no .chip/.card/.mini controls for it to grab).
  + `
/* ===== 增长·12-31 — aesthetic font generator + bio maker ===== */
.ae-row{margin-top:14px}
.ae-glabel{display:block;font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45);margin-bottom:6px}
.ae-chips{display:flex;flex-wrap:wrap;gap:8px}
.ae-chip{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;line-height:normal;padding:6px 12px;border:var(--border);border-radius:var(--radius);background:var(--paper);color:var(--ink);cursor:pointer}
.ae-chip:hover,.ae-chip[aria-pressed="true"]{background:var(--ink);color:var(--paper)}
.ae-chip.ae-sym{font-size:15px;min-width:38px;text-align:center;padding-left:8px;padding-right:8px}
.bio-out-wrap{border:var(--border);border-radius:var(--radius);background:#fff;margin-top:16px;padding:14px 16px}
.bio-out{white-space:pre-wrap;overflow-wrap:anywhere;font-size:17px;line-height:1.55;min-height:72px}
.ae-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px;border-top:1px dashed rgba(20,18,14,.35);padding-top:12px}
.ae-copy{font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;padding:9px 14px;border:var(--border);border-radius:var(--radius);background:var(--ink);color:var(--paper);cursor:pointer}
.ae-copy:hover{background:var(--flash-red);border-color:var(--flash-red)}
.ae-copy.ae-ghost{background:var(--paper);color:var(--ink)}
.ae-copy.ae-ghost:hover{background:var(--ink);color:var(--paper)}
@media(max-width:860px){.ae-chip{padding:12px 14px}.ae-copy{padding:12px 14px}.ae-chip.ae-sym{padding:12px 10px}}
@media(max-width:640px){.bio-out{font-size:15px}}`;

// ---------- helpers ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// R12.2: prose paragraphs (sections[].p) may carry internal links.
// Escape-then-allowlist: escape the whole string first, then re-enable ONLY
// well-formed markup from a fixed allowlist — anything else (broken markup,
// external or relative hrefs, extra attributes) stays escaped as inert text.
// R23a additions: (a) internal hrefs may carry a #fragment (in-page anchors like
//   #roman-numeral-dates — still site-internal, no scheme/query), (b) plain
//   <b>…</b> emphasis (no attributes) for the vs-style contrast paragraphs.
// R25c addition: exactly ONE external href is allowlisted — the ADL hate-symbols
//   database (r25.js ADL_URL), the single sanctioned external link on meaning
//   pages. Anything else external stays escaped as inert text. XSS-safe: exact
//   literal match, no wildcard.
function escProse(s) {
  return esc(s).replace(
    /&lt;a href=&quot;(\/(?!\/)[^&#? ]*\/(?:#[a-z0-9-]+)?|#[a-z0-9-]+|https:\/\/www\.adl\.org(?:\/(?:hate-symbols)?)?)&quot;( rel=&quot;noopener&quot;)?&gt;(.*?)&lt;\/a&gt;/g,
    (_, href, _rel, text) => `<a href="${href}"${_rel ? ' rel="noopener"' : ''}>${text}</a>`,
  ).replace(
    /&lt;b&gt;(.*?)&lt;\/b&gt;/g,
    (_, text) => `<b>${text}</b>`,
  );
}
const EXAMPLE = 'Maria';
// R13.6: per-page SSR example text (numbers page previews a year, not a name)
const exampleFor = (slug) => slug === 'numbers-tattoo-lettering' ? '1996' : EXAMPLE;

function baseHead({ title, meta, path, noindex = false, ogTitle }) {
  const canonical = absUrl(path.replace(/index\.html$/, '').replace(/[^\/]$/, '$&/')); // trailing-slash canonical
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:image" content="${absUrl('/og-image.png')}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="/favicon.ico" sizes="16x16 32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<script>if(!/\\.workers\\.dev$/.test(location.hostname)){var d=document,s=d.createElement('script');s.defer=true;s.setAttribute('data-domain','${SITE.domain}');s.src='https://plausible.shipsolo.io/js/script.js';d.head.appendChild(s);}</script>`;
}

function gtag() {
  if (!GA_ID) return '';
  // Preview hosts (workers.dev) must not pollute GA4 data; only production origins report.
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());if(!/\\.workers\\.dev$/.test(location.hostname)){gtag('config','${GA_ID}',{anonymize_ip:true});}</script>`;
}

// 统计收尾：Microsoft Clarity + Google Tag Manager — 每个生产页面 <head> 注入。
// id 仅来自 site.config.js（构建时可用环境变量覆盖），白名单格式校验后才内插；
// 不使用任何其他不可信输入。GA4(gtag)/Plausible 的注入逻辑保持不变；Cloudflare
// beacon 已恢复 vendor beacon.min.js（document.createElement 注入），实现见下方 cfBeaconTag。
const CLARITY_ID = process.env.CLARITY_PROJECT_ID || SITE.clarityProjectId || '';
const GTM_ID = process.env.GTM_CONTAINER_ID || SITE.gtmContainerId || '';
const CLARITY_ID_RE = /^[a-z0-9]{6,20}$/i;   // Clarity project id: 字母数字
const GTM_ID_RE = /^GTM-[A-Z0-9]{4,12}$/;    // GTM container id: GTM-XXXXXXX
function clarityTag() {
  if (!CLARITY_ID || !CLARITY_ID_RE.test(CLARITY_ID)) return '';
  return `<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");</script>`;
}
function gtmTag() {
  if (!GTM_ID || !GTM_ID_RE.test(GTM_ID)) return '';
  return `<script>window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}" crossorigin="anonymous"></script>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
}
function analyticsTagsExtra() {
  return clarityTag() + '\n' + gtmTag();
}

// cf-beacon-vendor（change「补装 Cloudflare Web Analytics beacon（正式站）」）：恢复 vendor
// beacon 渲染，并按 Change 验收改为 document.createElement("script") 注入 —— 构建产物里
// 是一段 <script> 引导代码：workers.dev 预览主机跳过（与 baseHead 的 Plausible 注入同一
// 门槛），其余主机解析时即创建
// <script src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": …}'>
// 挂到 <head>，RUM 上报由 beacon.min.js 自行完成。CSP 放行已就位：
// functions/api/_middleware.js 的 ensureAnalyticsCsp 向 script-src 追加
// static.cloudflareinsights.com、向 connect-src 追加 cloudflareinsights.com，vendor 的
// 跨域 POST 不再被 CORS 拦（chg_75524c9d 当初改第一方发送器的原因已消除）。第一方
// /cdn-cgi/rum 发送器随之移除：与 vendor beacon 并存会把每次页面浏览计两次，且该端点
// 本就 404（notes 在档）；与 src/analytics/analytics.js 的 cf-beacon-restored 决策一致。
// data-cf-beacon 由 createElement 注入的 script 元素携带（DOM 可查 script[data-cf-beacon]）；
// 构建产物静态文本含 beacon.min.js 与 data-cf-beacon token，满足 grep 断言。
// Pinned token on purpose（与 components/AnalyticsTags.tsx 同源同值）：token 取自
// lib/site-config.json 的 analyticsTags.cloudflare；轮换时两处同步。
const CF_BEACON_TOKEN = 'fadbdceee84a4c308c80ef20fdd43e0d';
const CF_BEACON_INLINE = `if(!/\\.workers\\.dev$/.test(location.hostname)){var d=document,s=d.createElement("script");s.defer=true;s.setAttribute("data-cf-beacon",'${JSON.stringify({ token: CF_BEACON_TOKEN })}');s.src="https://static.cloudflareinsights.com/beacon.min.js";d.head.appendChild(s);}`;
function cfBeaconTag() {
  return `<script>${CF_BEACON_INLINE}</script>`;
}

// R17 (t_58e67ca1): breadcrumb, one line directly under the nav, nothing between.
// .full = complete 3-layer string (desktop); .back = `‹ group` return link (≤640px).
// parts = [[label, href|null], ...] — null marks the trailing current page (plain
// text). Two-layer pages pass [Home, current]; the current tail is always the
// last entry. JSON-LD BreadcrumbList is generated independently (C1: untouched).
function crumbR17(parts) {
  const full = parts.map(([label, href], i) =>
    i === parts.length - 1 || !href ? esc(label) : `<a href="${href}">${esc(label)}</a>`).join(' › ');
  const back = parts[parts.length - 2]; // direct parent
  return `<div class="wrap"><nav class="crumb r17" aria-label="Breadcrumb">
  <span class="full">${full}</span>
  <a class="back" href="${back[1]}"><span class="arr" aria-hidden="true">‹</span> ${esc(back[0])}</a>
</nav></div>`;
}
// hero one-line notice (12px, NOT a banner) — short form of the disclosure,
// moying §1.5 O5; owner mock nav-mock.html shows it under the h1 line.
const heroNotice = faqHref => `<p class="notice">Font preview only — not a tattoo stencil. <a href="${faqHref}">See FAQ</a> for what to bring your artist.</p>`;

function header() {
  // R17: deep-ink shell (#1a1713) + two .ngrp button dropdowns (8/5 items, links
  // identical to R15.6 — zero href changes) + Size Chart / Copy &amp; Paste top-level
  // + icon-only hamburger (owner mock nav-mock-mobile.html: ☰→✕, no text label).
  const lettering = [
    ['cursive-tattoo-lettering', 'Cursive'], ['calligraphy-tattoo-lettering', 'Calligraphy'],
    ['old-english-tattoo-lettering', 'Old&nbsp;English'], ['fine-line-tattoo-lettering', 'Fine&nbsp;Line'],
    ['chicano-tattoo-lettering', 'Chicano'], ['celtic-tattoo-lettering', 'Celtic'],
    ['numbers-tattoo-lettering', 'Numbers'], ['tribal-tattoo-lettering', 'Tribal'],
  ];
  const systems = [ // R27 N1 (t_74caf335): +Korean, +Greek (7 links, order per 内链合同)
    ['chinese-tattoo-generator', 'Chinese'], ['kanji-tattoo-generator', 'Kanji'],
    ['korean-tattoo-generator', 'Korean'], ['greek-tattoo-generator', 'Greek'],
    ['arabic-tattoo-generator', 'Arabic'], ['viking-tattoo-generator', 'Viking'],
    ['ambigram-tattoo-generator', 'Ambigram'],
  ];
  const menu = items => `<div class="grpmenu">\n${items.map(([s, l]) => `        <a href="/${s}/">${l}</a>`).join('\n')}\n      </div>`;
  return `<header class="site r17">
  <div class="site-inner">
    <a class="wordmark" href="/" style="text-decoration:none">Tattoo&nbsp;Lettering&nbsp;<em>${esc(SITE.brandEm)}</em></a>
    <button class="navgbtn" type="button" aria-expanded="false" aria-controls="navmain" aria-label="Open menu">
      <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    <nav class="main" id="navmain" aria-label="Styles">
      <div class="ngrp">
        <button class="grpbtn" type="button" aria-expanded="false" aria-haspopup="true">Lettering&nbsp;Styles <span class="caret" aria-hidden="true"></span></button>
    ${menu(lettering)}
      </div>
      <div class="ngrp">
        <button class="grpbtn" type="button" aria-expanded="false" aria-haspopup="true">Writing&nbsp;Systems <span class="caret" aria-hidden="true"></span></button>
    ${menu(systems)}
      </div>
      <a href="/tattoo-size-chart/">Size&nbsp;Chart</a>
      <a href="/tattoo-font-generator-copy-and-paste/">Copy&nbsp;&amp;&nbsp;Paste</a>
    </nav>
  </div>
</header>`;
}

function footer() {
  // R17: 'See FAQ' link target — home page points at its own #faq (single-page
  // anchor), subpages point at their local #faq section (same rule as the old
  // top banner). Home's footer is also emitted from this function.
  const faqHref = footer._isHome ? '/#faq' : '#faq';
  // R18 (t_44b1dba5): waitlist 需求信号入口 —— 与 tool 弹层同一套 feature ID
  // （data-feature 透传 → /api/waitlist feature 字段），B2 photo_mockup 意向
  // 按钮在此上线（PRD v1.3.1 §B2 信号机制，零价格/零时间承诺）。
  const wlSignals = `<div class="footcols" style="margin-top:var(--sp-3)">
    <div><h4>Coming Soon — Tell Us What You Need</h4><ul>
      <li><a href="#" data-cta="waitlist" data-feature="true_size_svg">True-size SVG (print scale)</a></li>
      <li><a href="#" data-cta="waitlist" data-feature="stencil_outline">Stencil outline</a></li>
      <li><a href="#" data-cta="waitlist" data-feature="mirror_transfer">Mirror-image transfer sheet</a></li>
      <li><a href="#" data-cta="waitlist" data-feature="hi_res">High-res, no watermark</a></li>
      <li><a href="#" data-cta="waitlist" data-feature="photo_mockup">On-skin photo preview</a></li></ul></div>
  </div>`;
  return `<footer class="site">
  <div class="footcols">
    <div><h4>Support</h4><ul>
      <li><a href="/contact/">Contact</a></li>
      <li><a href="/about/">About</a></li></ul></div>
    <div><h4>Guides</h4><ul>
      <li><a href="/cursive-tattoo-lettering/">Cursive Tattoo Lettering</a></li>
      <li><a href="/calligraphy-tattoo-lettering/">Calligraphy Tattoo Lettering</a></li>
      <li><a href="/old-english-tattoo-lettering/">Old English Tattoo Lettering</a></li>
      <li><a href="/fine-line-tattoo-lettering/">Fine Line Tattoo Lettering</a></li>
      <li><a href="/chicano-tattoo-lettering/">Chicano Tattoo Lettering</a></li></ul></div>
    <!-- R16.2 (moying mockup footer, owner-approved batch-2 nav change): the two
         decision-layer hubs join the footer Guides column so every surface (nav /
         crumbs / footer / sitemap / home anchors) points at the real URLs. -->
    <div><h4>Guides</h4><ul>
      <li><a href="/tattoo-size-chart/">Tattoo Size Chart</a></li>
      <li><a href="/lettering-styles/">Lettering Styles</a></li>
      <li><a href="/writing-systems/">Writing Systems</a></li>
      <li><a href="/tattoo-design-generator/">Tattoo Design Generator</a></li>
      <li><a href="/tattoo-design-font-generator/">Tattoo Design Font Generator</a></li></ul></div>
    <div><h4>Legal</h4><ul>
      <li><a href="/privacy/">Privacy Policy</a></li>
      <li><a href="/terms/">Terms of Service</a></li></ul></div>
  </div>
  <!-- R17: full disclose banner text relocated here (banner removed from top, t_58e67ca1) -->
  <div class="wrap"><div class="fdisc">
    <span class="vk">Disclosure</span>
    What you see here is a font preview — not a tattoo stencil. <a href="${faqHref}">See FAQ</a> for what to bring your artist.
  </div></div>
  <div class="footnote">${C.FOOTNOTE}</div>
  ${wlSignals}
</footer>`;
}

// SSR'd preview card grid (server output; hydrated by tool.js)
// R23a: opts.license → per-card data-license attr (Special Elite / Homemade Apple
// are Apache-2.0 — the tool.js style modal must never label them OFL).
// opts.inject = { at, html } splices a non-card block (numbers-page roman
// converter entry) into the grid at the romanyear card's old position.
function cardGrid(fonts, example = EXAMPLE, opts = {}) {
  // R15: per-cat example text for culture cats on the home grid (first paint shows
  // 勇气 / 武士道 / سلام / runes, not Maria — matches what tool.js renders after load).
  const CAT_EXAMPLES = { chinese: '勇气', kanji: '武士道', arabic: 'سلام', viking: 'rune', ambigram: 'MASON', tribal: 'Maria' };
  const cards = fonts.map(f => {
    // R15: culture cards render per-cat samples (CJK big / RTL / runes), and rune
    // cards SSR the real transliteration — same logic as the culture pages.
    const base = (f.cat && CAT_EXAMPLES[f.cat]) || example;
    const sample = f.runeMap && RUNE_MAPS[f.runeMap] ? toRunes(base, RUNE_MAPS[f.runeMap]) : base;
    const cls = f.sampleClass ? ` ${f.sampleClass}` : '';
    const weight = f.weight ? `font-weight:${f.weight};` : '';
    const dir = f.sampleClass === 'rtl' ? 'direction:rtl;unicode-bidi:isolate;' : '';
    const lic = opts.license && f.license ? ` data-license="${f.license}"` : '';
    return `<div class="card" data-cat="${f.cat}" data-font-id="${f.id}" data-family="${esc(f.family)}" data-name="${esc(f.name)}"${lic}${f.runeMap ? ` data-rune-map="${f.runeMap}"` : ''}>
  <div class="samp${cls}" style="font-family:${esc(f.family)};${weight}${dir}font-size:${f.sampleClass ? '40px' : ''}">${esc(sample)}</div>
  <div class="meta"><span class="name">${esc(f.name)}</span>
    <span class="acts"><button class="mini copy" type="button">Copy</button>
    <button class="mini zoom" type="button" aria-label="Zoom in to preview">⤢ Zoom</button></span></div>
</div>`;
  });
  if (opts.inject) cards.splice(Math.max(0, Math.min(opts.inject.at, cards.length)), 0, opts.inject.html);
  return `<div class="grid">${cards.join('\n')}</div>`;
}

// R13.11: chips only render categories that exist on THIS page (style pages ship
// a single cat, so a full chip row there = guaranteed empty grid + blank page).
// Home/all-fonts pages pass cats=null → full CATEGORIES set (unchanged).
function chips(preset = 'All', cats = null) {
  const list = cats
    ? CATEGORIES.filter(c => c === 'All' || cats.includes(c.toLowerCase()))
    : CATEGORIES;
  // R13.13: on style pages (preset != 'All' → not the home/all-fonts view) append the
  // 'All styles →' link to the chip row as a full-site escape hatch (href '/').
  // Class chip-link, not chip — it must not join the filter/aria-pressed behavior
  // tool.js binds to .chip buttons. Home renders toolBlock with preset='All' and
  // copy-paste has no chips, so both stay untouched.
  const allStyles = preset !== 'All' && cats
    ? '\n<a class="chip-link" href="/">All styles →</a>'
    : '';
  return `<div class="chips" role="group" aria-label="Filter styles">
${list.map(c => `<button class="chip" aria-pressed="${c === preset ? 'true' : 'false'}" type="button" data-cat="${c.toLowerCase()}">${c}</button>`).join('\n')}${allStyles}
</div>`;
}

// R15.6 (moshuai t_8c455f9d scope update, owner-approved): two titled groups with
// breadcrumb-closing anchors — 'Lettering Styles' (id=lettering-styles, All first,
// incl. Tribal per owner-approved regroup) + 'Writing Systems' (id=writing-systems,
// 5 entries, no Tribal). Group titles are text (.glabel), never controls; tool.js
// binds nothing to them. Tribal stays a filterable cat everywhere — only its group
// assignment changed (filter behavior is cat-based, unaffected by grouping).
const WRITING_CATS = ['chinese', 'kanji', 'korean', 'arabic', 'greek', 'viking', 'ambigram'];
function chipsGrouped() {
  const btn = (c, pressed = false) => `<button class="chip" aria-pressed="${pressed}" type="button" data-cat="${c.toLowerCase()}">${c}</button>`;
  const lettering = [...new Set([...CATEGORIES.filter(c => c !== 'All' && !WRITING_CATS.includes(c.toLowerCase())), 'Tribal'])];
  return `<div class="chips-row" id="lettering-styles"><span class="glabel">Lettering Styles</span>
<div class="chips" role="group" aria-label="Lettering styles">
${btn('All', true)}
${lettering.map(c => btn(c)).join('\n')}
</div></div>
<div class="chips-row" id="writing-systems"><span class="glabel">Writing Systems</span>
<div class="chips" role="group" aria-label="Writing systems">
${['Chinese', 'Kanji', 'Arabic', 'Viking', 'Ambigram'].map(c => btn(c)).join('\n')}
</div></div>`;
}

// R15: culture-page chips (mockup labels, not CATEGORIES).
// Each chip is {label, cat} — cat MUST match a card cat (dead filters forbidden).
// Arabic: mockup chips Diwani/Thuluth dropped (no OFL Diwani/Thuluth fonts shipped);
// the traditions stay in the prose/FAQ, chips cover only renderable styles.
function cultureChips(page) {
  const toCat = c => (typeof c === 'string' ? c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : c.cat);
  const toLabel = c => (typeof c === 'string' ? c : c.label);
  return `<div class="chips" role="group" aria-label="Filter styles">
${page.chips.map((c, i) => `<button class="chip" aria-pressed="${i === 0 ? 'true' : 'false'}" type="button" data-cat="${toCat(c)}">${toLabel(c)}</button>`).join('\n')}
<a class="chip-link" href="/">All styles →</a>
</div>`;
}

// R13.11: empty-state safety net — hidden by default, unhidden by tool.js when a
// filter leaves 0 visible cards. Copy per 墨帅 spec: friendly, non-blank, links home.
function emptyState() {
  return `<div class="empty" id="grid-empty" hidden>No fonts in this style on this page — <a href="/">browse all styles</a></div>`;
}

function toolBlock({ fonts, preset, adslot = true, example = EXAMPLE, inject = null, license = false, presetChips = null, azLink = false }) {
  // R13.11: pass the cats present in `fonts` so chips render only this page's cats
  const cats = [...new Set(fonts.map(f => f.cat))];
  // R23a: preset chips (typewriter/graffiti/handwriting pages) — sample-text
  // shortcuts, NOT category filters. Rendered as plain buttons outside .chips so
  // tool.js's cat-filter binding ignores them; src/r23.js fills #txt and re-renders.
  const tryRow = presetChips ? `\n  <div class="chips preset-chips" role="group" aria-label="Try sample text">\n${presetChips.map(([label, sample]) => `  <button class="chip preset-chip" type="button" data-preset="${esc(sample)}">${esc(label)}</button>`).join('\n')}\n  </div>` : '';
  // R23a: 'View the full A–Z alphabet' escape link on the 7 original style pages
  // (moyin-r22-outlines §3 入链清单). chip-link family styling, not a filter chip.
  const az = azLink ? `\n  <a class="chip-link" href="/tattoo-lettering-alphabet/">View the full A–Z alphabet</a>` : '';
  return `<div class="tool">
  <div class="inputrow">
    <input type="text" id="txt" placeholder="Your name or phrase…" maxlength="30" aria-label="Your text" autocomplete="off">
    <span class="helper" style="margin:0;align-self:center">Try your name, a date, or a short quote.</span>
  </div>
  ${chips(preset, cats)}${tryRow}
  ${cardGrid(fonts, example, { inject, license })}
  ${emptyState()}${az}
  ${adslot ? '<div class="adslot" aria-hidden="true"></div>' : '' }
</div>`;
}
// R13.10: ad slot placeholder div kept in DOM for future ad units (R4.5 decision 7 — reserved, NOT implemented).
// Dev copy 'Ad slot — reserved · not implemented (P0)' removed from user-facing HTML (boss 2026-10-10).
// Visually hidden via .adslot{display:none} appended to css below.
// RESTORE when ads ship: remove the display:none override, put the ad unit markup inside this div.

function faqBlock(faq, withSchema = false) {
  // R25c: answers go through escProse (escape-then-allowlist) instead of esc —
  // internal links in authored answers must render (fixes a latent R23a bug where
  // FAQ links on style pages showed as literal markup; also enables viking R6).
  const items = faq.map((f, i) => `<details><summary><span class="q">Q${i + 1}</span>${esc(f.q)}</summary><div class="a">${escProse(f.a)}</div></details>`).join('\n');
  const schema = withSchema ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  })}</script>` : '';
  return `<section id="faq"><div class="wrap"><div class="faq">
<h2>Frequently asked questions</h2>
${items}
</div></div>${schema}</section>`;
}

function ladderBlock() {
  return `<section>
  <div class="wrap">
    <h2>Free files now. Print-ready files for your artist.</h2>
    <div class="ladder">
      <div class="tier free">
        <h3>Free, no sign-up</h3>
        <ul>
          <li>Copy the styled text <span class="badge free">Free</span></li>
          <li>Transparent PNG download <span class="badge free">Free</span></li>
          <li>Screen-size SVG, no watermark <span class="badge free">Free</span></li>
        </ul>
        <a class="cta ghost" href="#tool">Copy or download now</a>
      </div>
      <div class="tier pro">
        <h3>Print-ready for your artist</h3>
        <ul>
          <li>True-size SVG (real print scale) <span class="badge soon">Coming soon</span></li>
          <li>Stencil outline <span class="badge soon">Coming soon</span></li>
          <li>Mirror-image transfer sheet <span class="badge soon">Coming soon</span></li>
          <li>High-res, no watermark <span class="badge soon">Coming soon</span></li>
        </ul>
        <a class="cta red" href="#" data-cta="waitlist" data-source="ladder">Get print-ready files — join the waitlist</a>
        <p class="note">Be first when it launches. Launch offer: one free export with a free account. Email only, no spam.<br>
        Files are for personal use with your tattoo artist. Font licensing varies by style — see FAQ.</p>
      </div>
    </div>
  </div>
</section>`;
}

function finalCta() {
  return `<div class="finalcta">
  <div class="wrap">
    <h2>Try your name in 20+ tattoo lettering styles</h2>
    <a href="#tool">Start with your name</a>
  </div>
</div>`;
}

function page(html) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${html.head}
${cfBeaconTag()}
${analyticsTagsExtra()}
<style>${css}</style>
</head>
<body>
${html.body}
</body>
</html>`;
}

// ---------- schemas ----------
function faqSchemaJson(faq) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
function webAppSchema(h1, path) {
  return {
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: h1, url: absUrl(path), applicationCategory: 'DesignApplication', operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  };
}
function breadcrumbSchema(label, slug, group, anchor) {
  // R15.5: middle group layer is optional — style/culture pages pass it
  // (Home › Lettering/Writing systems › ×, matching home chips groups);
  // pages outside the group taxonomy (copy-and-paste) keep the flat 2-item list.
  // R16.2: the middle layer now points at the REAL aggregate hub URL
  // (/lettering-styles/, /writing-systems/) instead of the home /#anchor —
  // moyin §6.1 26-point retarget, HTML crumb and JSON-LD changed in lockstep.
  const items = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: absUrl('/') },
  ];
  if (group) items.push({ '@type': 'ListItem', position: 2, name: group, item: absUrl('/' + anchor + '/') });
  // R13.6: use the page's real slug (numbers page is /numbers-tattoo-lettering/, not the label-derived path)
  items.push({ '@type': 'ListItem', position: items.length + 1, name: label, item: absUrl('/' + (slug || (label.toLowerCase().replace(/ /g, '-') + '-tattoo-lettering')) + '/') });
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}
const schemaTag = obj => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;

// ---------- pages ----------
const written = [];

function write(path, content) {
  const fp = join(DIST, path);
  mkdirSync(dirname(fp), { recursive: true });
  writeFileSync(fp, content);
  written.push(path);
}

// ===== 1. home =====
{
  const path = '/index.html';
  footer._isHome = true; // R17: home footer fdisc links /#faq (own-page anchor)
  const schemas = [
    webAppSchema('Tattoo Lettering Generator', '/'),
    faqSchemaJson(C.FAQ_FULL),
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.brand, url: absUrl('/') },
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Lettering Styles', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>Tattoo Lettering Generator</h1>
    <p class="sub">Type your name or phrase. Preview it in 20+ tattoo lettering styles. Free to copy and download.</p>
    ${heroNotice('/#faq')}
    <div class="tool">
  <div class="inputrow">
    <input type="text" id="txt" placeholder="Your name or phrase…" maxlength="30" aria-label="Your text" autocomplete="off">
    <span class="helper" style="margin:0;align-self:center">Try your name, a date, or a short quote.</span>
  </div>
  ${chipsGrouped()}
  <!-- R27 (t_74caf335) moyin-r27 §0.5: korean/greek 不进首页风格矩阵 — chips 与卡片都不加 -->
  ${cardGrid(FONTS.filter(f => f.cat !== 'korean' && f.cat !== 'greek'))}
  ${emptyState()}
  <div class="adslot" aria-hidden="true"></div>
</div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Also a tattoo font generator, text generator, and lettering maker</h2>
    <p class="lede">One tool, several names — people search for a tattoo font generator, a tattoo text generator, or a lettering tattoo fonts maker. Same tool, same 20+ styles, all free to preview.</p>
    <p class="lede">Want a full design mock instead of lettering alone? The <a href="/tattoo-design-generator/"><b>tattoo design generator</b></a> renders your text on a canvas with ink, background and PNG/SVG export — and the <a href="/tattoo-design-font-generator/"><b>tattoo design font generator guide</b></a> walks through choosing the right font for your placement.</p>
    <p class="lede">Taking the look to your profiles instead? The <a href="/aesthetic-font-generator/"><b>aesthetic font generator</b></a> turns any text into vaporwave and script Unicode styles you can copy and paste, and the <a href="/aesthetic-bio-maker/"><b>aesthetic bio maker</b></a> builds a finished bio from templates, symbols and font styles.</p>
    <div class="adslot" aria-hidden="true"></div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Pick a lettering family</h2>
    <p class="lede">Every style page runs the same tool, preset to that family.</p>
    <div class="styles">
      <a class="stylecard" href="/cursive-tattoo-lettering/" title="Cursive tattoo lettering">
        <div class="swash">Cursive</div><div class="nm">Cursive</div>
        <p>Flowing, personal, the most-asked-for name script.</p></a>
      <a class="stylecard" href="/calligraphy-tattoo-lettering/" title="Calligraphy tattoo lettering">
        <div class="swash">Calligraphy</div><div class="nm">Calligraphy</div>
        <p>Formal strokes for quotes and memorials.</p></a>
      <a class="stylecard" href="/old-english-tattoo-lettering/" title="Old English tattoo lettering">
        <div class="swash">Old English</div><div class="nm">Old English</div>
        <p>Heavy blackletter for bold statements.</p></a>
      <a class="stylecard" href="/fine-line-tattoo-lettering/" title="Fine line tattoo lettering">
        <div class="swash">Fine Line</div><div class="nm">Fine Line</div>
        <p>Thin, minimal single-needle look.</p></a>
      <a class="stylecard" href="/chicano-tattoo-lettering/" title="Chicano tattoo lettering">
        <div class="swash">Chicano</div><div class="nm">Chicano</div>
        <p>Bold script with West Coast roots.</p></a>
      <a class="stylecard" href="/celtic-tattoo-lettering/" title="Celtic tattoo lettering">
        <div class="swash">Celtic</div><div class="nm">Celtic</div>
        <p>Uncial letterforms with Irish roots.</p></a>
      <a class="stylecard" href="/numbers-tattoo-lettering/" title="Tattoo numbers">
        <div class="swash">Numbers</div><div class="nm">Numbers</div>
        <p>Fonts for dates, years and numerals.</p></a>
      <a class="stylecard" href="/typewriter-tattoo-lettering/" title="Typewriter tattoo lettering">
        <div class="swash">Typewriter</div><div class="nm">Typewriter</div>
        <p>Monospaced, vintage, literary — dates that line up.</p></a>
      <a class="stylecard" href="/graffiti-tattoo-lettering/" title="Graffiti tattoo lettering">
        <div class="swash">Graffiti</div><div class="nm">Graffiti</div>
        <p>Tag, bubble and wildstyle energy, built big.</p></a>
      <a class="stylecard" href="/handwriting-tattoo-lettering/" title="Handwriting tattoo lettering">
        <div class="swash">Handwriting</div><div class="nm">Handwriting</div>
        <p>Everyday personal writing — or a loved one's real hand.</p></a>
      <a class="stylecard" href="/tribal-tattoo-lettering/" title="Tribal tattoo lettering">
        <div class="swash">Tribal</div><div class="nm">Tribal</div>
        <p>Bold Polynesian-inspired lettering for names.</p></a>
      <a class="stylecard" href="/tattoo-lettering-alphabet/" title="Tattoo lettering alphabet">
        <div class="swash">A–Z</div><div class="nm">Alphabet</div>
        <p>Every letter A to Z in 20+ styles, side by side.</p></a>
    </div>
    <!-- R16.2 (moyin §6.1): home matrix sections get the "All … →" link to the
         real aggregate hubs (moying sechead+viewall component). -->
    <p style="margin-top:14px"><a class="viewall" href="/lettering-styles/">All lettering styles →</a></p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Writing systems and traditions</h2>
    <p class="lede">Chinese, kanji, Arabic, runes, ambigrams, Morse code, tribal — each with its own dedicated generator.</p>
    <div class="styles">
      <a class="stylecard" href="/chinese-tattoo-generator/" title="Chinese tattoo generator">
        <div class="swash">勇</div><div class="nm">Chinese</div>
        <p>Hanzi font styles — verified text in, beautiful render out.</p></a>
      <a class="stylecard" href="/kanji-tattoo-generator/" title="Kanji tattoo generator">
        <div class="swash">武士道</div><div class="nm">Kanji</div>
        <p>Japanese calligraphy forms for verified kanji.</p></a>
      <a class="stylecard" href="/arabic-tattoo-generator/" title="Arabic tattoo generator">
        <div class="swash rtl" style="direction:rtl">سلام</div><div class="nm">Arabic</div>
        <p>Right-to-left calligraphy — naskh, kufi and more.</p></a>
      <a class="stylecard" href="/viking-tattoo-generator/" title="Viking tattoo generator">
        <div class="swash" style="font-family:'Noto Sans Runic',serif">ᚱᚢᚾᛖ</div><div class="nm">Viking</div>
        <p>Your name in Elder Futhark runes — mapping, not translation.</p></a>
      <a class="stylecard" href="/ambigram-tattoo-generator/" title="Ambigram tattoo generator">
        <div class="swash" style="transform:rotate(180deg)">MASON</div><div class="nm">Ambigram</div>
        <p>Two names, one design — reads both ways.</p></a>
      <a class="stylecard" href="/morse-code-tattoo-generator/" title="Morse code tattoo generator">
        <div class="swash" style="font-family:var(--font-mono);letter-spacing:.12em">•–•</div><div class="nm">Morse Code</div>
        <p>Names and dates as dots and dashes — quiet, coded ink.</p></a>
    </div>
    <p style="margin-top:14px"><a class="viewall" href="/writing-systems/">All writing systems →</a></p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Which lettering style fits your tattoo?</h2>
    <p class="lede">The five classic families, side by side.</p>
    <div class="tablewrap">
    <table>
      <tr><th>Style</th><th>Strokes</th><th>Works best for</th><th>Common uses</th></tr>
      <tr><td><span class="ex">Cursive</span></td><td>Flowing, connected, rounded</td><td>Names, dates, short phrases</td><td>Forearm &amp; ribcage scripts</td></tr>
      <tr><td><span class="ex">Calligraphy</span></td><td>Formal, weighted strokes, flourishes</td><td>Quotes, memorials</td><td>Chest pieces, longer text</td></tr>
      <tr><td><span class="ex">Old English</span></td><td>Heavy blackletter, dense</td><td>Bold single words</td><td>Neck, stomach, back lettering</td></tr>
      <tr><td><span class="ex">Fine Line</span></td><td>Thin, minimal, single-needle</td><td>Small names &amp; dates</td><td>Wrist, finger, behind-ear</td></tr>
      <tr><td><span class="ex">Chicano</span></td><td>Bold script, strong shadows</td><td>Names, homage phrases</td><td>Script across chest &amp; arm</td></tr>
    </table>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">
      <li><strong>Type your text</strong> — your name, a word, a date.</li>
      <li><strong>Browse 20+ styles</strong> — live preview updates as you type.</li>
      <li><strong>Copy or download</strong> — free text copy and transparent PNG; print-ready files for your artist.</li>
    </ol>
  </div>
</section>
${ladderBlock()}
${faqBlock(C.FAQ_FULL)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(path, page({
    head: baseHead({
      title: 'Tattoo Lettering Generator – Free Font Styles for Names',
      meta: 'Type your name or phrase and preview it in 20+ tattoo lettering styles — cursive, Old English, Chicano and more. Free to copy and download, no sign-up.',
      path: '/',
    }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== 2-6. style pages =====
// R23a (moyin-r22-outlines §1/§2/§5): typewriter + graffiti ride the same
// template; handwriting is a hybrid page custom-built further down (s.custom).
// The 7 ORIGINAL style pages get the 'View the full A–Z alphabet' link (§3 入链
// 清单); the 3 new R23 pages do not — they anchor the new cluster instead.
const R23_AZ_STYLES = ['cursive-tattoo-lettering', 'calligraphy-tattoo-lettering', 'old-english-tattoo-lettering', 'fine-line-tattoo-lettering', 'chicano-tattoo-lettering', 'celtic-tattoo-lettering', 'numbers-tattoo-lettering'];

// R23a: roman numeral date converter (numbers page, anchor #roman-numeral-dates).
// Pure functions shared by this SSR pass; src/r23.js re-implements the same
// mapping client-side for live input (single source of truth = the standard
// Roman set — converter maps, user verifies; copy §5.1 口径).
const ROMAN_DEFAULT_DATE = { m: 6, d: 21, y: 1998 };
function toRoman(n) {
  if (!Number.isInteger(n) || n <= 0 || n > 3999) return '';
  const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of table) while (n >= v) { out += s; n -= v; }
  return out;
}
function romanLayouts({ m, d, y }) {
  const M = toRoman(m), D = toRoman(d), Y = toRoman(y);
  const full = [M, D, Y].filter(Boolean);
  const count = s => (s.match(/[MDCLXVI]/gi) || []).length;
  return [
    ['Full date with separators', full.join(' · ')],
    ['Year only', Y],
    ['Stacked lines', full.join('\n')],
    ['Compact single line', full.join('')],
    ['Dotted numerals', full.join('.')],
    ['Day · month · year (EU order)', [D, M, Y].filter(Boolean).join(' · ')],
  ].map(([label, val]) => ({ label, val, count: count(val) }));
}
// grid-slot replacement for the old romanyear preset card (same position, not a 7th card)
function romanCardEntry() {
  const year = toRoman(ROMAN_DEFAULT_DATE.y);
  return `<div class="rn-card" id="rnCard">
  <div class="rn-label">Roman — date converter</div>
  <input type="text" id="rnDate" placeholder="e.g. 6/21/1998" maxlength="24" aria-label="Date to convert to Roman numerals" autocomplete="off">
  <div class="samp rn-out" id="rnOut" style="font-family:'Cinzel Decorative',serif">${esc(year)}</div>
  <div class="meta"><span class="name">Roman date</span>
    <span class="acts"><button class="mini" id="rnCopy" type="button">Copy</button>
    <a class="mini rn-more" href="#roman-numeral-dates">6 layouts ↓</a></span></div>
</div>`;
}
// the in-section converter widget (6 layouts, SSR'd for the default date)
function romanWidget() {
  const rows = romanLayouts(ROMAN_DEFAULT_DATE).map(l => `      <div class="rn-row"><span class="rn-lbl">${esc(l.label)}</span><span class="rn-val" style="font-family:'Cinzel Decorative',serif">${esc(l.val)}</span><span class="rn-n">${l.count} letters</span><button class="mini rn-rowcopy" type="button" data-copy="${esc(l.val)}">Copy</button></div>`).join('\n');
  return `<div class="rn-conv" id="rnConv">
    <div class="rn-input"><label class="rn-lbl2" for="rnDate2">Enter a date</label><input type="text" id="rnDate2" placeholder="e.g. 6/21/1998" maxlength="24" aria-label="Date to convert to Roman numerals" autocomplete="off"><span class="helper">Month/day/year — the converter does the mapping; you confirm it.</span></div>
    <div class="rn-rows">
${rows}
    </div>
  </div>`;
}
// R23a section renderer: optional anchor id, multi-paragraph p (\n\n split),
// component injection after the first paragraph (roman converter / A–Z pair
// grid / morse mapping table), visible ol steps (handwriting HowTo — schema is
// emitted separately in lockstep; empty h = no H3, closing paragraph only).
function renderSections(sections) {
  return sections.map(sec => {
    const id = sec.anchor ? ` id="${sec.anchor}"` : '';
    const h = sec.h ? `      <h3${id}>${esc(sec.h)}</h3>\n` : (id ? `      <div${id}></div>\n` : '');
    const paras = escProse(sec.p).split(/\n\n+/);
    const mid = sec.roman ? '\n      ' + romanWidget() : sec.pairs ? '\n      ' + azPairsGrid() : sec.morseTable ? '\n      ' + morseTableGrid() : '';
    const rest = paras.slice(1).map(t => `      <p>${t}</p>`).join('\n');
    const steps = sec.steps ? `\n      <ol class="steps">${sec.steps.map(([t, d]) => `<li>${t ? `<strong>${esc(t)}</strong> ` : ''}${esc(d)}</li>`).join('')}` + '</ol>' : '';
    return h + `      <p>${paras[0]}</p>${mid}${rest ? '\n' + rest : ''}${steps}`;
  }).join('\n');
}
// R23a: easily-confused letter pairs — real rendered glyphs in three engines
// (mobi §3.3). Grid, not prose: what you compare is what the artist starts from.
function azPairsGrid() {
  const PAIRS = ['I J', 'n u', 'u v'];
  const ENGINES = [['Script', "'Great Vibes',cursive"], ['Blackletter', "'UnifrakturMaguntia',serif"], ['Handwriting', "'Caveat',cursive"]];
  const head = `      <div class="az-pairrow az-pairhead"><span class="az-pl">Pair</span>${ENGINES.map(([n]) => `<span>${n}</span>`).join('')}</div>`;
  const rows = PAIRS.map(p => `      <div class="az-pairrow"><span class="az-pl">${p}</span>${ENGINES.map(([, f]) => `<span style="font-family:${f}">${p}</span>`).join('')}</div>`).join('\n');
  return `<div class="az-pairs">\n${head}\n${rows}\n      </div>`;
}
// R23a: morse mapping table (A–Z + 0–9) — same MORSE table the SSR encoder and
// src/r23.js use; the visible table IS the verification surface (mobi §6.4).
const MORSE = { A: '•–', B: '–•••', C: '–•–•', D: '–••', E: '•', F: '••–•', G: '––•', H: '••••', I: '••', J: '•–––', K: '–•–', L: '•–••', M: '––', N: '–•', O: '–––', P: '•––•', Q: '––•–', R: '•–•', S: '•••', T: '–', U: '••–', V: '•••–', W: '•––', X: '–••–', Y: '–•––', Z: '––••', 0: '–––––', 1: '•––––', 2: '••–––', 3: '•••––', 4: '•••–', 5: '•••••', 6: '–••••', 7: '––•••', 8: '–––••', 9: '––––•' };
function morseTableGrid() {
  return `<div class="morsetable">\n${Object.entries(MORSE).map(([ch, code]) => `      <div class="morsecell"><b>${ch}</b><span>${code}</span></div>`).join('\n')}\n      </div>`;
}
for (const s of C.STYLES) {
  if (s.custom) continue; // R23a: hybrid pages built bespoke below
  const faq = C.FAQ_BY_STYLE[s.slug];
  let fonts = FONTS.filter(f => f.cat === s.preset);
  let inject = null;
  // R23a numbers page: romanyear preset card upgrades into the date-converter
  // entry at the SAME grid slot (no 7th card — outline §5 工具区口径).
  if (s.roman) {
    const at = fonts.findIndex(f => f.id === 'romanyear');
    fonts = fonts.filter(f => f.id !== 'romanyear');
    inject = { at: at < 0 ? fonts.length : at, html: romanCardEntry() };
  }
  // R15.5: style pages get the 3-level crumb (Home › Lettering Styles › ×); schema
  // middle layer uses the group name 'Lettering Styles' (R15.6 unified wording).
  const schemas = [webAppSchema(s.h1, '/' + s.slug + '/'), faqSchemaJson(faq), breadcrumbSchema(s.label, s.slug, 'Lettering Styles', 'lettering-styles')].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Lettering Styles', '/lettering-styles/'], [s.label + ' Tattoo Lettering', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(s.h1)}</h1>
    <p class="sub">${esc(s.sub)}</p>
    ${heroNotice('#faq')}
    ${toolBlock({ fonts, preset: s.label, example: exampleFor(s.slug), inject, license: true, presetChips: s.presets || null, azLink: R23_AZ_STYLES.includes(s.slug) })}
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is ${esc(s.label.toLowerCase())} tattoo lettering?</h2>
    <p class="answer">${esc(s.answer)}</p>
    <div class="prose cols">
${renderSections(s.sections)}
    </div>
    <div class="divert">Just want fancy text for your bio?
      <a href="/tattoo-font-generator-copy-and-paste/">Use the copy-and-paste Unicode tool →</a></div>
  </div>
</section>
${ladderBlock()}
${faqBlock(faq)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
${(s.roman || s.presets) ? '<script src="/r23.js" defer></script>' : ''}
<script src="/r17.js" defer></script>
`;
  write(s.slug + '/index.html', page({
    head: baseHead({ title: s.title, meta: s.meta, path: '/' + s.slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== R23a: three bespoke pages (handwriting hybrid / A–Z aggregate / morse) =====

// --- R23a-1. handwriting (hybrid: font tool + real-script guide, moyin §2/§4.3) ---
{
  const s = C.STYLES.find(x => x.slug === 'handwriting-tattoo-lettering');
  const faq = C.FAQ_BY_STYLE[s.slug];
  const fonts = FONTS.filter(f => f.cat === s.preset);
  const howto = s.sections.find(sec => sec.steps);
  // HowTo schema mirrors the visible ol exactly (redline: schema == visible content)
  const howtoSchema = {
    '@context': 'https://schema.org', '@type': 'HowTo',
    name: howto.h,
    step: howto.steps.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t, text: t + ' ' + d })),
  };
  const schemas = [webAppSchema(s.h1, '/' + s.slug + '/'), faqSchemaJson(faq), howtoSchema, breadcrumbSchema(s.label, s.slug, 'Lettering Styles', 'lettering-styles')].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Lettering Styles', '/lettering-styles/'], [s.label + ' Tattoo Lettering', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(s.h1)}</h1>
    <p class="sub">${esc(s.sub)}</p>
    ${heroNotice('#faq')}
    ${toolBlock({ fonts, preset: s.label, example: exampleFor(s.slug), license: true, presetChips: s.presets || null })}
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is handwriting tattoo lettering?</h2>
    <p class="answer">${esc(s.answer)}</p>
    <div class="prose cols">
${renderSections(s.sections)}
    </div>
    <div class="divert">Just want fancy text for your bio?
      <a href="/tattoo-font-generator-copy-and-paste/">Use the copy-and-paste Unicode tool →</a></div>
  </div>
</section>
${ladderBlock()}
${faqBlock(faq)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r23.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(s.slug + '/index.html', page({
    head: baseHead({ title: s.title, meta: s.meta, path: '/' + s.slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// --- R23a-2. /tattoo-lettering-alphabet/ (A–Z specimen aggregate, moyin §3) ---
{
  const slug = 'tattoo-lettering-alphabet';
  const s = C.STYLES.find(x => x.slug === slug);
  const faq = C.FAQ_ALPHABET;
  // 10 specimen groups × 2 engines (families come from the FONTS catalog —
  // local woff2 exist for all of them; license shown per specimen footer)
  const AZ_GROUPS = [
    ['Cursive', 'cursive-tattoo-lettering', [['Great Vibes', "'Great Vibes',cursive"], ['Dancing Script', "'Dancing Script',cursive"]]],
    ['Calligraphy', 'calligraphy-tattoo-lettering', [['Pinyon Script', "'Pinyon Script',cursive"], ['Italianno', "'Italianno',cursive"]]],
    ['Old English', 'old-english-tattoo-lettering', [['UnifrakturMaguntia', "'UnifrakturMaguntia',serif"], ['Pirata One', "'Pirata One',system-ui"]]],
    ['Fine Line', 'fine-line-tattoo-lettering', [['Sacramento', "'Sacramento',cursive"], ['EB Garamond', "'EB Garamond',serif"]]],
    ['Chicano', 'chicano-tattoo-lettering', [['Yellowtail', "'Yellowtail',cursive"], ['Kaushan Script', "'Kaushan Script',cursive"]]],
    ['Celtic', 'celtic-tattoo-lettering', [['MedievalSharp', "'MedievalSharp',cursive"], ['Grenze Gotisch', "'Grenze Gotisch',serif"]]],
    ['Numbers', 'numbers-tattoo-lettering', [['Cinzel Decorative', "'Cinzel Decorative',serif"], ['UnifrakturCook', "'UnifrakturCook',bold"]]],
    ['Typewriter', 'typewriter-tattoo-lettering', [['Courier Prime', "'Courier Prime',monospace"], ['Special Elite', "'Special Elite',monospace"]]],
    ['Graffiti', 'graffiti-tattoo-lettering', [['Sedgwick Ave', "'Sedgwick Ave',system-ui"], ['Bungee', "'Bungee',system-ui"]]],
    ['Handwriting', 'handwriting-tattoo-lettering', [['Caveat', "'Caveat',cursive"], ['Kalam', "'Kalam',cursive"]]],
  ];
  const AZ_UP = 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z';
  const AZ_LO = 'a b c d e f g h i j k l m n o p q r s t u v w x y z';
  const AZ_DG = '0 1 2 3 4 5 6 7 8 9';
  const groups = AZ_GROUPS.map(([label, styleSlug, engines]) => {
    const specs = engines.map(([fam, family]) => {
      const lic = LICENSE_MANIFEST[fam] === 'Apache-2.0' ? ' · Apache-2.0' : '';
      return `    <div class="spec" style="font-family:${family}" data-spec-fam="${esc(family)}">
      <div class="spec-row" data-az="up">${AZ_UP}</div>
      <div class="spec-row" data-az="lo">${AZ_LO}</div>
      <div class="spec-row" data-az="dg">${AZ_DG}</div>
      <div class="spec-row spec-you">${esc(EXAMPLE)}</div>
      <div class="spec-name">${esc(fam)} · <a href="/${styleSlug}/">try ${label} lettering →</a>${lic}</div>
    </div>`;
    }).join('\n');
    return `  <section class="az-group" data-az-style="${label.toLowerCase()}">
    <h3><b>${label}</b> — view the full <a href="/${styleSlug}/">${label} tattoo lettering generator</a></h3>
${specs}
  </section>`;
  }).join('\n');
  // Easily-confused pairs grid is emitted by renderSections (sec.pairs)
  const azChips = ['All styles', ...AZ_GROUPS.map(g => g[0])].map((c, i) => `    <button class="chip" type="button" aria-pressed="${i === 0}" data-az="${i === 0 ? 'all' : c.toLowerCase()}">${esc(c)}</button>`).join('\n');
  const itemList = {
    '@context': 'https://schema.org', '@type': 'ItemList',
    name: 'Tattoo lettering styles A–Z',
    itemListElement: AZ_GROUPS.map(([label, styleSlug], i) => ({ '@type': 'ListItem', position: i + 1, name: label + ' tattoo lettering', url: absUrl('/' + styleSlug + '/') })),
  };
  const schemas = [itemList, faqSchemaJson(faq), breadcrumbSchema('Tattoo Lettering Alphabet', slug, 'Lettering Styles', 'lettering-styles')].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Lettering Styles', '/lettering-styles/'], ['Tattoo Lettering Alphabet', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(s.h1)}</h1>
    <p class="sub">${esc(s.sub)}</p>
    ${heroNotice('#faq')}
    <div class="tool az-tool">
      <div class="inputrow">
        <input type="text" id="azText" value="${esc(EXAMPLE)}" maxlength="30" aria-label="Your text" autocomplete="off">
        <span class="helper">Type your word — every alphabet below re-renders.</span>
      </div>
      <div class="chips" role="group" aria-label="Filter by style">
${azChips}
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is a tattoo lettering alphabet?</h2>
    <p class="answer">${esc(s.answer)}</p>
  </div>
</section>
<section class="az-groups">
  <div class="wrap">
${groups}
  </div>
</section>
<section>
  <div class="wrap">
    <div class="prose cols">
${renderSections(s.sections)}
    </div>
  </div>
</section>
${faqBlock(faq)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r23.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(slug + '/index.html', page({
    head: baseHead({ title: s.title, meta: s.meta, path: '/' + slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// --- R23a-3. /morse-code-tattoo-generator/ (moyin §6, mobi §6) ---
{
  const slug = 'morse-code-tattoo-generator';
  const s = C.STYLES.find(x => x.slug === slug);
  const faq = C.FAQ_MORSE;
  const morseOf = t => t.toUpperCase().split('').filter(ch => MORSE[ch]).map(ch => MORSE[ch]);
  const marks = codes => codes.join('').replace(/[^•–]/g, '').length;
  const DEFAULT_TEXT = 'Maria';
  const codes = morseOf(DEFAULT_TEXT);
  const row = codes.join('   ');
  const half = Math.ceil(codes.length / 2);
  // 3 placement layouts (copy §6.0): wrist row / spine column / collarbone split
  const layouts = `<div class="morse-layouts">
    <div class="morse-lay"><div class="morse-lbl">Wrist row</div><div class="morse-out">${esc(row)}</div></div>
    <div class="morse-lay"><div class="morse-lbl">Spine column</div><div class="morse-out morse-col">${codes.map(c => esc(c)).join('<br>')}</div></div>
    <div class="morse-lay"><div class="morse-lbl">Collarbone split</div><div class="morse-out">${esc(codes.slice(0, half).join('   '))}<br>${esc(codes.slice(half).join('   '))}</div></div>
  </div>`;
  // A–Z + 0–9 mapping table is emitted by renderSections (sec.morseTable)
  const schemas = [webAppSchema(s.h1, '/' + slug + '/'), faqSchemaJson(faq), breadcrumbSchema('Morse Code Tattoo Generator', slug, 'Writing Systems', 'writing-systems')].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Writing Systems', '/writing-systems/'], ['Morse Code Tattoo Generator', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(s.h1)}</h1>
    <p class="sub">${esc(s.sub)}</p>
    ${heroNotice('#faq')}
    <div class="tool morse-tool">
      <div class="inputrow">
        <input type="text" id="morseText" value="${esc(DEFAULT_TEXT)}" maxlength="30" aria-label="Your text" autocomplete="off">
        <span class="helper">Dots and dashes render as you type — free, no sign-up.</span>
      </div>
${layouts}
      <p class="helper morse-count" id="morseCount">This text is ${marks(codes)} dots and dashes — check it against the <a href="/tattoo-size-chart/">size chart</a> before you ink.</p>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is a morse code tattoo?</h2>
    <p class="answer">${esc(s.answer)}</p>
    <div class="prose cols">
${renderSections(s.sections)}
    </div>
  </div>
</section>
${faqBlock(faq)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r23.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(slug + '/index.html', page({
    head: baseHead({ title: s.title, meta: s.meta, path: '/' + slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== 7. culture cluster (R15: chinese/kanji/arabic/viking/ambigram/tribal) =====
// R15: culture tool block — mockup-verbatim with 3 deltas (documented):
//   1. .verified sits AFTER .chips (mockup nests it inside — role=group would wrap a
//      non-button; visually identical: chips wrap, verified gets its own row)
//   2. chips carry data-cat (tool.js filters on it; mockup has none)
//   3. cards carry data-font-id/data-family/data-name (tool.js export hooks need them)
function cultureCard(f, sample, extra = '', cls = '') {
  const weight = f.weight ? `font-weight:${f.weight};` : '';
  // R15: rune cards SSR the real transliteration (rune↔Latin is deterministic,
  // moyin §4.1) — first paint shows runes, not the placeholder Latin word.
  const shown = f.runeMap && RUNE_MAPS[f.runeMap] ? toRunes(sample, RUNE_MAPS[f.runeMap]) : sample;
  const sampCls = ['samp', f.sampleClass || cls].filter(Boolean).join(' ');
  return `<div class="card" data-cat="${f.cat}" data-font-id="${f.id}" data-family="${esc(f.family)}" data-name="${esc(f.name)}"${f.license ? ` data-license="${f.license}"` : ''}${f.runeMap ? ` data-rune-map="${f.runeMap}"` : ''}>
  <div class="${sampCls}" style="font-family:${esc(f.family)};${weight}${extra}">${esc(shown)}</div>
  <div class="meta"><span class="name">${esc(f.name)}</span>
    <span class="acts"><button class="mini copy" type="button">Copy</button>
    <button class="mini zoom" type="button" aria-label="Zoom in to preview">⤢ Zoom</button></span></div>
</div>`;
}

function verifiedBar(v) {
  return `<div class="verified">
  <span class="vk">${esc(v.vk)}</span>
  <div><strong>${esc(v.strong)}</strong><span class="hint">${esc(v.hint)}</span></div>
</div>`;
}

function cultureTool(p) {
  const dual = p.ambigram;
  const input = dual
    ? `<div class="amb-inputs">
        <div class="field"><label for="wA">Word 1 — reads upright</label>
          <input type="text" id="wA" placeholder="Mia" maxlength="30" autocomplete="off"></div>
        <div class="field"><label for="wB">Word 2 — reads upside down</label>
          <input type="text" id="wB" placeholder="Mason" maxlength="30" autocomplete="off"></div>
      </div>`
    : `<div class="inputrow">
        <input type="text" id="txt" placeholder="${esc(p.placeholder)}" maxlength="30" aria-label="Your text" autocomplete="off"${p.dir === 'rtl' ? ' dir="rtl"' : ''}>
        <span class="helper" style="margin:0;align-self:center">${esc(p.helper)}</span>
      </div>`;
  const ambView = dual ? `
      <div class="amb-view" aria-label="Ambigram dual view">
        <div class="flipwrap" id="ambflip">
          <div class="wA" style="font-family:${esc(p.cards[0].family)}">MIA</div>
          <div class="wB" style="font-family:${esc(p.cards[0].family)}">MASON</div>
        </div>
        <div class="caption">Word 1 upright · rotate 180° for word 2</div>
      </div>
      <div class="amb-controls">
        <button class="btn" type="button" id="ambrot">↻ Rotate 180°</button>
        <span class="helper" style="margin:0">Watch both names take their turn — then flip your wrist the same way.</span>
      </div>` : '';
  const extra = p.sampleClass === 'big' || p.sampleClass === 'rune' ? 'font-size:40px;' : '';
  // R27 (t_74caf335): korean/greek tool-area extras — preset word chips (r23.js
  // binds .preset-chip), romanization suggestion host (r27.js fills it from
  // latin input), and the greek 24-letter input panel (r27.js inserts at cursor).
  const tryRow = p.presets ? `\n  <div class="chips preset-chips" role="group" aria-label="Try sample text">\n${p.presets.map(([label, sample]) => `  <button class="chip preset-chip" type="button" data-preset="${esc(sample)}">${esc(label)}</button>`).join('\n')}\n  </div>${p.presetNote ? `\n  <p class="helper" style="margin:6px 0 0">${esc(p.presetNote)}</p>` : ''}` : '';
  // R27 (t_74caf335): romanization block — frozen copy mobi-r27-batch1-copy-v1 §1.0
  // (label + example row + one-way note); r27.js fills the live #r27sug host.
  const sugHost = p.rom ? `\n  <div class="romrow" id="romrow">\n    <p class="helper" style="margin:8px 0 2px"><strong>${esc(p.rom.label)}</strong></p>\n    <p class="helper" style="margin:0 0 2px">${esc(p.rom.example)}</p>\n    <div class="chips r27-sug" id="r27sug" hidden aria-live="polite"></div>\n    <p class="helper" style="margin:2px 0 0">${esc(p.rom.note)}</p>\n  </div>` : (p.romanize ? `\n  <div class="chips r27-sug" id="r27sug" hidden aria-live="polite"></div>` : '');
  const panel = p.panel === 'greek' ? `\n  <div class="gpanel" role="group" aria-label="Greek letter panel">\n    <p class="helper" style="margin:0 0 4px">Enter your own organization&rsquo;s letter combination — we preset no organization&rsquo;s letters.</p>\n    <div class="chips">${[...'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'].map(ch => `<button class="chip gk" type="button" data-g="${ch}">${ch}</button>`).join('')}</div>\n    <div class="chips">${[...'αβγδεζηθικλμνξοπρσςτυφχψω'].map(ch => `<button class="chip gk" type="button" data-g="${ch}">${ch}</button>`).join('')}</div>\n    <div class="chips">${[...'άέήίόύώ'].map(ch => `<button class="chip gk" type="button" data-g="${ch}">${ch}</button>`).join('')}</div>\n  </div>` : '';
  return `<div class="tool">
      ${input}${sugHost}
      ${cultureChips(p)}${tryRow}${panel}
      ${p.verified ? verifiedBar(p.verified) : ''}
      ${ambView}
      <div class="grid">
${p.cards.map(f => cultureCard(f, p.sample, extra, p.sampleClass)).join('\n')}
</div>
      ${emptyState()}
      <div class="adslot" aria-hidden="true"></div>
    </div>`;
}

// R15: Elder Futhark GEO mapping table (moyin §4.2) — viking only.
// ELDER_TABLE rows are [latin, rune, name]; runes render in Noto Sans Runic.
// R25c (内链合同 R4): new "Meaning" column — header links the meanings page's
// #futhark-meanings section, each row links its #<rune> anchor. Links only,
// zero meaning prose in this table (蚕食闸口: 渲染 vs 含义分工).
function runeTableBlock() {
  const rows = ELDER_TABLE.map(r => {
    const m = R25_RUNE_BY_GLYPH.get(r[1]);
    return `      <tr><td class="r">${r[1]}</td><td>${esc(r[0])}</td><td>${esc(r[2])}</td><td class="m"><a href="/rune-tattoo-meanings/#${m.anchor}">meaning →</a></td></tr>`;
  }).join('\n');
  return `<section id="futhark-table">
  <div class="wrap">
    <h2>The Elder Futhark, rune by rune</h2>
    <p class="lede">Every rune with its Latin letter sound and traditional name — what a rune tattoo actually says.</p>
    <div class="tablewrap">
    <table class="rune-table">
      <tr><th>Rune</th><th>Sound</th><th>Name</th><th><a href="/rune-tattoo-meanings/#futhark-meanings">Meaning</a></th></tr>
${rows}
    </table>
    </div>
  </div>
</section>`;
}

// R25c (t_933178ec): culture sections may carry an anchor id (bind-runes,
// mistakes checklists), a checklist list (ol default / ul for the kanji
// checklist, per mobi §3.1 bullet structure) and a closing tail — same
// shape as the R23a renderSections precedent.
function cultureSections(p) {
  return p.sections.map(sec => {
    const id = sec.anchor ? ` id="${sec.anchor}"` : '';
    // R27 (t_74caf335): p may be one paragraph or an array (frozen copy §1.5/§2.4/§2.5)
    const paras = (Array.isArray(sec.p) ? sec.p : [sec.p]).map(t => `\n      <p>${escProse(t)}</p>`).join('');
    // R27 (t_74caf335): tiered font groups (frozen copy §1.3/§2.3) — each tier
    // renders as a bold label line followed by a steps list of [family, blurb].
    const groups = (sec.groups || []).map(([label, items]) =>
      `\n      <p style="margin-bottom:2px"><strong>${esc(label)}</strong></p>\n      <ul class="steps">${items.map(([t, d]) => `<li><strong>${esc(t)}</strong> ${esc(d)}</li>`).join('')}</ul>`
    ).join('');
    const list = sec.list
      ? `\n      <${sec.listType === 'ul' ? 'ul class="steps"' : 'ol class="steps"'}>${sec.list.map(([t, d]) => `<li><strong>${esc(t)}</strong> ${escProse(d)}</li>`).join('')}</${sec.listType === 'ul' ? 'ul' : 'ol'}>`
      : '';
    // R27 (t_74caf335): tail may be one paragraph or an array (greek #letters-vs-words
    // carries two contract tails: G2 viking + S1 size chart).
    const tails = (Array.isArray(sec.tail) ? sec.tail : sec.tail ? [sec.tail] : [])
      .map(t => `\n      <p>${escProse(t)}</p>`).join('');
    return `      <h3${id}>${esc(sec.h)}</h3>${paras}${list}${groups}${tails}`;
  }).join('\n');
}

for (const p of CULTURE) {
  // R15.5: culture pages get the 3-level crumb (Home › group › ×).
  // R15.6 regroup (owner-approved): Tribal now lives in Lettering Styles — crumb,
  // chips group, nav group and home hub matrix all follow WRITING_CATS as the
  // single source of truth for group membership.
  const isWriting = WRITING_CATS.includes((p.cats && p.cats[0]) || p.slug.replace(/-tattoo-(lettering|generator)$/, ''));
  const groupName = isWriting ? 'Writing Systems' : 'Lettering Styles';
  const anchor = isWriting ? 'writing-systems' : 'lettering-styles';
  const schemas = [webAppSchema(p.h1, '/' + p.slug + '/'), faqSchemaJson(p.faq), breadcrumbSchema(p.label, p.slug, groupName, anchor)].map(schemaTag).join('\n');
  const runeTable = p.runeMode ? runeTableBlock() : '';
  const scripts = p.runeMode
    ? '<script src="/tool.js" defer></script>\n<script src="/runes.js" defer></script>\n<script src="/r17.js" defer></script>'
    : p.ambigram
      ? '<script src="/tool.js" defer></script>\n<script src="/ambigram.js" defer></script>\n<script src="/r17.js" defer></script>'
      // R27 (t_74caf335): korean/greek pages — r23.js binds preset chips, r27.js
      // adds romanization suggestions + greek panel insertion (after tool.js).
      : (p.presets || p.romanize || p.panel)
        ? '<script src="/tool.js" defer></script>\n<script src="/r23.js" defer></script>\n<script src="/r27.js" defer></script>\n<script src="/r17.js" defer></script>'
        : '<script src="/tool.js" defer></script>\n<script src="/r17.js" defer></script>';
  const crumbTail = p.label + (p.runeMode || p.ambigram || p.slug === 'tribal-tattoo-lettering' ? ' Tattoo Generator' : ' Tattoo Lettering');
  const body = `
${header()}
${crumbR17([['Home', '/'], [groupName, '/' + anchor + '/'], [crumbTail, null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(p.h1)}</h1>
    <p class="sub">${esc(p.sub)}</p>
    ${heroNotice('#faq')}
    ${cultureTool(p)}
  </div>
</section>
<section>
  <div class="wrap">
    <h2${p.proseAnchor ? ` id="${p.proseAnchor}"` : ''}>${esc(p.proseH2)}</h2>
    <p class="answer">${esc(p.answer)}</p>
    <div class="prose cols">
${(p.lead || []).map(t => `      <p>${escProse(t)}</p>\n`).join('')}${cultureSections(p)}
    </div>
    ${p.divert
      ? `<div class="divert">${escProse(p.divert)}</div>`
      : `<div class="divert">Just want fancy text for your bio?
      <a href="/tattoo-font-generator-copy-and-paste/">Use the copy-and-paste Unicode tool →</a></div>`}
  </div>
</section>
${runeTable}
${ladderBlock()}
${faqBlock(p.faq)}
${finalCta()}
${footer()}
${scripts}
`;
  write(p.slug + '/index.html', page({
    head: baseHead({ title: p.title, meta: p.meta, path: '/' + p.slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== 8. copy-and-paste =====
{
  const faq = C.FAQ_CP;
  const schemas = [webAppSchema('Tattoo Font Generator — Copy and Paste', '/tattoo-font-generator-copy-and-paste/'), faqSchemaJson(faq), breadcrumbSchema('Tattoo Font Generator — Copy and Paste')].map(schemaTag).join('\n');
  const rows = C.CP_LIST.map(r => {
    // SSR the Unicode transformation itself (not raw EXAMPLE) so the first paint
    // already shows what the page promises; cp.js re-renders from the same map.
    const shown = unicodeStyle(r.style, EXAMPLE);
    return `<div class="cprow" data-family="${esc(r.font)}" data-label="${esc(r.label)}" data-style="${esc(r.style)}"><span class="lbl">${esc(r.label)}</span><span class="txt" style="font-family:${esc(r.font)}">${esc(shown)}</span><button class="mini copy" type="button">Copy</button></div>`;
  }).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Font Generator — Copy and Paste', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>Tattoo Font Generator — Copy and Paste</h1>
    <p class="sub">Turn your text into tattoo-style Unicode characters. Copy and paste anywhere — bios, captions, messages.</p>
    ${heroNotice('#faq')}
    <div class="tool">
      <div class="inputrow">
        <input type="text" id="txt" placeholder="Your name or phrase…" maxlength="30" aria-label="Your text" value="Maria" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">Try your name, a date, or a short quote.</span>
      </div>
      <div class="cplist">
${rows}
      </div>
    </div>
    <div class="divert">${C.CP_DIVERT}</div>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="prose cols">
      <p>When you're ready for the real thing, pick a style on the
      <a href="/">tattoo lettering generator</a> and download a free transparent PNG, or browse
      <a href="/cursive-tattoo-lettering/">cursive</a>,
      <a href="/old-english-tattoo-lettering/">Old English</a> and
      <a href="/chicano-tattoo-lettering/">Chicano</a> style pages.</p>
      <p>Dressing up a profile instead? The
      <a href="/aesthetic-font-generator/">aesthetic font generator</a> converts any text into
      vaporwave, script and more Unicode font styles to copy and paste, and the
      <a href="/aesthetic-bio-maker/">aesthetic bio maker</a> assembles a finished bio from
      templates, symbols and font styles for Instagram, Discord, TikTok and Roblox.</p>
    </div>
  </div>
</section>
${faqBlock(faq)}
<div class="finalcta">
  <div class="wrap">
    <h2>Try your name in 20+ tattoo lettering styles</h2>
    <a href="/">Start with your name</a>
  </div>
</div>
${footer()}
<script type="module" src="/cp.js" defer></script>
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-font-generator-copy-and-paste/index.html', page({
    head: baseHead({
      title: 'Tattoo Font Generator – Copy and Paste Fancy Text',
      meta: 'Turn your text into tattoo-style Unicode characters. Copy and paste into Instagram bios, captions, and messages — free, no sign-up.',
      path: '/tattoo-font-generator-copy-and-paste/',
    }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== R16.2. batch-2 pages: size chart hub + 8 placement subpages + 2 aggregates =====
// Truth: moyin-batch2-seo-v1.md (§4/§2/§3 — copy verbatim) + moying-batch2-visual-v0
// (§2 structure, R161_CSS components). price calculator 6 页已砍 — not built; the
// hub keeps moying's forward link /tattoo-price-calculator/ as an approved bridge
// (moyin §6.2), whitelisted in verify as a known future route.
const R162 = await import(join(ROOT, 'src', 'r162.js'));

// schema FAQ text = visible text with links stripped and entities decoded
const deent = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '\u2019').replace(/&nbsp;/g, ' ');
const faqSchemaOf = faq => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(f => ({ '@type': 'Question', name: deent(f[0]), acceptedAnswer: { '@type': 'Answer', text: deent(f[1]) } })),
});
const bcSchema = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: absUrl(it[1]) })),
});
const collectionSchema = (h1, path, members) => ({
  '@context': 'https://schema.org', '@type': 'CollectionPage', name: deent(h1), url: absUrl(path),
  mainEntity: { '@type': 'ItemList', itemListElement: members.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m[0], url: absUrl(m[1]) })) },
});
const articleSchema = (h1, path) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: deent(h1), url: absUrl(path),
  author: { '@type': 'Organization', name: SITE.brand },
});
// FAQ block for batch-2: same markup as faqBlock(); answers are authored HTML-safe
// strings from src/r162.js (may carry entities + whitelisted internal links via
// FAQ_LINK_MAP) — injected as-is like .lede/.steps content, not esc()'d.
function faqBlockR162(faq) {
  const items = faq.map((f, i) => `<details><summary><span class="q">Q${i + 1}</span>${esc(f[0])}</summary><div class="a">${f[1]}</div></details>`).join('\n');
  return `<section id="faq"><div class="wrap"><div class="faq">\n<h2>Frequently asked questions</h2>\n${items}\n</div></div></section>`;
}
// apply FAQ_LINK_MAP: turn a whitelisted phrase into a link (phrase must be plain text)
const faqLinked = (slug, faq) => {
  const map = R162.FAQ_LINK_MAP[slug] || {};
  return faq.map(([q, a], i) => map[i] ? [q, a.replace(map[i][1], `<a href="${map[i][0]}">${map[i][1]}</a>`)] : [q, a]);
};
const crumbRow = parts => `<div class="wrap"><div class="crumb">${parts.map((p, i) => {
  const sep = i ? '<span class="c-sep" aria-hidden="true"> › </span>' : '';
  return sep + (p[1] ? `<a href="${p[1]}">${p[0]}</a>` : `<span class="c-trunc">${p[0]}</span>`);
}).join('')}</div></div>`;
// R17 (t_58e67ca1): crumb now renders OUTSIDE the hero, directly under the nav
// (was inside contentHero). contentHero keeps h1+sub (+ hero notice line).
const contentHero = (h1, sub) => `<section class="hero">
  <div class="wrap">
    <h1>${h1}</h1>
    <p class="sub">${sub}</p>
    ${heroNotice('#faq')}
  </div>
</section>`;
const sizeSplit = s => { const m = s.match(/^([^()]+)\(([^)]+)\)$/); return m ? `${m[1].trim()} <b class="cm">(${m[2].trim()})</b>` : s; };

// ---- /tattoo-size-chart/ hub ----
{
  const ladderRows = R162.LADDER.map(([nm, inch, cm, bar, fits, spots, ref]) =>
    `      <tr><td data-label="Size"><b>${nm}</b><span class="sub">${inch} · ${cm}</span></td>
        <td data-label="Scale"><span class="sizebar" title="relative scale"><i style="width:${bar}%"></i></span><span class="sub ref">${ref}</span></td>
        <td data-label="What fits">${fits}</td><td data-label="Common placements">${spots}</td></tr>`).join('\n');
  const cards = R162.PLACEMENTS.map(p => `      <a class="hubcard" href="/tattoo-size-chart/${p.slug}/">
        <span class="hc-top">${p.hcRange}</span>
        <div class="hc-name">${p.name}</div>
        <p>${p.point}</p>
        <span class="hc-range">${p.inch} &nbsp;/&nbsp; ${p.cm}</span>
      </a>`).join('\n');
  const sessionRows = R162.SESSION.map(([sz, t, note]) =>
    `      <tr><td data-label="Size">${sz}</td><td data-label="Typical session">${t}</td><td data-label="What that means">${note}</td></tr>`).join('\n');
  const faq = R162.SIZE_FAQ;
  const schemas = [
    collectionSchema(R162.HUB.h1, '/tattoo-size-chart/', R162.PLACEMENTS.map(p => [p.name, '/tattoo-size-chart/' + p.slug + '/'])),
    faqSchemaOf(faq),
    bcSchema([['Home', '/'], ['Tattoo Size Chart', '/tattoo-size-chart/']]),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Size Chart', null]])}
${contentHero(R162.HUB.h1, R162.HUB.sub)}
<section>
  <div class="wrap">
    <h2>How is tattoo size measured?</h2>
    <p class="lede">Tattoo sizes are measured by the design&rsquo;s longest edge — height or width,
    whichever is greater. 1 inch equals 2.54&nbsp;cm exactly. US and UK shops quote in inches;
    most of continental Europe and Australia think in centimetres — this guide lists both.</p>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>Size</th><th>Scale</th><th>What fits</th><th>Common placements</th></tr></thead>
${ladderRows}
    </table>
    </div>
    <p class="lede" style="margin-top:10px;font-size:12.5px">Ranges compiled 2026-10 from five
    public guides (tattoosai.com, tattoodrafts.com, tattooengine.com, hyperinkers.com,
    minhphamtattoo.com) — cross-checked, not one shop&rsquo;s numbers.</p>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="sechead"><h2>Size chart by placement</h2>
      <a class="viewall" href="/lettering-styles/">All lettering styles →</a></div>
    <p class="lede">Eight placements, each with its own typical range and quirks.</p>
    <div class="hubgrid">
${cards}
    </div>
    <!-- R20.1 (t_8eaa43ff): inlink 1/2 (moyin §6) — hub 8-placement card block tail -->
    <p class="lede" style="margin-top:14px">Can't decide where? Try the <a href="/random-tattoo-placement-generator/"><b>random tattoo placement generator</b></a> →</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Size → session time → cost</h2>
    <p class="lede">Bigger means longer means pricier. Rough session ladder:</p>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>Size</th><th>Typical session</th><th>What that means</th></tr></thead>
${sessionRows}
    </table>
    </div>
    <p class="lede" style="margin-top:10px">Session times: minhphamtattoo.com / hyperinkers.com (1-in, 6-in and 12-in rows); the 2–3-in row is an interpolation.
    For what those hours cost where you live, see the
    <a href="/tattoo-price-calculator/"><b>tattoo price calculator</b></a> guides.</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Measure before you fall in love</h2>
    <ol class="steps">
      <li><strong>Measure the skin, not the screen</strong> — a soft tape or paper strip along the actual placement. Screen images lie about scale.</li>
      <li><strong>Hand test</strong> — if one palm covers the design it reads small; several palms means a big piece. (Studio rule of thumb, aifortattoo.com.)</li>
      <li><strong>Go finer, go bigger</strong> — under 1&nbsp;in, fine detail can blur within a few years. Fine-line styles need more room to stay readable.</li>
    </ol>
    <p class="lede" style="margin-top:12px">Then preview the words at that size:
    <a href="/"><b>type your text in the generator</b></a> and print it real-size for your artist.</p>
  </div>
</section>
${faqBlockR162(faq)}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-size-chart/index.html', page({
    head: baseHead({ title: R162.HUB.title, meta: R162.HUB.meta, path: '/tattoo-size-chart/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ---- 8 placement subpages (wrist = moying fully-written template, 7 same structure) ----
for (const pl of R162.PLACEMENTS) {
  const path = '/tattoo-size-chart/' + pl.slug + '/';
  const zoneRows = pl.zones.map(([zone, size, what]) => {
    const [main, sub] = what.split('|');
    return `      <tr><td data-label="Zone">${zone}</td><td data-label="Typical size">${sizeSplit(size)}</td>
        <td data-label="What works there">${main}${sub ? `<span class="sub">${sub}</span>` : ''}</td></tr>`;
  }).join('\n');
  const related = pl.related.map(([slug, top, name, desc]) => `      <a class="hubcard" href="${slug ? '/tattoo-size-chart/' + slug + '/' : '/tattoo-size-chart/'}"><span class="hc-top">${top}</span>
        <div class="hc-name">${name}</div><p>${desc}</p></a>`).join('\n');
  const faq = faqLinked(pl.slug, pl.faq);
  const schemas = [
    articleSchema(pl.h1, path),
    faqSchemaOf(faq),
    bcSchema([['Home', '/'], ['Tattoo Size Chart', '/tattoo-size-chart/'], [pl.name, path]]),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Size Chart', '/tattoo-size-chart/'], [pl.name, null]])}
${contentHero(pl.h1, pl.sub)}
<section>
  <div class="wrap">
    <h2>${pl.name} size chart</h2>
    <p class="lede">${pl.lede}</p>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>Zone</th><th>Typical size</th><th>What works there</th></tr></thead>
${zoneRows}
    </table>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Buying decisions for ${/^[aeiou]/.test(pl.name.toLowerCase()) ? 'an' : 'a'} ${pl.name.toLowerCase()} tattoo</h2>
    <ol class="steps">
${pl.decisions.map(d => `      <li>${d}</li>`).join('\n')}
    </ol>
    <p class="lede" style="margin-top:12px">Preview your text now:
    <a href="/"><b>type it into the generator</b></a>, print it at real size, tape it to your ${pl.name.toLowerCase()}.</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Related placements</h2>
    <div class="hubgrid wide">
${related}
    </div>
  </div>
</section>
${faqBlockR162(faq)}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-size-chart/' + pl.slug + '/index.html', page({
    head: baseHead({ title: pl.title, meta: pl.meta, path }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ---- /lettering-styles/ aggregate ----
{
  const rows = R162.STYLES8.map(([name, href, pitch, fonts, best, look]) =>
    `      <tr><td data-label="Style"><span class="ex">${name}</span></td><td data-label="Look">${look}</td><td data-label="Works best for">${best}</td>
        <td data-label="Try it"><a href="${href}">Try ${name}</a></td></tr>`).join('\n');
  const cards = R162.STYLES8.map(([name, href, pitch, fonts, best]) => `      <a class="hubcard" href="${href}">
        <div class="hc-name">${name}</div>
        <p>${pitch}</p>
        <span class="hc-range">${best}</span>
      </a>`).join('\n');
  const faq = R162.STYLES_FAQ;
  const schemas = [
    collectionSchema(R162.STYLES_HUB.h1, '/lettering-styles/', R162.STYLES8.map(([n, h]) => [n, h])),
    faqSchemaOf(faq),
    bcSchema([['Home', '/'], ['Lettering Styles', '/lettering-styles/']]),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Lettering Styles', null]])}
${contentHero(R162.STYLES_HUB.h1, R162.STYLES_HUB.sub)}
<section>
  <div class="wrap">
    <h2>The 11 lettering styles, compared</h2>
    <p class="lede">Tattoo lettering styles are families of letterforms chosen by stroke weight,
    connection and ornament — pick the style before the words.</p>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>Style</th><th>Look</th><th>Works best for</th><th>Try it</th></tr></thead>
${rows}
    </table>
    </div>
    <!-- R23a (moyin §3 入链): comparison table → A–Z specimen aggregate -->
    <p class="lede" style="margin-top:12px">Want to see every letter of a style before choosing? <a href="/tattoo-lettering-alphabet/">See A–Z glyphs</a>.</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Every style, one card each</h2>
    <p class="lede">Each page runs the same generator, preset to that family — free, no sign-up.</p>
    <div class="hubgrid">
${cards}
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>How to choose your lettering style</h2>
    <ol class="steps">
      <li><strong>A name</strong> — cursive or fine line; script forms were made for names.</li>
      <li><strong>A date or number</strong> — dedicated <a href="/numbers-tattoo-lettering/">number styles</a> keep digits legible at small sizes.</li>
      <li><strong>A short quote</strong> — calligraphy holds longer text; Old English suits one heavy word.</li>
      <li><strong>Small placement</strong> — check the <a href="/tattoo-size-chart/"><b>tattoo size chart</b></a>: style and size decide each other.</li>
    </ol>
    <!-- R20.1 (t_8eaa43ff): inlink 2/2 (moyin §6) — How-to-choose section tail -->
    <p class="lede" style="margin-top:12px">Can't decide where it should go? Try the <a href="/random-tattoo-placement-generator/"><b>random tattoo placement generator</b></a>. Unicode-style text you can paste anywhere?
    See the <a href="/tattoo-font-generator-copy-and-paste/">copy &amp; paste page</a>.</p>
  </div>
</section>
${faqBlockR162(faq)}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('lettering-styles/index.html', page({
    head: baseHead({ title: R162.STYLES_HUB.title, meta: R162.STYLES_HUB.meta, path: '/lettering-styles/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ---- /writing-systems/ aggregate ----
{
  const cards = R162.SYSTEMS5.map(([name, href, pitch, note]) => `      <a class="hubcard" href="${href}">
        <div class="hc-name">${name}</div>
        <p>${pitch}</p>
        <span class="hc-range">${note}</span>
      </a>`).join('\n');
  const rows = R162.SYSTEMS_TABLE.map(([sys, bring, render, verify]) =>
    `      <tr><td data-label="System"><span class="ex">${sys}</span></td><td data-label="What you bring">${bring}</td><td data-label="What we render">${render}</td><td data-label="Where to verify">${verify}</td></tr>`).join('\n');
  const faq = R162.SYSTEMS_FAQ;
  const schemas = [
    collectionSchema(R162.SYSTEMS_HUB.h1, '/writing-systems/', R162.SYSTEMS5.map(([n, h]) => [n, h])),
    faqSchemaOf(faq),
    bcSchema([['Home', '/'], ['Writing Systems', '/writing-systems/']]),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Writing Systems', null]])}
${contentHero(R162.SYSTEMS_HUB.h1, R162.SYSTEMS_HUB.sub)}
<section>
  <div class="wrap">
    <h2>Eight systems, eight different contracts</h2>
    <p class="lede">These pages render non-Latin scripts — they do not translate English into them.</p>
    <div class="hubgrid wide">
${cards}
    </div>
    <!-- R25c (t_933178ec) W1 (内链合同): one Symbol-guides line under the cards —
         deliberately NOT a 7th card (moyin: 防聚合页语义稀释). -->
    <p class="lede" style="margin-top:14px">Symbol guides: <a href="/rune-tattoo-meanings/">Rune meanings</a> · <a href="/celtic-tattoo-meanings/">Celtic meanings</a></p>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="safety">
      <span class="vk">Verified text only — the site-wide rule</span>
      <h3>Bring text you verified. We render it; we don&rsquo;t translate it.</h3>
      <p>Machine-translated tattoos go wrong in permanent ways: a missing stroke turns one
      Chinese character into another word; a missing dot changes an Arabic word entirely.
      No generator can check meaning for you.</p>
      <ul>
        <li><strong>Get it confirmed</strong> by a native speaker or your artist before you ink it.</li>
        <li><strong>Viking runes are a mapping, not a translation</strong> — letters become runes with sound-based approximations, stated on the <a href="/viking-tattoo-generator/">Viking page</a>.</li>
        <li><strong>Arabic runs right-to-left</strong> — the rendering handles the joinery; the words must already be right.</li>
        <li><strong>Ambigrams are not a writing system</strong> — they are one design that reads as two names, which is why this page lists them separately.</li>
      </ul>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Compared: what you bring vs what we render</h2>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>System</th><th>What you bring</th><th>What we render</th><th>Where to verify</th></tr></thead>
${rows}
    </table>
    </div>
    <p class="lede" style="margin-top:12px">Latin-letter font families instead?
    See <a href="/lettering-styles/"><b>tattoo lettering styles</b></a> — eight families you can
    type directly.</p>
  </div>
</section>
${faqBlockR162(faq)}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('writing-systems/index.html', page({
    head: baseHead({ title: R162.SYSTEMS_HUB.title, meta: R162.SYSTEMS_HUB.meta, path: '/writing-systems/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== R25c (t_933178ec) — /rune-tattoo-meanings/ =====
// SEO 真源 moyin-r25-meaning-outlines-v1.md §1（Title/Meta/H1、geo、disclosure、
// safety/bind/versions/choosing、FAQ 7 问、内链合同 R1–R4/R6）。视觉：无 mockup —
// R23a 组件先例（flash-sheet token 系统，R24 design pass 复核）。
// ⚠️ 文案状态: R25b 冻结文案未交付时的墨杰大纲占位稿（src/r25.js 头注）。
{
  const P = RUNE_PAGE;
  // R25g (t_3b0a2d6b) R3: FAQPage schema uses the plain-text form with the URL kept
  // in the text (mobi-r25f-interlink-sentence-v1 §1 second form + §5) — faqSchemaOf's
  // deent strips the anchor and would silently lose the link from the JSON-LD.
  const r3Plain = a => a.replace(
    '<a href="/celtic-tattoo-meanings/">Celtic tattoo meanings</a> page',
    'Celtic tattoo meanings page (/celtic-tattoo-meanings/)');
  const faqSchemaInput = P.faq.map(([q, a]) => [q, r3Plain(a)]);
  const schemas = [articleSchema(P.h1, '/' + P.slug + '/'), faqSchemaOf(faqSchemaInput), bcSchema([['Home', '/'], ['Writing Systems', '/writing-systems/'], ['Rune Tattoo Meanings', '/' + P.slug + '/']])].map(schemaTag).join('\n');
  const runeEntries = RUNES.map(r => `      <div class="r25-entry" id="${r.anchor}">
        <h3><span class="rg">${r.glyph}</span>${esc(r.name)} <span class="rl">${esc(r.latin)}</span></h3>
        <table class="rune-mean">
          <tr><th>Rune poem</th><td>${esc(r.poem)}</td></tr>
          <tr><th>Modern meaning</th><td>${esc(r.modern)}</td></tr>
        </table>${r.ctx ? `\n        <p class="r25-ctx">↳ ${r.ctxText || 'this form needs context — <a href="#rune-context">which runes need context</a>'}</p>` : ''}
      </div>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Writing Systems', '/writing-systems/'], ['Rune Tattoo Meanings', null]])}
${contentHero(P.h1, P.sub)}
<section>
  <div class="wrap">
    <div class="prose cols">
      <p class="answer">${escProse(P.intro)}</p>
      <p>${escProse(P.geo)}</p>
      <div class="r25-cta">
        <h3>${esc(P.cta.h)}</h3>
        <p>${esc(P.cta.p)} <a href="${P.cta.href}">${esc(P.cta.label)}</a>.</p>
      </div>
    </div>
  </div>
</section>
<section id="futhark-meanings">
  <div class="wrap">
    <h2>The 24 Elder Futhark runes, rune by rune</h2>
    <p class="lede">${P.disclosure}</p>
${runeEntries}
    <p class="lede" style="margin-top:16px">Back to the <a href="/viking-tattoo-generator/#futhark-table">Elder Futhark mapping table</a> — every row links its rune here.</p>
  </div>
</section>
<section id="rune-context">
  <div class="wrap">
    <h2>${esc(P.safety.h)}</h2>
    <p class="lede">${escProse(P.safety.frame)}</p>
    <div class="prose cols">
      <p>${escProse(P.safety.groupsLead)}</p>
${P.safety.classes.map(c => `      <p>${c}</p>`).join('\n')}
      <p>${escProse(P.safety.close)}</p>
    </div>
  </div>
</section>
<section id="bind-runes">
  <div class="wrap">
    <div class="prose cols">
      <h2>${esc(P.bind.h)}</h2>
      <p>${escProse(P.bind.p)}</p>
      <ul class="steps">
${P.bind.items.map(([t, d]) => `      <li><strong>${esc(t)}</strong> — ${escProse(d)}</li>`).join('\n')}
      </ul>
      <h2 id="futhark-versions" style="font-size:22px">${esc(P.versions.h)}</h2>
      <p>${escProse(P.versions.p)}</p>
    </div>
  </div>
</section>
<section id="choosing-runes">
  <div class="wrap">
    <h2>${esc(P.choosing.h)}</h2>
    <ol class="steps">
${P.choosing.steps.map(([t, d]) => `      <li><strong>${esc(t)}</strong> ${escProse(d)}</li>`).join('\n')}
    </ol>
  </div>
</section>
${faqBlockR162(P.faq)}
<section>
  <div class="wrap">
    <div class="r25-cta">
      <h3>${esc(P.cta.h)}</h3>
      <p>${esc(P.cta.p)} <a href="${P.cta.href}">${esc(P.cta.label)}</a>.</p>
    </div>
  </div>
</section>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(P.slug + '/index.html', page({
    head: baseHead({ title: P.title, meta: P.meta, path: '/' + P.slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== R25c (t_933178ec) — /celtic-tattoo-meanings/ =====
// SEO 真源 moyin-r25-meaning-outlines-v1.md §2（Title/Meta/H1、5 主符 + 3 次、
// respectful 3 问、to-ink CTA、FAQ 7 问、内链合同 C1–C4）。文案状态同上。
{
  const P = CELTIC_PAGE;
  const schemas = [articleSchema(P.h1, '/' + P.slug + '/'), faqSchemaOf(P.faq), bcSchema([['Home', '/'], ['Writing Systems', '/writing-systems/'], ['Celtic Tattoo Meanings', '/' + P.slug + '/']])].map(schemaTag).join('\n');
  const symbolEntries = P.symbols.map(s => `      <div class="r25-entry" id="${s.anchor}">
        <h3>${esc(s.h)}</h3>
        <p>${escProse(s.p)}</p>
      </div>`).join('\n');
  const secondaryEntries = P.secondary.map(s => `      <div class="r25-entry" id="${s.anchor}">
        <h3>${esc(s.h)}</h3>
        <p>${escProse(s.p)}</p>
      </div>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Writing Systems', '/writing-systems/'], ['Celtic Tattoo Meanings', null]])}
${contentHero(P.h1, P.sub)}
<section>
  <div class="wrap">
    <div class="prose cols">
      <p class="answer">${escProse(P.intro)}</p>
      <p>${escProse(P.geo)}</p>
      <div class="r25-cta">
        <h3>${esc(P.cta.h)}</h3>
        <p>${esc(P.cta.p)} <a href="${P.cta.href}">${esc(P.cta.label)}</a>.</p>
      </div>
    </div>
  </div>
</section>
<section id="celtic-symbols">
  <div class="wrap">
    <h2>${esc(P.symbolsH2)}</h2>
${symbolEntries}
  </div>
</section>
<section>
  <div class="wrap">
    <h3 style="font-size:19px">${esc(P.secondaryH3)}</h3>
${secondaryEntries}
  </div>
</section>
<section id="respectful">
  <div class="wrap">
    <h2>${esc(P.respectful.h)}</h2>
    <p class="lede">${escProse(P.respectful.lead)}</p>
    <ol class="steps">
${P.respectful.qs.map(([t, d]) => `      <li><strong>${esc(t)}</strong> ${escProse(d)}</li>`).join('\n')}
    </ol>
    <div class="prose cols">
      <p>${escProse(P.respectful.close)}</p>
    </div>
  </div>
</section>
<section id="meaning-to-ink">
  <div class="wrap">
    <div class="prose cols">
      <h2 style="font-size:22px">${esc(P.toInk.h)}</h2>
      <p>${escProse(P.toInk.p)}</p>
      <div class="r25-cta">
        <h3>${esc(P.cta.h)}</h3>
        <p>${esc(P.cta.p)} <a href="${P.cta.href}">${esc(P.cta.label)}</a>.</p>
      </div>
    </div>
  </div>
</section>
${faqBlockR162(P.faq)}
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(P.slug + '/index.html', page({
    head: baseHead({ title: P.title, meta: P.meta, path: '/' + P.slug + '/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== R20.1 (t_8eaa43ff) — /random-tattoo-placement-generator/ =====
// SEO 真源 moyin-placement-seo-v1.md（Title/Meta/H1 §2、7 节正文 §4、FAQ 6 问 §5、
// schema 4 类 §7、内链 §6 — 全部定稿逐字）。视觉真源 mockup-r201-placement.html。
// D4 硬约束: 无参数页 — 随机状态永不入 URL（r201.js 无 pushState/query 写入），
// canonical 恒为干净 URL，刷新 = 重摇。
{
  const TITLE = 'Random Tattoo Placement Generator – Spin & Decide'; // §2, 49 chars
  const META = `Can't decide where your next tattoo should go? Spin for a random placement plus a lettering style suggestion, then preview your text free — no sign-up.`; // §2, 151 chars
  const H1 = 'Random Tattoo Placement Generator';
  const GEO_ANSWER = `A random tattoo placement generator picks a tattoo spot for you at random — you can exclude placements you won't accept — and pairs it with lettering styles that suit that spot, plus a link to its size chart. It's a decision aid, not the final answer: measure the spot and talk it through with your artist before you commit.`; // §4.1
  // FAQ 6 问（§5 逐字，答句独立成立）
  const FAQ = [
    ['How does this random tattoo placement generator work?', `It draws one placement from a pool of twelve common tattoo areas, minus any you've excluded, using your browser's built-in random generator. Each result shows the typical size range for that spot, lettering styles that suit it, and a link to its detailed size chart.`],
    [`Where should I get my tattoo if I can't decide?`, `Spin for a random shortlist, then judge what you reject: draw five placements in a row and the ones you dismiss instantly tell you more than the one you land on. Narrow it to two, check both size charts, and take the final call with your artist.`],
    [`Is a random placement a good idea for a first tattoo?`, `It's a fine way to shortlist, a poor way to commit. Before locking anything in, weigh visibility at work, how the area ages, and whether your style stays readable at that size — the table above covers all three.`],
    [`Can I see the tattoo on my body before getting it?`, `This tool picks a placement; it doesn't render one on your skin. What it does instead is link you to that placement's size chart and a free lettering preview, so you can gauge size and type your text in the suggested style before talking to an artist.`],
    [`What lettering styles work on small placements?`, `Fine line and single-line scripts stay legible on wrists, ankles and behind the ear, but they need a size floor — under an inch, detail blurs within a few years. Numbers hold up small; bold styles like tribal read best when you go bigger.`],
    [`Is the placement generator free?`, `It's free and runs entirely in your browser, like every preview tool on this site — no sign-up, and nothing you spin is stored or sent anywhere.`],
  ];
  // HowTo 3 步（§4.3 = §7 HowTo schema 同源）
  const HOWTO_STEPS = [
    ['Spin', `Draw one placement from the pool of twelve, minus any you've excluded.`],
    ['Read the result against your constraints', `Work dress code, aging, how big the style needs to be.`],
    ['Check the size chart before you commit', `Every result links to its placement's size chart.`],
  ];
  // 决策表 8 行（§4.4 — 数据照抄 batch2 §4.1/§4.3，内链闭环主载体）
  const TABLE = [
    ['Wrist', '1–3 in (2.5–7.5 cm)', [['Numbers', '/numbers-tattoo-lettering/'], ['Fine line', '/fine-line-tattoo-lettering/']], ['wrist', 'Wrist tattoo size chart']],
    ['Forearm', '3–7 in (7.5–18 cm)', [['Cursive', '/cursive-tattoo-lettering/'], ['Ambigram', '/ambigram-tattoo-generator/']], ['arm', 'Arm tattoo size chart']],
    ['Upper arm &amp; shoulder', '4–8 in (10–20 cm)', [['Old English', '/old-english-tattoo-lettering/'], ['Chicano', '/chicano-tattoo-lettering/']], ['arm', 'Arm tattoo size chart']],
    ['Chest', '3–6 in (7.5–15 cm)', [['Old English', '/old-english-tattoo-lettering/']], ['chest', 'Chest tattoo size chart']],
    ['Neck', '2–4 in (5–10 cm)', [['Fine line', '/fine-line-tattoo-lettering/']], ['neck', 'Neck tattoo size chart']],
    ['Back', '8–12 in (20–30 cm)', [['Chicano', '/chicano-tattoo-lettering/'], ['Tribal', '/tribal-tattoo-lettering/']], ['back', 'Back tattoo size chart']],
    ['Leg', '4–12 in (10–30 cm)', [['Celtic', '/celtic-tattoo-lettering/'], ['Tribal', '/tribal-tattoo-lettering/']], ['leg', 'Leg tattoo size chart']],
    ['Hand &amp; fingers', '0.5–3 in (1–7.5 cm)', [['Tribal', '/tribal-tattoo-lettering/']], ['hand', 'Hand tattoo size chart']],
  ];
  const faqHtml = FAQ.map(([q, a], i) => `<details><summary><span class="q">Q${i + 1}</span>${q}</summary><div class="a">${a}</div></details>`).join('\n');
  const stepHtml = HOWTO_STEPS.map(([t, d], i) => `      <li><strong>${t}</strong> — ${d}</li>`).join('\n');
  const tableRows = TABLE.map(([pl, size, styles, chart]) => `      <tr><td data-label="Placement">${pl}</td><td data-label="Typical size">${sizeSplit(size)}</td><td data-label="Lettering styles that work">${styles.map(s => `<a href="${s[1]}">${s[0]}</a>`).join(' · ')}</td><td data-label="Chart"><a href="/tattoo-size-chart/${chart[0]}/">${chart[1]}</a></td></tr>`).join('\n');
  const howToSchemaObj = {
    '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to use a random placement generator',
    step: HOWTO_STEPS.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
  };
  const schemas = [
    webAppSchema(H1, '/random-tattoo-placement-generator/'), // §7 真工具页 — WebApplication 适用
    faqSchemaJson(FAQ.map(([q, a]) => ({ q, a }))), // FAQPage, schema 与可见文本逐字一致
    bcSchema([['Home', '/'], ['Random Tattoo Placement Generator', '/random-tattoo-placement-generator/']]),
    howToSchemaObj,
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Random Tattoo Placement Generator', null]])}
<section class="hero" id="tool">
  <div class="wrap">
    <h1>${H1}</h1>
    <p class="sub">${esc(META)}</p>
    ${heroNotice('#faq')}
    <p class="answer">${esc(GEO_ANSWER)}</p>
    <div class="tool">
      <div class="chips-row">
        <span class="glabel">Exclude</span>
        <div class="chips" role="group" aria-label="Exclude placements">
          <button class="chip" aria-pressed="false" type="button">Already tattooed</button>
          <button class="chip" aria-pressed="false" type="button">Never (visible at work)</button>
          <button class="chip" aria-pressed="false" type="button">No go</button>
        </div>
        <button class="pl-toggle" type="button" aria-pressed="false" id="plText"><input type="checkbox" id="plTextBox" aria-label="Text tattoo only">Text tattoo?</button>
      </div>
      <div style="margin-top:var(--sp-4)">
        <button class="pl-spin" type="button" id="plSpin">Spin for a placement</button>
        <p class="pl-rngline">Powered by your browser's random generator — nothing is stored.</p>
      </div>
      <div class="pl-empty" id="plEmpty">Hit spin — your first placement appears here.</div>
      <div class="pl-result" id="plResult" hidden>
        <div class="pl-no">Draw 0 of 12 · —</div>
        <h3 id="plName">—</h3>
        <div class="pl-range" id="plRange">—</div>
        <div class="pl-row"><span class="k">Styles</span><span id="plStyles"></span></div>
        <div class="pl-row"><span class="k">Chart</span><a href="/tattoo-size-chart/" id="plChart">See the size chart →</a></div>
        <div class="pl-row"><span class="k">Preview</span><a href="/lettering-styles/" id="plPreview">Preview your text →</a></div>
        <div class="pl-acts">
          <button class="mini" type="button" id="plCopy">Copy result</button>
          <button class="mini" type="button" id="plRegen">Regenerate</button>
        </div>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>How to use a random placement generator</h2>
    <ol class="steps">
${stepHtml}
    </ol>
    <p class="lede" style="margin-top:12px">Random tools are best as an elimination game: spin five times and the placements you dismiss instantly tell you more than the one you land on. Narrow it to two, check both size charts, and take the final call with your artist.</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Placement × lettering style decision table</h2>
    <div class="tablewrap">
    <table class="r161">
      <thead><tr><th>Placement</th><th>Typical size</th><th>Lettering styles that work</th><th>Chart</th></tr></thead>
${tableRows}
    </table>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What to weigh before locking a placement</h2>
    <div class="prose cols">
      <h3>Visibility and work</h3>
      <p>Hands, neck and face are visible in every setting, including work — decide whether that matters before you spin past it.</p>
      <h3>Aging</h3>
      <p>Sun and friction fade ink faster; fine detail under an inch can blur within a few years.</p>
      <h3>Size floor</h3>
      <p>Fine-line styles need more room to stay readable — check the size chart before committing to a small spot.</p>
      <h3>Symmetry and negative space</h3>
      <p>Planning more tattoos? Leave room to extend: placement today shapes the whole sleeve or spine line later.</p>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>Lettering first or placement first?</h2>
    <p class="lede">Already have the words? <a href="/lettering-styles/"><b>Pick a lettering style first</b></a>, then come back and spin for a spot that fits it. Already have the spot? Spin here, then open its size chart and preview your text at that scale.</p>
  </div>
</section>
<section id="faq">
  <div class="wrap"><div class="faq">
    <h2>Frequently asked questions</h2>
${faqHtml}
  </div></div>
</section>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r201.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('random-tattoo-placement-generator/index.html', page({
    head: baseHead({ title: TITLE, meta: META, path: '/random-tattoo-placement-generator/' }) + '\n' + schemas + '\n' + gtag(),
    body,
  }));
}

// ===== 12-11 growth pages (chg_3d0213dbd2e14c53b202 port): /tattoo-design-generator/ + /tattoo-design-font-generator/ =====
// The 12-11 change first shipped these two pages as Next.js App Router files
// (app/**/page.tsx) — a structure this pure-static build never renders, so both
// URLs 404'd in production. They are re-landed here as bespoke build blocks driven
// by C.TDG_PAGE / C.TDFG_PAGE (src/content.js): the tool page inlines the generator
// logic from components/tattoo-design-generator/TattooDesignGenerator.tsx as static
// HTML + a vanilla client script (/tattoo-design-generator/tdg.js — same font
// library, style presets, canvas pipeline and PNG/SVG exports; the SSR selects
// carry the font/style config as data attributes, so the built markup is the single
// source of truth and the client keeps no mirrored list). The guide page ports the
// font-choice guide with a live sample board (/tattoo-design-font-generator/tdfp.js)
// and links the tool page. Analytics and event surfaces untouched: both scripts
// report page_view / copy_text / download / preview_triggered through the existing
// src/analytics/track.js helper, exactly like cp.js and r201.js do. Styling reuses
// the flash-sheet tokens (.tool/.card/.btn/.chip-link/.helper) plus one page-scoped
// <style> block (GROWTH_CSS) — no new design language.

// Page-scoped CSS for the two growth pages — flash-sheet tokens only.
const GROWTH_CSS = `
/* 12-11 growth pages: tattoo design generator tool + font guide preview board */
.tdg-controls{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:flex-end;margin-top:12px}
.tdg-field{display:flex;flex-direction:column;gap:6px}
.tdg-lab{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-45)}
.tdg-select{font-family:var(--font-display);font-size:15px;padding:9px 12px;border:var(--border);border-radius:var(--radius);background:#fff;color:var(--ink);max-width:250px}
.tdg-size{display:flex;align-items:center;gap:8px}
.tdg-size input[type=range]{width:170px;accent-color:var(--ink)}
.tdg-swatches{display:flex;gap:8px;flex-wrap:wrap}
.tdg-swatch{width:30px;height:30px;padding:0;border:var(--border);border-radius:var(--radius);cursor:pointer}
.tdg-swatch[aria-pressed=true]{box-shadow:var(--shadow);outline:2px solid var(--flash-red);outline-offset:2px}
.tdg-swatch-none{background:repeating-conic-gradient(var(--paper-deep) 0% 25%,#fff 0% 50%) 50%/10px 10px}
.tdg-canvas-wrap{border:var(--border);border-radius:var(--radius);background:#fff;margin-top:14px;overflow:hidden}
.tdg-canvas{width:100%;height:auto;display:block}
.tdg-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
.tdg-acts .btn{padding:10px 16px}
.tdfp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px}
.tdfp-tool input[type=range]{width:170px;accent-color:var(--ink);align-self:center}
@media(max-width:640px){
  .tdg-controls{flex-direction:column;align-items:stretch}
  .tdg-select{max-width:none}
  .tdfp-grid{grid-template-columns:1fr}
}
`;

// --- /tattoo-design-generator/ (tool page; ports app/tattoo-design-generator/page.tsx
//     + the TattooDesignGenerator.tsx canvas pipeline as static HTML + tdg.js) ---
{
  const P = C.TDG_PAGE;
  const slug = P.slug;
  const TDG_FONTS = [
    { id: 'Alex Brush', label: 'Alex Brush', category: 'Script', file: '/fonts/AlexBrush-400-normal.woff2', weight: 400 },
    { id: 'Allura', label: 'Allura', category: 'Script', file: '/fonts/Allura-400-normal.woff2', weight: 400 },
    { id: 'Great Vibes', label: 'Great Vibes', category: 'Script', file: '/fonts/GreatVibes-400-normal.woff2', weight: 400 },
    { id: 'Yellowtail', label: 'Yellowtail', category: 'Script', file: '/fonts/Yellowtail-400-normal.woff2', weight: 400 },
    { id: 'Dancing Script', label: 'Dancing Script', category: 'Script', file: '/fonts/DancingScript-500-normal.woff2', weight: 500 },
    { id: 'Kaushan Script', label: 'Kaushan Script', category: 'Script', file: '/fonts/KaushanScript-400-normal.woff2', weight: 400 },
    { id: 'Playball', label: 'Playball', category: 'Script', file: '/fonts/Playball-400-normal.woff2', weight: 400 },
    { id: 'Sacramento', label: 'Sacramento', category: 'Fine Cursive', file: '/fonts/Sacramento-400-normal.woff2', weight: 400 },
    { id: 'Mrs Saint Delafield', label: 'Mrs Saint Delafield', category: 'Fine Cursive', file: '/fonts/MrsSaintDelafield-400-normal.woff2', weight: 400 },
    { id: 'Italianno', label: 'Italianno', category: 'Fine Cursive', file: '/fonts/Italianno-400-normal.woff2', weight: 400 },
    { id: 'Rouge Script', label: 'Rouge Script', category: 'Fine Cursive', file: '/fonts/RougeScript-400-normal.woff2', weight: 400 },
    { id: 'Meddon', label: 'Meddon', category: 'Handwriting', file: '/fonts/Meddon-400-normal.woff2', weight: 400 },
    { id: 'Homemade Apple', label: 'Homemade Apple', category: 'Handwriting', file: '/fonts/HomemadeApple-400-normal.woff2', weight: 400 },
    { id: 'Caveat', label: 'Caveat', category: 'Handwriting', file: '/fonts/Caveat-400-normal.woff2', weight: 400 },
    { id: 'UnifrakturCook', label: 'UnifrakturCook', category: 'Old English', file: '/fonts/UnifrakturCook-700-normal.woff2', weight: 700 },
    { id: 'UnifrakturMaguntia', label: 'UnifrakturMaguntia', category: 'Old English', file: '/fonts/UnifrakturMaguntia-400-normal.woff2', weight: 400 },
    { id: 'Pirata One', label: 'Pirata One', category: 'Old English', file: '/fonts/PirataOne-400-normal.woff2', weight: 400 },
    { id: 'MedievalSharp', label: 'MedievalSharp', category: 'Old English', file: '/fonts/MedievalSharp-400-normal.woff2', weight: 400 },
    { id: 'Grenze Gotisch', label: 'Grenze Gotisch', category: 'Old English', file: '/fonts/GrenzeGotisch-800-normal.woff2', weight: 800 },
    { id: 'Bungee', label: 'Bungee', category: 'Bold', file: '/fonts/Bungee-400-normal.woff2', weight: 400 },
    { id: 'Bungee Inline', label: 'Bungee Inline', category: 'Bold', file: '/fonts/BungeeInline-400-normal.woff2', weight: 400 },
    { id: 'Metal Mania', label: 'Metal Mania', category: 'Bold', file: '/fonts/MetalMania-400-normal.woff2', weight: 400 },
    { id: 'New Rocker', label: 'New Rocker', category: 'Bold', file: '/fonts/NewRocker-400-normal.woff2', weight: 400 },
    { id: 'Sedgwick Ave Display', label: 'Sedgwick Ave Display', category: 'Graffiti', file: '/fonts/SedgwickAveDisplay-400-normal.woff2', weight: 400 },
    { id: 'Sedgwick Ave', label: 'Sedgwick Ave', category: 'Graffiti', file: '/fonts/SedgwickAve-400-normal.woff2', weight: 400 },
    { id: 'Cinzel', label: 'Cinzel', category: 'Classic Serif', file: '/fonts/Cinzel-700-normal.woff2', weight: 700 },
    { id: 'Cinzel Decorative', label: 'Cinzel Decorative', category: 'Classic Serif', file: '/fonts/CinzelDecorative-400-normal.woff2', weight: 400 },
    { id: 'Libertinus Serif Display', label: 'Libertinus Serif Display', category: 'Classic Serif', file: '/fonts/LibertinusSerifDisplay-400-normal.woff2', weight: 400 },
    { id: 'Gilda Display', label: 'Gilda Display', category: 'Classic Serif', file: '/fonts/GildaDisplay-400-normal.woff2', weight: 400 },
    { id: 'EB Garamond', label: 'EB Garamond', category: 'Classic Serif', file: '/fonts/EBGaramond-400-normal.woff2', weight: 400 },
    { id: 'Petit Formal Script', label: 'Petit Formal Script', category: 'Formal', file: '/fonts/PetitFormalScript-400-normal.woff2', weight: 400 },
    { id: 'Pinyon Script', label: 'Pinyon Script', category: 'Formal', file: '/fonts/PinyonScript-400-normal.woff2', weight: 400 },
    { id: 'Special Elite', label: 'Special Elite', category: 'Typewriter', file: '/fonts/SpecialElite-400-normal.woff2', weight: 400 },
    { id: 'Space Mono', label: 'Space Mono', category: 'Typewriter', file: '/fonts/SpaceMono-700-normal.woff2', weight: 700 },
  ];
  const TDG_STYLES = [
    { id: 'script', name: 'Script', hint: 'Flowing script — the classic pick for names, dates and one-word pieces.', fontId: 'Alex Brush', ink: '#141414', bg: '#f3ead6' },
    { id: 'old-english', name: 'Old English', hint: 'Blackletter caps — bold chest-piece and forearm energy.', fontId: 'UnifrakturCook', ink: '#111111', bg: '#efe3c4' },
    { id: 'chicano', name: 'Chicano Script', hint: 'Fine-line West Coast script for ribbon-style lettering.', fontId: 'Yellowtail', ink: '#0d0d0d', bg: '#e9dfcf' },
    { id: 'fine-cursive', name: 'Fine Cursive', hint: 'Delicate single-needle cursive for small, quiet pieces.', fontId: 'Sacramento', ink: '#151515', bg: '#f4eddf' },
    { id: 'bold', name: 'Bold Street', hint: 'Chunky display caps that read clearly from across the room.', fontId: 'Bungee', ink: '#111111', bg: '#f0ede6' },
    { id: 'metal', name: 'Metal', hint: 'Heavy, jagged wordmark styling for band-style lettering.', fontId: 'Metal Mania', ink: '#101010', bg: '#ece7dc' },
    { id: 'serif', name: 'Classic Serif', hint: 'Timeless Roman capitals that sit well around existing work.', fontId: 'Cinzel', ink: '#131313', bg: '#f2ecdd' },
    { id: 'typewriter', name: 'Typewriter', hint: 'Stencil-flavoured typewriter caps for minimal pieces.', fontId: 'Special Elite', ink: '#1a1a1a', bg: '#f5f1e8' },
    { id: 'graffiti', name: 'Graffiti', hint: 'Street-tag energy for playful lettering.', fontId: 'Sedgwick Ave Display', ink: '#111111', bg: '#e8e4da' },
    { id: 'handwritten', name: 'Handwritten', hint: 'Personal handwriting notes and small phrase tattoos.', fontId: 'Caveat', ink: '#12211a', bg: '#f1ece1' },
  ];
  const TDG_INKS = ['#141414', '#3b2b20', '#6d1f24', '#ffffff'];
  const TDG_BGS = [
    { id: 'parchment', label: 'Parchment', value: '#f3ead6' },
    { id: 'skin', label: 'Skin tone', value: '#e8c39e' },
    { id: 'paper', label: 'Paper', value: '#ffffff' },
    { id: 'dark', label: 'Dark', value: '#1c1c1e' },
    { id: 'none', label: 'Transparent', value: 'none' },
  ];
  const tdgDefault = TDG_STYLES[0];
  const tdgFontSel = '<select id="tdgFont" class="tdg-select" aria-label="Font">'
    + [...new Set(TDG_FONTS.map(f => f.category))].map(cat =>
      '<optgroup label="' + esc(cat) + '">'
      + TDG_FONTS.filter(f => f.category === cat).map(f =>
        '<option value="' + esc(f.id) + '" data-file="' + esc(f.file) + '" data-weight="' + f.weight + '"' + (f.id === tdgDefault.fontId ? ' selected' : '') + '>' + esc(f.label) + '</option>'
      ).join('') + '</optgroup>').join('')
    + '</select>';
  const tdgStyleSel = '<select id="tdgStyle" class="tdg-select" aria-label="Style">'
    + TDG_STYLES.map((s, i) =>
      '<option value="' + s.id + '" data-font="' + esc(s.fontId) + '" data-ink="' + s.ink + '" data-bg="' + s.bg + '" data-hint="' + esc(s.hint) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(s.name) + '</option>'
    ).join('') + '</select>';
  const tdgInkSwatches = TDG_INKS.map(c =>
    '<button class="tdg-swatch" type="button" data-ink="' + c + '" aria-pressed="' + (c === tdgDefault.ink ? 'true' : 'false') + '" aria-label="Ink color ' + c + '" title="' + c + '" style="background:' + c + (c === '#ffffff' ? ';box-shadow:inset 0 0 0 1.5px rgba(20,18,14,.3)' : '') + '"></button>'
  ).join('');
  const tdgBgSwatches = TDG_BGS.map(b =>
    '<button class="tdg-swatch' + (b.value === 'none' ? ' tdg-swatch-none' : '') + '" type="button" data-bg="' + b.value + '" aria-pressed="' + (b.value === tdgDefault.bg ? 'true' : 'false') + '" aria-label="Background ' + esc(b.label) + '" title="' + esc(b.label) + '"' + (b.value === 'none' ? '' : ' style="background:' + b.value + '"') + '></button>'
  ).join('');
  // Vanilla client port of TattooDesignGenerator.tsx: same canvas pipeline (auto-fit,
  // live redraw, 2x PNG, font-embedded SVG). Font/style config is read back from the
  // SSR selects (data-file/data-weight/data-font/data-ink/data-bg) — no mirrored list.
  const TDG_SCRIPT = `(function () {
  'use strict';
  var W = 1200, H = 450;
  function el(id) { return document.getElementById(id); }
  var input = el('tdgText'), styleSel = el('tdgStyle'), fontSel = el('tdgFont'),
      size = el('tdgSize'), sizeOut = el('tdgSizeOut'), canvas = el('tdgCanvas'),
      statusEl = el('tdgStatus'), noticeEl = el('tdgNotice'), hintEl = el('tdgHint'),
      copyBtn = el('tdgCopy'), pngBtn = el('tdgPng'), svgBtn = el('tdgSvg');
  if (!input || !styleSel || !fontSel || !canvas) return;
  var ctx = canvas.getContext ? canvas.getContext('2d') : null;
  if (!ctx) { if (statusEl) statusEl.textContent = 'Canvas is not available in this browser.'; return; }

  // Event reporting funnel: the shared helper module src/analytics/track.js (same
  // pattern as cp.js and r201.js). page_view when the route's view happens; the
  // key events at their trigger points — never on load.
  var trackReady = import('/analytics/track.js').catch(function () {}).then(function () {
    return window.tlgTrack;
  });
  trackReady.then(function (T) { if (T) T.pageView(); }).catch(function () {});
  function track(name, props) {
    trackReady.then(function (T) { if (T) T.event(name, props || {}); }).catch(function () {});
    // Clarity 漏斗标注 (change「正式站 Clarity 事件上报」): besides the events
    // POST delegated to /analytics/track.js, fire clarity("event", name) first,
    // then clarity("set", "funnel_step", name). Optional chaining + try/catch:
    // a silent no-op when Clarity is absent (or if ever evaluated outside a
    // browser, where window is undefined) — never throws; event semantics above
    // stay unchanged.
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch (e) { /* Clarity 未加载 — 静默放过 */ }
  }

  var initOpt = styleSel.options[styleSel.selectedIndex];
  var st = {
    fontId: (initOpt && initOpt.getAttribute('data-font')) || fontSel.value || 'Alex Brush',
    ink: (initOpt && initOpt.getAttribute('data-ink')) || '#141414',
    bg: (initOpt && initOpt.getAttribute('data-bg')) || '#f3ead6',
    size: size ? Number(size.value) : 110
  };
  var LONG_HINT = ' Long words auto-shrink to fit the canvas; exports match the preview on a 1200×450 canvas, with PNG saved at double resolution.';

  function fontOpt(id) {
    var opts = fontSel.options;
    for (var i = 0; i < opts.length; i++) if (opts[i].value === id) return opts[i];
    return opts[fontSel.selectedIndex] || opts[0];
  }
  function fontSpec(o) {
    return {
      id: o.value,
      label: (o.textContent || o.value).trim(),
      file: o.getAttribute('data-file') || '',
      weight: Number(o.getAttribute('data-weight') || '400')
    };
  }
  function text() {
    var v = (input.value || '').trim().slice(0, 40);
    return v || 'Your Name';
  }
  function say(msg) { if (statusEl) statusEl.textContent = msg; }
  function notice(msg) { if (noticeEl) noticeEl.textContent = msg; }

  var loaded = {};
  function loadFont(font) {
    if (loaded[font.id]) return Promise.resolve(true);
    var spec = font.weight + ' 100px "' + font.id + '"';
    var viaCss = (document.fonts && document.fonts.load)
      ? document.fonts.load(spec, 'Maria').then(function () {
          return !!(document.fonts.check && document.fonts.check(spec, 'Maria'));
        }).catch(function () { return false; })
      : Promise.resolve(false);
    var viaFile = new Promise(function (resolve) {
      try {
        if (typeof FontFace !== 'function' || !font.file) { resolve(false); return; }
        var face = new FontFace(font.id, 'url(' + font.file + ')', { weight: String(font.weight) });
        face.load().then(function (f) { document.fonts.add(f); resolve(true); }, function () { resolve(false); });
      } catch (e) { resolve(false); }
    });
    return Promise.all([viaCss, viaFile]).then(function (r) {
      loaded[font.id] = r[0] === true || r[1] === true;
      return loaded[font.id];
    });
  }

  function fittedPx(font, txt) {
    var mctx = document.createElement('canvas').getContext('2d');
    if (!mctx) return st.size;
    mctx.font = font.weight + ' 100px "' + font.id + '", cursive';
    var meas = mctx.measureText(txt).width;
    if (!(meas > 0)) return st.size;
    return Math.max(12, Math.min(st.size, Math.floor(((W - 120) / meas) * 100)));
  }

  function draw(c2d, scale, px) {
    var font = fontSpec(fontOpt(st.fontId));
    c2d.save();
    c2d.scale(scale, scale);
    c2d.clearRect(0, 0, W, H);
    if (st.bg !== 'none') { c2d.fillStyle = st.bg; c2d.fillRect(0, 0, W, H); }
    c2d.font = font.weight + ' ' + px + 'px "' + font.id + '", cursive';
    c2d.textAlign = 'center';
    c2d.textBaseline = 'middle';
    c2d.fillStyle = st.ink;
    c2d.fillText(text(), W / 2, H / 2);
    c2d.restore();
  }

  function render() {
    draw(ctx, 1, fittedPx(fontSpec(fontOpt(st.fontId)), text()));
  }

  function markSwatches() {
    var i, b;
    var inks = document.querySelectorAll('.tdg-swatch[data-ink]');
    for (i = 0; i < inks.length; i++) {
      b = inks[i];
      b.setAttribute('aria-pressed', b.getAttribute('data-ink') === st.ink ? 'true' : 'false');
    }
    var bgs = document.querySelectorAll('.tdg-swatch[data-bg]');
    for (i = 0; i < bgs.length; i++) {
      b = bgs[i];
      b.setAttribute('aria-pressed', b.getAttribute('data-bg') === st.bg ? 'true' : 'false');
    }
  }

  function refresh() {
    var o = styleSel.options[styleSel.selectedIndex];
    var font = fontSpec(fontOpt(st.fontId));
    if (hintEl) hintEl.textContent = ((o && o.getAttribute('data-hint')) || '') + LONG_HINT;
    say('Loading ' + font.label + ' from /fonts…');
    loadFont(font).then(function (ok) {
      say(ok
        ? font.label + ' loaded from the site font library — the preview updates live.'
        : 'Could not load ' + font.label + ' — the preview is temporarily using a fallback font.');
      render();
    });
    render();
  }

  input.addEventListener('input', function () {
    if (input.value.length > 40) input.value = input.value.slice(0, 40);
    render();
  });
  styleSel.addEventListener('change', function () {
    var o = styleSel.options[styleSel.selectedIndex];
    if (!o) return;
    st.fontId = o.getAttribute('data-font') || st.fontId;
    st.ink = o.getAttribute('data-ink') || st.ink;
    st.bg = o.getAttribute('data-bg') || st.bg;
    fontSel.value = st.fontId;
    markSwatches();
    refresh();
  });
  fontSel.addEventListener('change', function () {
    st.fontId = fontSel.value;
    refresh();
  });
  if (size) size.addEventListener('input', function () {
    st.size = Number(size.value);
    if (sizeOut) sizeOut.textContent = st.size + 'px';
    render();
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tdg-swatch[data-ink]'), function (b) {
    b.addEventListener('click', function () { st.ink = b.getAttribute('data-ink'); markSwatches(); render(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tdg-swatch[data-bg]'), function (b) {
    b.addEventListener('click', function () { st.bg = b.getAttribute('data-bg'); markSwatches(); render(); });
  });

  function legacyCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var txt = (input.value || '').trim() || 'Your Name';
    var done = function (ok) {
      notice(ok ? 'Copied to your clipboard — paste it anywhere.' : 'Copy failed — select the text and copy it manually.');
      if (ok) track('copy_text', { style: fontSpec(fontOpt(st.fontId)).label });
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(legacyCopy(txt)); });
    } else {
      done(legacyCopy(txt));
    }
  });

  function slugify(v) {
    var s = v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || 'tattoo-design';
  }
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function escapeXml(v) {
    return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function toBase64(buffer) {
    var bytes = new Uint8Array(buffer), binary = '', chunk = 0x2000, i;
    for (i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }
  function emitSvg(font, txt, px, fontFaceStyle) {
    var rect = st.bg === 'none' ? '' : '<rect width="' + W + '" height="' + H + '" fill="' + st.bg + '"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">'
      + '<title>' + escapeXml(txt) + ' — tattoo design</title>'
      + fontFaceStyle
      + rect
      + '<text x="' + (W / 2) + '" y="' + (H / 2) + '" text-anchor="middle" dominant-baseline="central" font-family="' + escapeXml(font.id) + '" font-weight="' + font.weight + '" font-size="' + px + '" fill="' + st.ink + '">' + escapeXml(txt) + '</text>'
      + '</svg>';
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), slugify(txt) + '-tattoo-design.svg');
    notice('SVG downloaded — the font is embedded, so it scales to any print size.');
    track('download', { format: 'svg' });
  }
  if (pngBtn) pngBtn.addEventListener('click', function () {
    var font = fontSpec(fontOpt(st.fontId));
    var txt = text();
    say('Rendering the PNG…');
    loadFont(font).then(function () {
      try {
        var c = document.createElement('canvas');
        c.width = W * 2;
        c.height = H * 2;
        var c2 = c.getContext('2d');
        if (!c2) throw new Error('canvas');
        draw(c2, 2, fittedPx(font, txt));
        c.toBlob(function (blob) {
          if (!blob) { notice('PNG export failed in this browser — try the SVG download instead.'); return; }
          downloadBlob(blob, slugify(txt) + '-tattoo-design.png');
          notice('PNG downloaded at 2400×900 (2x resolution, print-ready).');
          track('download', { format: 'png' });
        }, 'image/png');
      } catch (e) {
        notice('PNG export failed in this browser — try the SVG download instead.');
      }
    });
  });
  if (svgBtn) svgBtn.addEventListener('click', function () {
    var font = fontSpec(fontOpt(st.fontId));
    var txt = text();
    say('Rendering the SVG…');
    loadFont(font).then(function () {
      var px = fittedPx(font, txt);
      if (!font.file) { emitSvg(font, txt, px, ''); return; }
      fetch(font.file).then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(new Error('font')); })
        .then(function (buf) {
          emitSvg(font, txt, px, '<style>@font-face{font-family:"' + escapeXml(font.id) + '";font-weight:' + font.weight + ';src:url(data:font/woff2;base64,' + toBase64(buf) + ') format("woff2");}</style>');
        })
        .catch(function () { emitSvg(font, txt, px, ''); });
    });
  });

  markSwatches();
  refresh();
})();`;
  const schemas = [
    webAppSchema(P.h1, '/' + slug + '/'),
    faqSchemaJson(P.faq),
    breadcrumbSchema('Tattoo Design Generator', slug),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Design Generator', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(P.h1)}</h1>
    <p class="sub">${esc(P.sub)}</p>
    ${heroNotice('#faq')}
    <div class="tool tdg-tool">
      <div class="inputrow">
        <input type="text" id="tdgText" placeholder="Your name or phrase…" maxlength="40" aria-label="Your text" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">Type a name, a date, or a short quote — the canvas redraws live.</span>
      </div>
      <div class="tdg-controls">
        <div class="tdg-field"><label class="tdg-lab" for="tdgStyle">Style</label>${tdgStyleSel}</div>
        <div class="tdg-field"><label class="tdg-lab" for="tdgFont">Font</label>${tdgFontSel}</div>
        <div class="tdg-field"><label class="tdg-lab" for="tdgSize">Letter size (<span id="tdgSizeOut">110px</span>)</label>
          <div class="tdg-size"><input type="range" id="tdgSize" min="48" max="220" step="4" value="110" aria-label="Letter size"><span class="helper">48–220px · long words auto-shrink to fit</span></div>
        </div>
        <div class="tdg-field"><span class="tdg-lab" id="tdgInkLab">Ink color</span>
          <div class="tdg-swatches" role="group" aria-labelledby="tdgInkLab">${tdgInkSwatches}</div>
        </div>
        <div class="tdg-field"><span class="tdg-lab" id="tdgBgLab">Background</span>
          <div class="tdg-swatches" role="group" aria-labelledby="tdgBgLab">${tdgBgSwatches}</div>
        </div>
      </div>
      <div class="tdg-canvas-wrap">
        <canvas id="tdgCanvas" width="1200" height="450" class="tdg-canvas" role="img" aria-label="Live tattoo design preview — type your text to redraw it here"></canvas>
      </div>
      <p class="helper" id="tdgStatus" aria-live="polite" style="margin-top:10px">Loading Alex Brush from /fonts…</p>
      <div class="tdg-acts">
        <button class="btn" type="button" id="tdgCopy">Copy text</button>
        <button class="btn" type="button" id="tdgPng">Download PNG</button>
        <button class="btn" type="button" id="tdgSvg">Download SVG</button>
        <span class="helper">PNG exports at 2400×900 · SVG embeds the font · everything renders in your browser</span>
      </div>
      <p class="helper" id="tdgNotice" aria-live="polite" style="min-height:18px"></p>
      <p class="helper" id="tdgHint">${esc(tdgDefault.hint)} Long words auto-shrink to fit the canvas; exports match the preview on a 1200×450 canvas, with PNG saved at double resolution.</p>
      <div class="adslot" aria-hidden="true"></div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is a tattoo design generator?</h2>
    <p class="answer">${escProse(P.answer)}</p>
    <div class="prose cols">
${renderSections(P.sections)}
    </div>
    <div class="divert">Just want fancy text for your bio?
      <a href="/tattoo-font-generator-copy-and-paste/">Use the copy-and-paste Unicode tool →</a></div>
  </div>
</section>
${ladderBlock()}
${faqBlock(P.faq)}
${finalCta()}
${footer()}
<script src="/tool.js" defer></script>
<script src="/tattoo-design-generator/tdg.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(slug + '/index.html', page({
    head: baseHead({ title: P.title, meta: P.meta, path: '/' + slug + '/' }) + '\n' + schemas + '\n' + gtag() + '\n<style>' + GROWTH_CSS + '</style>',
    body,
  }));
  // client script emitted beside the page (writeFileSync directly — not counted in `written`)
  const tdgJsPath = join(DIST, slug, 'tdg.js');
  mkdirSync(dirname(tdgJsPath), { recursive: true });
  writeFileSync(tdgJsPath, TDG_SCRIPT);

  // ===== 增长·2026-12-28 (task_6cd456121be94cdebe63): /tattoo-text-generator/ =====
  // This route shipped only as a Next.js App Router page (app/tattoo-text-generator/page.tsx) —
  // a structure this pure-static build never renders — so although the page code, its inbound
  // links and the app/sitemap.ts entry were all in the repository, production returned 404 for
  // https://tattooletter.site/tattoo-text-generator/. Root cause is the same as the 12-18
  // alternatives/price-calculator 404s: scripts/build.mjs had no output step for the route and
  // no requiredArtifact guard for it, so the static file was never generated. Re-landed here as
  // a bespoke build block (12-11 growth-page port precedent), kept INSIDE the
  // /tattoo-design-generator/ block scope so the static TattooDesignGenerator markup
  // (tdgStyleSel/tdgFontSel/tdgInkSwatches/tdgBgSwatches/tdgDefault) and its vanilla client
  // script (TDG_SCRIPT) are reused verbatim — the page embeds the identical generator
  // component; only metadata, scoped CSS and article copy differ. Copy is ported verbatim from
  // app/tattoo-text-generator/page.tsx (hero, worked examples, style picker, placement notes,
  // FAQ, cross-links); internal hrefs use the site's trailing-slash canonical form. Analytics
  // ride the standard page() shell (baseHead + gtag + Plausible + CF beacon + Clarity/GTM),
  // and the generator client keeps reporting page_view/copy_text/download/preview_triggered
  // through the existing /analytics/track.js helper. No existing page output, analytics tag
  // or event interface changes; the requiredArtifact guard below covers the regression.
  {
    const TTG_CSS = `
/* 增长·2026-12-28: /tattoo-text-generator/ scoped CSS — verbatim from app/tattoo-text-generator/page.tsx pageCss */
.ttg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ttg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ttg-hero p{font-size:18px;color:#4c463a;margin:0}
.ttg-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ttg-cta:hover{opacity:.9}
.ttg-tool{margin:26px 0 8px;scroll-margin-top:24px}
.ttg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ttg-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.ttg-article p{margin:0 0 14px}
.ttg-article ol,.ttg-article ul{margin:0 0 16px;padding-left:22px}
.ttg-article li{margin:0 0 8px}
.ttg-article a{color:#6d4a1f}
.ttg-examples{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ttg-examples li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ttg-examples strong{display:block;margin-bottom:4px;font-size:17px}
.ttg-examples span{display:block;font-size:14px;color:#6b6455}
.ttg-styles{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ttg-styles li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.ttg-styles a{font-weight:700;color:#1c1a16;text-decoration:none}
.ttg-styles a:hover{text-decoration:underline}
.ttg-styles span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.ttg-faq h3{font-size:17px;margin:20px 0 6px}
.ttg-faq p{margin:0 0 12px}
.ttg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ttg-footer a{color:#6d4a1f}
`;
    // Original worked examples + style-picker entries, verbatim from page.tsx EXAMPLES / STYLE_LINKS.
    const TTG_EXAMPLES = [
      { text: 'Maria — script', note: 'A single flowing name: connected script carries a first name at wrist or forearm size, and the long entry and exit strokes give it the movement typed letters never have.' },
      { text: '12.08.2019 — typewriter or bold serif', note: 'Dates live and die by even digit width. Minimal caps and serif families keep every numeral the same height, so a birthdate stays legible at 1–2 cm on a finger or inner arm.' },
      { text: 'Carpe diem — classic serif', note: 'A motto in Roman capitals reads as a statement. Capitals hold their shape at a distance, which is why a phrase this length wears serif so well across a forearm.' },
      { text: 'M + J — handwriting', note: 'Two initials in pen-note strokes make a small, personal matching piece. The irregular baseline is the charm — keep the size modest and place it where the skin stays flat.' },
      { text: 'Family — Old English', note: 'Dense blackletter wants room: bold traditional caps carry a chest or outer-forearm piece, but the same word melts into texture when it shrinks below 3 cm.' },
    ];
    const TTG_STYLE_LINKS = [
      { name: 'Script & fine cursive', blurb: 'Connected, hand-drawn flow — the classic pick for first names and single words at small sizes.' },
      { name: 'Old English & blackletter', blurb: 'Bold traditional caps with chest-piece energy — give them 3 cm or more or they merge into texture.' },
      { name: 'Classic serif', blurb: 'Timeless Roman capitals that stay legible at almost any size — the safe pick for mottos and dates.' },
      { name: 'Typewriter & minimal caps', blurb: 'Quiet, even letterforms for dates, coordinates and other small placements.' },
      { name: 'Handwriting', blurb: 'Personal pen-note strokes for initials, small matching pieces and memorial work.' },
    ];
    const ttgExamples = TTG_EXAMPLES.map(e =>
      `      <li><strong>${esc(e.text)}</strong><span>${esc(e.note)}</span></li>`).join('\n');
    const ttgStyleCards = TTG_STYLE_LINKS.map(s =>
      `      <li><a href="/lettering-styles/">${esc(s.name)}</a><span>${esc(s.blurb)}</span></li>`).join('\n');
    const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Text Generator', null]])}
<main class="ttg-page">
  <header class="ttg-hero">
    <h1>Tattoo Text Generator</h1>
    <p>
      Type any name, date or phrase and see it rendered in real tattoo
      fonts — script, Old English, serif, typewriter and handwriting — on a
      preview you can set to skin tone. Free and browser-based: pick the
      style that fits your wording, then export a print-ready file your
      artist can trace.
    </p>
    <a class="ttg-cta" href="#ttg-tool">Generate your tattoo text</a>
  </header>

  <section id="ttg-tool" class="ttg-tool" aria-label="Tattoo text generator">
    <div class="tool tdg-tool">
      <div class="inputrow">
        <input type="text" id="tdgText" placeholder="Your name or phrase…" maxlength="40" aria-label="Your text" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">Type a name, a date, or a short quote — the canvas redraws live.</span>
      </div>
      <div class="tdg-controls">
        <div class="tdg-field"><label class="tdg-lab" for="tdgStyle">Style</label>${tdgStyleSel}</div>
        <div class="tdg-field"><label class="tdg-lab" for="tdgFont">Font</label>${tdgFontSel}</div>
        <div class="tdg-field"><label class="tdg-lab" for="tdgSize">Letter size (<span id="tdgSizeOut">110px</span>)</label>
          <div class="tdg-size"><input type="range" id="tdgSize" min="48" max="220" step="4" value="110" aria-label="Letter size"><span class="helper">48–220px · long words auto-shrink to fit</span></div>
        </div>
        <div class="tdg-field"><span class="tdg-lab" id="tdgInkLab">Ink color</span>
          <div class="tdg-swatches" role="group" aria-labelledby="tdgInkLab">${tdgInkSwatches}</div>
        </div>
        <div class="tdg-field"><span class="tdg-lab" id="tdgBgLab">Background</span>
          <div class="tdg-swatches" role="group" aria-labelledby="tdgBgLab">${tdgBgSwatches}</div>
        </div>
      </div>
      <div class="tdg-canvas-wrap">
        <canvas id="tdgCanvas" width="1200" height="450" class="tdg-canvas" role="img" aria-label="Live tattoo design preview — type your text to redraw it here"></canvas>
      </div>
      <p class="helper" id="tdgStatus" aria-live="polite" style="margin-top:10px">Loading Alex Brush from /fonts…</p>
      <div class="tdg-acts">
        <button class="btn" type="button" id="tdgCopy">Copy text</button>
        <button class="btn" type="button" id="tdgPng">Download PNG</button>
        <button class="btn" type="button" id="tdgSvg">Download SVG</button>
        <span class="helper">PNG exports at 2400×900 · SVG embeds the font · everything renders in your browser</span>
      </div>
      <p class="helper" id="tdgNotice" aria-live="polite" style="min-height:18px"></p>
      <p class="helper" id="tdgHint">${esc(tdgDefault.hint)} Long words auto-shrink to fit the canvas; exports match the preview on a 1200×450 canvas, with PNG saved at double resolution.</p>
      <div class="adslot" aria-hidden="true"></div>
    </div>
  </section>

  <article class="ttg-article">
    <h2>Turn any text into tattoo lettering</h2>
    <p>
      Typed text and tattoo lettering are two different languages. The
      words in your notes app sit flat on a white screen; a tattoo has to
      carry those same words on skin that curves, moves and catches light,
      with stroke weight and spacing that survive years of wear. This
      tattoo text generator closes that gap: type your wording once and it
      is rendered in real tattoo font files — the same fonts this site
      ships everywhere — so what you are judging is the lettering itself,
      not a placeholder.
    </p>
    <p>
      Nothing here is a generic font swap. Every family below was drawn for
      ink: connected script with entry and exit strokes, blackletter caps
      with the density traditional chest pieces are built on, Roman
      capitals that hold their shape at a distance. Set the canvas
      background to <em>Skin tone</em> to see how the lettering reads on
      your placement, or to <em>Transparent</em> for a clean line drawing
      your artist can trace as a stencil.
    </p>

    <h2>How to generate your tattoo text</h2>
    <ol>
      <li>
        <strong>Type your text</strong> — a first name, a full name, a
        date, coordinates or a short motto. Long words auto-shrink to fit
        the canvas, and around thirty characters is the sweet spot for a
        line that stays legible.
      </li>
      <li>
        <strong>Pick a style and font</strong>, then fine-tune the ink
        color and background — the skin-tone background previews the
        ink-on-skin read, and the transparent one gives your artist a
        stencil-ready line drawing.
      </li>
      <li>
        <strong>Export the design</strong> as a print-ready PNG or SVG with
        the font embedded and hand the file to your artist. Nothing is
        committed until you export, and nothing you type is uploaded in the
        meantime.
      </li>
    </ol>

    <h2>Tattoo text examples to start from</h2>
    <p>
      Not every wording suits every style — half of a bad name tattoo is a
      style mismatch. These original starting points pair common wordings
      with the family that carries them; type each one into the generator
      above and compare:
    </p>
    <ul class="ttg-examples">
${ttgExamples}
    </ul>

    <h2>Which tattoo text style fits your wording</h2>
    <p>
      The generator renders the main tattoo lettering families, and each
      earns its place differently:
    </p>
    <ul class="ttg-styles">
${ttgStyleCards}
    </ul>
    <p>
      The full family-by-family comparison — with examples for every style
      — lives on the <a href="/lettering-styles/">lettering styles</a>
      page, and if you are choosing glyphs as well as fonts, the
      <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>
      breaks the characters down letter by letter.
    </p>

    <h2>From generated text to real ink</h2>
    <p>
      The export is the deliverable. Because the tool draws your wording
      with real font files, the PNG and SVG it produces carry exact
      letterform curves, consistent stroke weight and even spacing on a
      plain background, sized with the slider for the placement you plan to
      wear. That file is what your artist traces — a screenshot of styled
      text never is.
    </p>
    <p>
      If what you want first is text you can paste — into a bio, a direct
      message, a comment draft — that is a different tool with a different
      output: the
      <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>
      turns your wording into styled unicode characters that travel as
      plain text. Sketch the wording there; make the appointment with the
      file you export here.
    </p>

    <h2>Size and placement for generated text</h2>
    <p>
      Match the size to the placement before you export. Wrist, finger and
      inner-arm pieces stay legible at roughly 1–2&nbsp;cm of letter
      height, which favors fine cursive and typewriter families — dense
      blackletter merges into texture at that size. Forearm, chest and
      shoulder pieces have room for script and Old English at 3&nbsp;cm and
      up, and ribs and the back favor larger, flowing lines that follow the
      body. For placement-by-placement numbers, the
      <a href="/tattoo-size-chart/arm/">arm tattoo size chart</a> and the
      <a href="/tattoo-size-chart/wrist/">wrist tattoo size chart</a> list
      the exact widths to set before you export.
    </p>

    <h2>Tattoo text generator FAQ</h2>
    <div class="ttg-faq">
      <h3>Is this tattoo text generator free?</h3>
      <p>
        Yes. It runs entirely in your browser — no account, no watermark
        and no limit on how many names, dates or phrases you try in every
        style. Your first exported design is free.
      </p>
      <h3>What text can I put in?</h3>
      <p>
        Any wording that fits one tattoo line: a first name, a full name, a
        date, coordinates or a short motto. Long words auto-shrink to fit
        the canvas, and around thirty characters is where a line stops
        reading clearly at real placement sizes — shorter usually looks
        better.
      </p>
      <h3>Will the finished tattoo look exactly like the preview?</h3>
      <p>
        The fonts are real, but skin moves: expect your artist to adjust
        curve and line weight to the placement, and the exported file gives
        them the exact letterforms to adjust from. For the deeper
        walkthrough on matching typefaces to placement and skin, read the
        <a href="/tattoo-design-font-generator/">tattoo design font generator</a>
        guide.
      </p>
      <h3>Can I copy the generated text and paste it into Instagram or my notes?</h3>
      <p>
        The tool above outputs a design file, not styled characters — a
        stencil needs true curves that pasted text cannot carry. If you
        want the wording as copyable text, the
        <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tattoo font generator</a>
        renders the same wording in eight styles you can paste anywhere
        plain text is accepted.
      </p>
      <h3>Which style works best for a name tattoo?</h3>
      <p>
        For most first names, script — the connected strokes carry a single
        word well at small sizes. If the name has to stay legible at a
        glance, classic serif caps are the safe pick. Compare the families
        side by side on the <a href="/lettering-styles/">lettering styles</a>
        page, and check individual letters on the
        <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
      </p>
      <h3>Can the same text be drawn to read upside down?</h3>
      <p>
        Not by a straight render — that is an ambigram, a deliberately
        constructed design in which one layout carries two readings. If you
        want a name that works upright and inverted, the
        <a href="/ambigram-tattoo-generator/">ambigram tattoo generator</a>
        builds exactly that.
      </p>
      <h3>Can I generate tattoo text in Arabic script?</h3>
      <p>
        Yes — but do not trust a generic font swap with it: Arabic
        lettering runs right-to-left and its letters change shape with the
        words around them. The
        <a href="/arabic-tattoo-generator/">arabic tattoo generator</a>
        renders verified right-to-left calligraphy for names and short
        phrases.
      </p>
    </div>

    <h2>Keep exploring tattoo lettering</h2>
    <ul>
      <li>
        Start over from the <a href="/">tattoo lettering generator</a>
        home page — type your name straight into the main tool.
      </li>
      <li>
        Turn a word or a date into dots and dashes with the
        <a href="/morse-code-tattoo-generator/">morse code tattoo generator</a>.
      </li>
      <li>
        Weighing delicate linework instead? Read the
        <a href="/fine-line-tattoo-lettering/">fine line tattoo lettering</a>
        guide.
      </li>
      <li>
        Budget the piece before you book with the
        <a href="/tattoo-price-calculator/">tattoo price calculator</a>.
      </li>
    </ul>
  </article>

  <footer class="ttg-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/tattoo-text-generator/tdg.js" defer></script>
<script src="/r17.js" defer></script>
`;
    write('tattoo-text-generator/index.html', page({
      head: baseHead({
        title: 'Tattoo Text Generator — Turn Any Text into Tattoo Lettering',
        meta: 'Free tattoo text generator: type a name, date or phrase and see it rendered instantly in real tattoo fonts — script, Old English, serif, typewriter and handwriting — with original wording examples, style-by-style guidance, placement notes and the answers people need before the text goes on skin.',
        path: '/tattoo-text-generator/',
      }) + '\n' + gtag() + '\n<style>' + TTG_CSS + GROWTH_CSS + '</style>',
      body,
    }));
    // client script beside the page — same generator behavior as /tattoo-design-generator/tdg.js
    // (both copies are written from the single TDG_SCRIPT source above, so they cannot drift)
    const ttgJsPath = join(DIST, 'tattoo-text-generator', 'tdg.js');
    mkdirSync(dirname(ttgJsPath), { recursive: true });
    writeFileSync(ttgJsPath, TDG_SCRIPT);
  }
}

// --- /tattoo-design-font-generator/ (guide page; ports app/tattoo-design-font-generator/page.tsx
//     + the TattooDesignFontPreview sample board as static HTML + tdfp.js) ---
{
  const P = C.TDFG_PAGE;
  const slug = P.slug;
  const TDFP_FONTS = [
    { id: 'Alex Brush', label: 'Alex Brush', category: 'Script', file: '/fonts/AlexBrush-400-normal.woff2', weight: 400 },
    { id: 'Sacramento', label: 'Sacramento', category: 'Fine Cursive', file: '/fonts/Sacramento-400-normal.woff2', weight: 400 },
    { id: 'UnifrakturCook', label: 'UnifrakturCook', category: 'Old English', file: '/fonts/UnifrakturCook-700-normal.woff2', weight: 700 },
    { id: 'Pirata One', label: 'Pirata One', category: 'Old English', file: '/fonts/PirataOne-400-normal.woff2', weight: 400 },
    { id: 'Cinzel', label: 'Cinzel', category: 'Classic Serif', file: '/fonts/Cinzel-700-normal.woff2', weight: 700 },
    { id: 'Bungee', label: 'Bungee', category: 'Bold', file: '/fonts/Bungee-400-normal.woff2', weight: 400 },
    { id: 'Special Elite', label: 'Special Elite', category: 'Typewriter', file: '/fonts/SpecialElite-400-normal.woff2', weight: 400 },
    { id: 'Caveat', label: 'Caveat', category: 'Handwriting', file: '/fonts/Caveat-400-normal.woff2', weight: 400 },
  ];
  const tdfpCards = TDFP_FONTS.map(f => `      <div class="card" data-font="${esc(f.id)}" data-weight="${f.weight}" data-file="${esc(f.file)}">
        <div class="samp tdfp-sample" style="font-family:'${esc(f.id)}',cursive;font-weight:${f.weight};font-size:34px">Your Name</div>
        <div class="meta"><span class="name">${esc(f.label)} · ${esc(f.category)}</span>
          <span class="acts"><span class="helper tdfp-note">Loading…</span></span></div>
      </div>`).join('\n');
  // Live sample board client (port of TattooDesignFontPreview.tsx, vanilla JS).
  const TDFP_SCRIPT = `(function () {
  'use strict';
  var input = document.getElementById('tdfpText');
  var range = document.getElementById('tdfpSize');
  var out = document.getElementById('tdfpSizeOut');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.tdfp-grid .card[data-font]'));
  if (!input || !cards.length) return;
  // Event reporting funnel: the shared helper module src/analytics/track.js (same
  // pattern as cp.js and r201.js). page_view when the route's view happens;
  // preview_triggered debounced on real typing — never on load.
  var trackReady = import('/analytics/track.js').catch(function () {}).then(function () {
    return window.tlgTrack;
  });
  trackReady.then(function (T) { if (T) T.pageView(); }).catch(function () {});
  function track(name, props) {
    trackReady.then(function (T) { if (T) T.event(name, props || {}); }).catch(function () {});
    // Clarity 漏斗标注 (change「正式站 Clarity 事件上报」): besides the events
    // POST delegated to /analytics/track.js, fire clarity("event", name) first,
    // then clarity("set", "funnel_step", name). Optional chaining + try/catch:
    // a silent no-op when Clarity is absent (or if ever evaluated outside a
    // browser, where window is undefined) — never throws; event semantics above
    // stay unchanged.
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch (e) { /* Clarity 未加载 — 静默放过 */ }
  }
  function text() {
    var v = (input.value || '').trim().slice(0, 30);
    return v || 'Your Name';
  }
  function render() {
    var size = range ? Number(range.value) : 34;
    if (out) out.textContent = size + 'px';
    cards.forEach(function (card) {
      var s = card.querySelector('.tdfp-sample');
      if (!s) return;
      s.textContent = text();
      s.style.fontSize = size + 'px';
    });
  }
  var pending = null;
  input.addEventListener('input', function () {
    if (input.value.length > 30) input.value = input.value.slice(0, 30);
    render();
    clearTimeout(pending);
    pending = setTimeout(function () {
      if (input.value.trim()) track('preview_triggered');
    }, 900);
  });
  if (range) range.addEventListener('input', render);
  // Per-card honest load state: fonts.css @font-face first, direct woff2 fallback.
  cards.forEach(function (card) {
    var note = card.querySelector('.tdfp-note');
    var fam = card.getAttribute('data-font');
    var weight = card.getAttribute('data-weight') || '400';
    var file = card.getAttribute('data-file') || '';
    function mark(ok) {
      if (note) note.textContent = ok ? 'Loaded from the site font library' : 'Fallback font — sample unavailable';
    }
    var spec = weight + ' 34px "' + fam + '"';
    var viaCss = (document.fonts && document.fonts.load)
      ? document.fonts.load(spec, 'Maria').then(function () {
          return !!(document.fonts.check && document.fonts.check(spec, 'Maria'));
        }).catch(function () { return false; })
      : Promise.resolve(false);
    var viaFile = new Promise(function (resolve) {
      try {
        if (typeof FontFace !== 'function' || !file) { resolve(false); return; }
        var face = new FontFace(fam, 'url(' + file + ')', { weight: weight });
        face.load().then(function (f) { document.fonts.add(f); resolve(true); }, function () { resolve(false); });
      } catch (e) { resolve(false); }
    });
    Promise.all([viaCss, viaFile]).then(function (r) { mark(r[0] === true || r[1] === true); });
  });
  render();
})();`;
  const schemas = [
    webAppSchema(P.h1, '/' + slug + '/'),
    faqSchemaJson(P.faq),
    breadcrumbSchema('Tattoo Design Font Generator', slug),
  ].map(schemaTag).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Design Font Generator', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>${esc(P.h1)}</h1>
    <p class="sub">${esc(P.sub)}</p>
    ${heroNotice('#faq')}
    <div class="tool tdfp-tool">
      <div class="inputrow">
        <input type="text" id="tdfpText" placeholder="Your name or phrase…" maxlength="30" aria-label="Your text" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">Type your wording — every sample below re-renders.</span>
      </div>
      <div class="inputrow" style="margin-top:10px">
        <label class="helper" for="tdfpSize" style="margin:0;align-self:center">Preview size (<span id="tdfpSizeOut">34px</span>)</label>
        <input type="range" id="tdfpSize" min="24" max="72" step="2" value="34" aria-label="Preview size">
        <a class="chip-link" href="/tattoo-design-generator/">Open the full tattoo design generator →</a>
      </div>
      <div class="tdfp-grid">
${tdfpCards}
      </div>
      <p class="helper" style="margin-top:12px">This board is a quick first look at the site's font library. The <a href="/tattoo-design-generator/">tattoo design generator</a> adds ink and background controls, auto-sizing for long words, copy-to-clipboard and print-ready PNG/SVG exports — free, no sign-up.</p>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>How to choose a tattoo design font</h2>
    <p class="answer">${escProse(P.answer)}</p>
    <div class="prose cols">
${renderSections(P.sections)}
    </div>
    <div class="divert">Chosen a direction? Render your wording with ink, background and export controls in the
      <a href="/tattoo-design-generator/">tattoo design generator →</a></div>
  </div>
</section>
${faqBlock(P.faq)}
<div class="finalcta">
  <div class="wrap">
    <h2>Chosen your font? Render the full design</h2>
    <a href="/tattoo-design-generator/">Open the tattoo design generator</a>
  </div>
</div>
${footer()}
<script src="/tool.js" defer></script>
<script src="/tattoo-design-font-generator/tdfp.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(slug + '/index.html', page({
    head: baseHead({ title: P.title, meta: P.meta, path: '/' + slug + '/' }) + '\n' + schemas + '\n' + gtag() + '\n<style>' + GROWTH_CSS + '</style>',
    body,
  }));
  const tdfpJsPath = join(DIST, slug, 'tdfp.js');
  mkdirSync(dirname(tdfpJsPath), { recursive: true });
  writeFileSync(tdfpJsPath, TDFP_SCRIPT);
}

// ===== 12-18 competitor comparisons + tattoo price calculator
//      (chg_de1c44fb998e4bf2bc50 — static-build port) =====
// These three routes shipped only as Next.js App Router files (app/**/page.tsx +
// content/pages/*/content.ts) — a structure this pure-static build never renders,
// so all three 404'd in production. They are re-landed here as bespoke build
// blocks (12-11 growth-pages port precedent): the authored content.ts is loaded
// at build time, the page.tsx markup, scoped CSS and the calculator estimator are
// ported verbatim, and every page rides the standard page() shell — baseHead SEO
// (title / meta description / trailing-slash canonical / OG + twitter cards),
// GA4 gtag, Plausible, the CF beacon and Clarity + GTM (the static equivalents of
// components/AnalyticsTags). Content-authored hrefs are normalized to the site's
// trailing-slash canonical form via withSlash(). footer._isHome is still true at
// this point in the script, so the fdisc FAQ link targets /#faq (these pages have
// no local #faq anchor). No existing page's output changes.

// Load a data-only content/pages/*/content.ts module at build time. Those files
// are TypeScript, but their only TS-specific syntax is `export type X = { ... };`
// alias blocks and `: SomeType` / `: SomeType[]` annotations on `export const` —
// strip exactly those two shapes, then evaluate the remainder as an ES module via
// a data: URL import (no temp files, no new dependencies). The tempered dot keeps
// each removal inside its own declaration, and the post-check turns any future
// over-eating into a loud build failure instead of silently missing exports.
async function loadPageContent(relPath) {
  const src = readFileSync(join(ROOT, relPath), 'utf8');
  const js = src
    .replace(/^[ \t]*export type \w+ = \{(?:(?!export)[\s\S])*?\};[ \t\r]*$/gm, '')
    .replace(/^([ \t]*export const \w+): \w+(?:\[\])? =/gm, '$1 =');
  if (!/^ *export const /m.test(js)) {
    throw new Error('build: ' + relPath + ' lost all export const declarations during TS stripping — update loadPageContent for this file shape.');
  }
  try {
    return await import('data:text/javascript;base64,' + Buffer.from(js, 'utf8').toString('base64'));
  } catch (err) {
    throw new Error('build: failed to evaluate ' + relPath + ' as JS after TS stripping (content files must stay data-only): ' + err.message);
  }
}

// content-authored hrefs ("/tattoo-price-calculator") → trailing-slash canonical form
const withSlash = p => (p === '/' || p.endsWith('/')) ? p : p + '/';

// Scoped page CSS, verbatim from app/alternatives/{tat-ink-ai,blackink-ai}/page.tsx
// (both pageCss blocks are identical). The trailing rule neutralizes this build's
// global section{margin-top} — that rule does not exist in the standalone Next
// layout the markup was authored against.
const ALT_CSS = `
.alt-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.alt-hero h1{font-size:38px;line-height:1.15;margin:0 0 12px}
.alt-hero p{font-size:18px;color:#4c463a;margin:0}
.alt-cta{display:inline-block;margin-top:18px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;text-decoration:none}
.alt-cta:hover{opacity:.9}
.alt-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.alt-article h3{font-size:17px;margin:20px 0 6px}
.alt-article p{margin:0 0 14px}
.alt-article a{color:#6d4a1f}
.alt-tablewrap{overflow-x:auto;margin:0 0 16px}
.alt-table{width:100%;border-collapse:collapse;font-size:15px}
.alt-table th,.alt-table td{border:1px solid #d9d2c0;padding:10px 12px;text-align:left;vertical-align:top}
.alt-table thead th{background:#f3edda}
.alt-table tbody th{background:#fffdf6;width:170px}
.alt-point{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:14px 16px;margin:0 0 14px}
.alt-point h3{margin:0 0 8px;font-size:17px}
.alt-point p{margin:0 0 8px}
.alt-point p:last-child{margin-bottom:0}
.alt-links{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.alt-links li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.alt-links a{font-weight:700;color:#1c1a16;text-decoration:none}
.alt-links a:hover{text-decoration:underline}
.alt-links span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.alt-outro{margin-top:36px}
.alt-outro h2{font-size:26px;margin:0 0 10px;line-height:1.25}
.alt-outro p{margin:0 0 14px}
.alt-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.alt-footer a{color:#6d4a1f}
/* build-port: neutralize the site-wide section{margin-top} inside the article */
.alt-article section{margin-top:0}
`;

// Scoped page CSS, verbatim from app/tattoo-price-calculator/page.tsx pageCss.
const TPC_CSS = `
.tpc-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tpc-hero h1{font-size:38px;line-height:1.15;margin:0 0 12px}
.tpc-hero p{font-size:18px;color:#4c463a;margin:0}
.tpc-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.tpc-cta:hover{opacity:.9}
.tpc-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tpc-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.tpc-article p{margin:0 0 14px}
.tpc-article ul{margin:0 0 16px;padding-left:22px}
.tpc-article li{margin:0 0 8px}
.tpc-article a{color:#6d4a1f}
.tpc-calc{margin:28px 0;padding:22px;border:1px solid #d9d2c0;border-radius:12px;background:#faf7ee}
.tpc-calc h2{margin-top:0}
.tpc-calc fieldset{border:1px solid #d9d2c0;border-radius:10px;margin:0 0 14px;padding:10px 14px 12px;background:#fffdf6}
.tpc-calc legend{font-weight:700;padding:0 6px}
.tpc-option{display:block;margin:6px 0;font-size:15px}
.tpc-option input{margin-right:8px}
.tpc-field-hint{font-size:13px;color:#6b6455;margin:4px 0 0}
.tpc-submit{display:inline-block;margin-top:6px;padding:12px 20px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:16px;border:none;cursor:pointer}
.tpc-submit:hover{opacity:.9}
.tpc-result{margin-top:18px;padding:16px;border-radius:10px;background:#fffdf6;border:1px solid #d9d2c0}
.tpc-result h3{margin:0 0 8px}
.tpc-range{font-size:30px;font-weight:800;margin:0 0 10px}
.tpc-hint{font-size:14px;color:#6b6455;margin:0 0 10px}
.tpc-note{font-size:13px;color:#6b6455;margin:0 0 6px}
.tpc-disclaimer{font-size:12px;color:#8a8272;margin:0}
.tpc-links{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.tpc-links li{border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6;padding:12px 14px}
.tpc-links a{font-weight:700;color:#1c1a16;text-decoration:none}
.tpc-links a:hover{text-decoration:underline}
.tpc-links span{display:block;font-size:14px;color:#6b6455;margin-top:2px}
.tpc-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tpc-footer a{color:#6d4a1f}
`;

// Estimator, verbatim from app/tattoo-price-calculator/page.tsx calculatorScript:
// billed hours per size band × placement/complexity multipliers × artist rate
// bracket, floored at the shop minimum, rounded to the nearest $10. Contains no
// &, < or > by design, so the body-inline <script> is byte-safe.
const TPC_CALC_SCRIPT = `
(function () {
  var HOURS = { small: [0.5, 0.75], medium: [1, 1.75], large: [1.75, 2.75], wrap: [2.5, 4] };
  var PLACE = { easy: 1, moderate: 1.1, hard: 1.25 };
  var STYLE = { simple: 1, medium: 1.15, ornate: 1.3 };
  var RATES = {
    budget: { min: 80, lo: 100, hi: 150 },
    standard: { min: 120, lo: 150, hi: 200 },
    specialist: { min: 150, lo: 200, hi: 300 }
  };
  var root = document.getElementById("tpc-form");
  var range = document.getElementById("tpc-range");
  var hint = document.getElementById("tpc-hint");
  if (!root) return;
  function pick(name) {
    var chosen = root.querySelector('input[name="' + name + '"]:checked');
    return chosen ? chosen.value : "";
  }
  function usd(n) {
    return "$" + Math.round(n / 10) * 10;
  }
  function estimate() {
    var size = pick("size");
    var place = pick("placement");
    var style = pick("complexity");
    var rate = pick("rate");
    if (!size || !place || !style || !rate) {
      range.textContent = "—";
      hint.hidden = false;
      return;
    }
    var hours = HOURS[size];
    var mult = PLACE[place] * STYLE[style];
    var r = RATES[rate];
    var lo = Math.max(r.min, hours[0] * r.lo * mult);
    var hi = Math.max(r.min, hours[1] * r.hi * mult);
    range.textContent = usd(lo) + " – " + usd(hi);
    hint.hidden = true;
  }
  root.addEventListener("change", estimate);
  var button = document.getElementById("tpc-submit");
  if (button) button.addEventListener("click", estimate);
})();
`;

// --- /alternatives/tat-ink-ai/ (ports app/alternatives/tat-ink-ai/page.tsx) ---
{
  const P = await loadPageContent(join('content', 'pages', 'alternatives-tat-ink-ai', 'content.ts'));
  // page.tsx EXTRA_LINKS: the tattoo price calculator completes the required
  // cross-link set (互链 + 首页/字体页/价格计算器页).
  const extraLinks = [
    {
      anchorText: 'tattoo price calculator',
      href: '/tattoo-price-calculator/',
      context: 'Estimate what the same lettering would cost at a tattoo shop — the price baseline any tool should be judged against.',
    },
  ];
  const introParas = P.intro.paragraphs.map(t => `      <p>${esc(t)}</p>`).join('\n');
  const colHead = P.comparisonTable.columns.map(c => `            <th scope="col">${esc(c)}</th>`).join('\n');
  const tableRows = P.comparisonTable.rows.map(r =>
    `            <tr><th scope="row">${esc(r.label)}</th><td>${esc(r.tatInk)}</td><td>${esc(r.ours)}</td></tr>`).join('\n');
  const deepSections = P.sections.map(sec =>
    `        <section>\n          <h2>${esc(sec.heading)}</h2>\n${sec.paragraphs.map(t => `          <p>${esc(t)}</p>`).join('\n')}\n        </section>`).join('\n');
  const faqItems = P.faqs.map(f =>
    `        <div>\n          <h3>${esc(f.question)}</h3>\n          <p>${esc(f.answer)}</p>\n        </div>`).join('\n');
  const relatedLinks = [...P.internalLinks, ...extraLinks].map(l =>
    `        <li><a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a><span>${esc(l.context)}</span></li>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['TattooLetter Generator vs tat.ink', null]])}
<main class="alt-page">
  <header class="alt-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>
  <article class="alt-article">
    <h2>${esc(P.intro.heading)}</h2>
${introParas}
    <h2>${esc(P.comparisonHeading)}</h2>
    <h3>${esc(P.comparisonTable.heading)}</h3>
    <p>${esc(P.comparisonTable.intro)}</p>
    <div class="alt-tablewrap">
      <table class="alt-table">
        <thead>
          <tr>
${colHead}
          </tr>
        </thead>
        <tbody>
${tableRows}
        </tbody>
      </table>
    </div>
${deepSections}
    <h2>${esc(P.faqHeading)}</h2>
${faqItems}
    <h2>Related pages and tools</h2>
    <ul class="alt-links">
${relatedLinks}
    </ul>
  </article>
  <section class="alt-outro">
    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>
  </section>
  <footer class="alt-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('alternatives/tat-ink-ai/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/alternatives/tat-ink-ai/' }) + '\n' + gtag() + '\n<style>' + ALT_CSS + '</style>',
    body,
  }));
}

// --- /alternatives/blackink-ai/ (ports app/alternatives/blackink-ai/page.tsx) ---
{
  const P = await loadPageContent(join('content', 'pages', 'alternatives-blackink-ai', 'content.ts'));
  // page.tsx EXTRA_LINKS: the companion tat.ink comparison + the font generator
  // guide complete the required cross-link set (互链 + 首页/字体页/价格计算器页).
  const extraLinks = [
    {
      anchorText: 'TattooLetter Generator vs tat.ink',
      href: '/alternatives/tat-ink-ai/',
      context: 'Companion comparison: the same side-by-side breakdown against tat.ink for readers weighing freemium lettering tools.',
    },
    {
      anchorText: 'tattoo design font generator',
      href: '/tattoo-design-font-generator/',
      context: 'Dedicated guide page: how to choose between script, blackletter, serif and minimalist styles and judge readability at real tattoo size.',
    },
  ];
  const paras = arr => arr.map(t => `      <p>${esc(t)}</p>`).join('\n');
  const points = P.comparisonPoints.map(pt =>
    `      <section class="alt-point">\n        <h3>${esc(pt.title)}</h3>\n        <p><strong>BlackInk AI:</strong> ${esc(pt.blackink)}</p>\n        <p><strong>tattooletter.site:</strong> ${esc(pt.ours)}</p>\n      </section>`).join('\n');
  const faqItems = P.faqs.map(f =>
    `        <div>\n          <h3>${esc(f.question)}</h3>\n          <p>${esc(f.answer)}</p>\n        </div>`).join('\n');
  const relatedLinks = [...P.internalLinks, ...extraLinks].map(l =>
    `        <li><a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a><span>${esc(l.context)}</span></li>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['BlackInk AI Alternative', null]])}
<main class="alt-page">
  <header class="alt-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>
  <article class="alt-article">
    <h2>${esc(P.intro.heading)}</h2>
${paras(P.intro.paragraphs)}
    <h2>${esc(P.comparisonHeading)}</h2>
${points}
    <h2>${esc(P.whenBlackink.heading)}</h2>
${paras(P.whenBlackink.paragraphs)}
    <h2>${esc(P.freeTierSection.heading)}</h2>
${paras(P.freeTierSection.paragraphs)}
    <h2>${esc(P.faqHeading)}</h2>
${faqItems}
    <h2>Related pages and tools</h2>
    <ul class="alt-links">
${relatedLinks}
    </ul>
  </article>
  <section class="alt-outro">
    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>
  </section>
  <footer class="alt-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('alternatives/blackink-ai/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/alternatives/blackink-ai/' }) + '\n' + gtag() + '\n<style>' + ALT_CSS + '</style>',
    body,
  }));
}

// --- /alternatives/inkstudio-ai/ (ports app/alternatives/inkstudio-ai/page.tsx;
//     change 竞品·inkstudio, chg_1505178111014c4fb360 — static-build port) ---
// This route shipped only as a Next.js App Router page: its page code,
// content.ts and app/sitemap.ts entry were all merged, but this pure-static
// build had no output step for it, so production GET /alternatives/inkstudio-ai/
// returned 404 (live-verified 2026-12-31) — the same root cause as the 12-18
// competitor port and the /tattoo-text-generator 404. Markup is ported verbatim
// from page.tsx: hero, side-by-side comparison table (inkstudio / ours columns),
// deep-dive sections, FAQ and related links (content internalLinks + page.tsx
// EXTRA_LINKS: font generator guide + price calculator), riding the same ALT_CSS
// template and page() shell as the two companion alternatives. Analytics tags,
// event endpoints and every other page's output are untouched; the sitemap gains
// the matching URL below.
{
  const P = await loadPageContent(join('content', 'pages', 'alternatives-inkstudio-ai', 'content.ts'));
  // page.tsx EXTRA_LINKS: the font generator guide and the price calculator
  // complete the required cross-link set (互链 + 首页/字体页/价格计算器页).
  const extraLinks = [
    {
      anchorText: 'tattoo design font generator',
      href: '/tattoo-design-font-generator/',
      context: 'Dedicated guide page: how to choose between script, blackletter, serif and minimalist styles and judge readability at real tattoo size.',
    },
    {
      anchorText: 'tattoo price calculator',
      href: '/tattoo-price-calculator/',
      context: 'Estimate what the same lettering would cost at a tattoo shop — the price baseline any tool should be judged against.',
    },
  ];
  const introParas = P.intro.paragraphs.map(t => `      <p>${esc(t)}</p>`).join('\n');
  const colHead = P.comparisonTable.columns.map(c => `            <th scope="col">${esc(c)}</th>`).join('\n');
  const tableRows = P.comparisonTable.rows.map(r =>
    `            <tr><th scope="row">${esc(r.label)}</th><td>${esc(r.inkstudio)}</td><td>${esc(r.ours)}</td></tr>`).join('\n');
  const deepSections = P.sections.map(sec =>
    `        <section>\n          <h2>${esc(sec.heading)}</h2>\n${sec.paragraphs.map(t => `          <p>${esc(t)}</p>`).join('\n')}\n        </section>`).join('\n');
  const faqItems = P.faqs.map(f =>
    `        <div>\n          <h3>${esc(f.question)}</h3>\n          <p>${esc(f.answer)}</p>\n        </div>`).join('\n');
  const relatedLinks = [...P.internalLinks, ...extraLinks].map(l =>
    `        <li><a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a><span>${esc(l.context)}</span></li>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['TattooLetter Generator vs InkStudio AI', null]])}
<main class="alt-page">
  <header class="alt-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>
  <article class="alt-article">
    <h2>${esc(P.intro.heading)}</h2>
${introParas}
    <h2>${esc(P.comparisonHeading)}</h2>
    <h3>${esc(P.comparisonTable.heading)}</h3>
    <p>${esc(P.comparisonTable.intro)}</p>
    <div class="alt-tablewrap">
      <table class="alt-table">
        <thead>
          <tr>
${colHead}
          </tr>
        </thead>
        <tbody>
${tableRows}
        </tbody>
      </table>
    </div>
${deepSections}
    <h2>${esc(P.faqHeading)}</h2>
${faqItems}
    <h2>Related pages and tools</h2>
    <ul class="alt-links">
${relatedLinks}
    </ul>
  </article>
  <section class="alt-outro">
    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="alt-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>
  </section>
  <footer class="alt-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('alternatives/inkstudio-ai/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/alternatives/inkstudio-ai/' }) + '\n' + gtag() + '\n<style>' + ALT_CSS + '</style>',
    body,
  }));
}

// --- /tattoo-price-calculator/ (ports app/tattoo-price-calculator/page.tsx; the
//     estimator ships inline below so the static artifact is fully interactive) ---
{
  const P = await loadPageContent(join('content', 'pages', 'tattoo-price-calculator', 'content.ts'));
  const CALC_FIELDS = ['size', 'placement', 'complexity', 'rate'];
  const fieldsets = CALC_FIELDS.map(key => {
    const f = P.calculator.fields[key];
    const opts = f.options.map(o =>
      `            <label class="tpc-option"><input type="radio" name="${key}" value="${esc(o.value)}"> ${esc(o.label)}</label>`).join('\n');
    return `          <fieldset class="tpc-field">
            <legend>${esc(f.label)}</legend>
${opts}
            <p class="tpc-field-hint">${esc(f.hint)}</p>
          </fieldset>`;
  }).join('\n');
  const introParas = P.intro.paragraphs.map(t => `          <p>${esc(t)}</p>`).join('\n');
  const factorBlocks = P.priceFactors.map(factor =>
    `          <div id="${esc(factor.id)}">\n            <h3>${esc(factor.heading)}</h3>\n${factor.paragraphs.map(t => `            <p>${esc(t)}</p>`).join('\n')}\n          </div>`).join('\n');
  const creditParas = P.creditsSection.paragraphs.map(t => `          <p>${esc(t)}</p>`).join('\n');
  const tpcLinks = P.internalLinks.map(l =>
    `          <li><a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a><span>${esc(l.context)}</span></li>`).join('\n');
  const tpcFaqs = P.faqs.map(f =>
    `          <div>\n            <h3>${esc(f.question)}</h3>\n            <p>${esc(f.answer)}</p>\n          </div>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Price Calculator', null]])}
<main class="tpc-page">
  <header class="tpc-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="tpc-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>
  <article class="tpc-article">
    <h2>${esc(P.intro.heading)}</h2>
${introParas}
    <h2>${esc(P.factorsHeading)}</h2>
${factorBlocks}
    <div class="tpc-calc" id="price-calculator">
      <h2>${esc(P.calculator.heading)}</h2>
      <p>${esc(P.calculator.intro)}</p>
      <div id="tpc-form">
${fieldsets}
        <button class="tpc-submit" id="tpc-submit" type="button">${esc(P.calculator.submitLabel)}</button>
        <div class="tpc-result">
          <h3>${esc(P.calculator.resultHeading)}</h3>
          <p class="tpc-range" id="tpc-range" aria-live="polite">—</p>
          <p class="tpc-hint" id="tpc-hint">Choose one option in each group above — the estimated range updates as you switch.</p>
          <p class="tpc-note">${esc(P.calculator.resultNote)}</p>
          <p class="tpc-disclaimer">${esc(P.calculator.disclaimer)}</p>
          <noscript><p class="tpc-field-hint">Turn on JavaScript to use the interactive calculator.</p></noscript>
        </div>
      </div>
    </div>
    <h2>${esc(P.creditsSection.heading)}</h2>
${creditParas}
    <h2>${esc(P.relatedLinksHeading)}</h2>
    <ul class="tpc-links">
${tpcLinks}
    </ul>
    <p>Not sure how wide your wording will run? The <a href="/tattoo-size-chart/arm/">arm tattoo size chart</a> lists typical lettering widths for forearm and upper-arm placements before you collect quotes.</p>
    <h2>${esc(P.faqHeading)}</h2>
${tpcFaqs}
    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="tpc-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>
  </article>
  <script>${TPC_CALC_SCRIPT}</script>
  <footer class="tpc-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-price-calculator/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/tattoo-price-calculator/' }) + '\n' + gtag() + '\n<style>' + TPC_CSS + '</style>',
    body,
  }));
}

// ===== 增长·12-31 (chg_7d55da18ec724cafbe53) — /aesthetic-font-generator/ + /aesthetic-bio-maker/ =====
// Two pure-frontend Unicode tool pages: character-map font conversion and bio
// template rendering, all client-side — zero API calls, zero keys, zero new
// service bindings. Landed here as bespoke build blocks (tattoo-text-generator
// port precedent) so this pure-Node SSG actually EMITS both routes: a route that
// exists only as an app/ Next.js page never ships from this build — exactly how
// /tattoo-text-generator 404'd in production. The shared Unicode engine has ONE
// source (AE_CORE_SRC): this SSR pass evaluates it via a data: URL import and
// writes the identical source to dist/ae-core.js, where both pages' module
// scripts import it in the browser — SSR rows and the live render cannot drift.
// The requiredArtifact guard below + scripts/verify.mjs §35 lock both paths
// (存在性 + 内容锚点). Internal links: the pages cross-link each other and
// back-link the cursive/handwriting style pages (social fancy-text → tattoo
// fonts funnel).
{
  // ae-core.js — aesthetic Unicode transform engine, one shared truth. Plain
  // per-character remapping: no network, no storage, no API. Unicode math
  // alphanumerics leave reserved slots where an exception glyph already exists
  // elsewhere (ℯ, ℊ, ℬ …) — the plain offset covers every non-exception letter.
  const AE_CORE_SRC = `function plainMap(base, upper) {
  var m = {};
  var off = upper ? 65 : 97;
  for (var k = 0; k < 26; k++) m[String.fromCharCode(off + k)] = String.fromCodePoint(base + k);
  return m;
}
function withExceptions(map, exc) {
  var out = {};
  for (var k in map) out[k] = (exc && exc[k]) || map[k];
  return out;
}
var SMALL_CAPS = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ꞯ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
var MAPS = {
  bold: { up: plainMap(0x1D400, true), lo: plainMap(0x1D41A, false), dig: 0x1D7CE },
  italic: { up: plainMap(0x1D434, true), lo: withExceptions(plainMap(0x1D44E, false), { h: 'ℎ' }), dig: null },
  sansbold: { up: plainMap(0x1D5D4, true), lo: plainMap(0x1D5EE, false), dig: 0x1D7EC },
  script: { up: withExceptions(plainMap(0x1D49C, true), { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ' }), lo: withExceptions(plainMap(0x1D4B6, false), { e: 'ℯ', g: 'ℊ' }), dig: null },
  boldscript: { up: plainMap(0x1D4D0, true), lo: plainMap(0x1D4EA, false), dig: null },
  fraktur: { up: withExceptions(plainMap(0x1D504, true), { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }), lo: plainMap(0x1D51E, false), dig: null },
  double: { up: withExceptions(plainMap(0x1D538, true), { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }), lo: plainMap(0x1D552, false), dig: 0x1D7D8 },
  mono: { up: plainMap(0x1D670, true), lo: plainMap(0x1D68A, false), dig: 0x1D7F6 }
};
function vaporChar(code) {
  return (code >= 0x21 && code <= 0x7E) ? String.fromCodePoint(code + 0xFEE0) : null;
}
function transform(style, text) {
  var chars = Array.from(String(text == null ? '' : text));
  if (style === 'vapor') return chars.map(function (c) { return vaporChar(c.charCodeAt(0)) || c; }).join('');
  if (style === 'spaced') return Array.from(transform('vapor', text)).join(' ');
  if (style === 'smallcaps') return chars.map(function (c) { return SMALL_CAPS[c.toLowerCase()] || c; }).join('');
  if (style === 'circled') {
    return chars.map(function (c) {
      if (c >= 'A' && c <= 'Z') return String.fromCodePoint(0x24B6 + c.charCodeAt(0) - 65);
      if (c >= 'a' && c <= 'z') return String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97);
      if (c >= '1' && c <= '9') return String.fromCodePoint(0x2460 + c.charCodeAt(0) - 49);
      if (c === '0') return '⓪';
      return c;
    }).join('');
  }
  var m = MAPS[style];
  if (!m) return chars.join('');
  return chars.map(function (c) {
    if (m.up[c]) return m.up[c];
    if (m.lo[c]) return m.lo[c];
    if (m.dig != null && c >= '0' && c <= '9') return String.fromCodePoint(m.dig + c.charCodeAt(0) - 48);
    return c;
  }).join('');
}
var STYLE_LABELS = [
  ['spaced', 'Aesthetic spaced'],
  ['vapor', 'Vaporwave'],
  ['script', 'Script'],
  ['boldscript', 'Bold script'],
  ['fraktur', 'Fraktur'],
  ['double', 'Double-struck'],
  ['smallcaps', 'Small caps'],
  ['circled', 'Circled'],
  ['bold', 'Bold serif'],
  ['italic', 'Italic serif'],
  ['sansbold', 'Bold sans'],
  ['mono', 'Monospace']
];
export { transform, STYLE_LABELS };
`;
  // Single source of truth: the SSR pass evaluates the exact source the browser gets.
  const aeCore = await import('data:text/javascript;base64,' + Buffer.from(AE_CORE_SRC, 'utf8').toString('base64'));
  write('ae-core.js', AE_CORE_SRC);

  // --- /aesthetic-font-generator/ — input → 12 Unicode styles, one-tap copy ---
  const AFG_SLUG = 'aesthetic-font-generator';
  const AFG_DEFAULT = 'aesthetic';
  const FAQ_AFG = [
    { q: 'Is this aesthetic font generator free?', a: 'Yes — it runs entirely in your browser. Every style is a character-for-character Unicode remap of whatever you type: nothing to install, no account, and no cap on how much you convert.' },
    { q: 'Where can I paste the converted text?', a: 'Anywhere plain text is accepted: Instagram bios and captions, TikTok, Discord messages and nicknames, Roblox chat and name changes, tweets and status fields. If a box accepts letters, it accepts these.' },
    { q: 'Why does the Aesthetic spaced style look so wide?', a: 'It swaps each letter for its fullwidth form and puts a space between them. Fullwidth characters were drawn for CJK text blocks, so they sit at an even rhythm — that even spacing is the vaporwave look.' },
    { q: 'Will these fonts work in Roblox or Discord?', a: 'Mostly, yes. Discord renders nearly all of them. Roblox chat accepts many Unicode letters, but some devices draw hollow boxes for the rarer math styles — if a style looks broken, switch to vaporwave or small caps.' },
    { q: 'Can I use these characters as a tattoo font?', a: 'Not for real ink — these are decorative screen characters, not letterforms drawn for skin. For a tattoo, pick a style on the lettering generator home page and download a print-ready file for your artist.' },
  ];
  const AFG_SCRIPT = `import { transform } from '/ae-core.js';

(function () {
  'use strict';
  var input = document.getElementById('afgText');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.cprow[data-style]'));
  if (!input || !rows.length) return;
  function render() {
    var raw = (input.value || '').slice(0, 40);
    var shown = raw.trim() ? raw : 'aesthetic';
    rows.forEach(function (row) {
      var out = row.querySelector('.txt');
      if (out) out.textContent = transform(row.getAttribute('data-style'), shown);
    });
  }
  input.addEventListener('input', render);
  render();
  rows.forEach(function (row) {
    var btn = row.querySelector('.ae-copy');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var txt = row.querySelector('.txt');
      var value = txt ? txt.textContent : '';
      var restore = function (done) {
        btn.textContent = done ? 'Copied ✓' : 'Select & copy';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { restore(true); }, function () { restore(false); });
      } else {
        restore(false);
      }
    });
  });
})();
`;
  const afgRows = aeCore.STYLE_LABELS.map(([id, label]) =>
    `      <div class="cprow" data-style="${id}"><span class="lbl">${esc(label)}</span><span class="txt">${esc(aeCore.transform(id, AFG_DEFAULT))}</span><button class="ae-copy" type="button">Copy</button></div>`
  ).join('\n');
  const afgSchemas = [
    webAppSchema('Aesthetic Font Generator', '/' + AFG_SLUG + '/'),
    faqSchemaJson(FAQ_AFG),
    breadcrumbSchema('Aesthetic Font Generator', AFG_SLUG),
  ].map(schemaTag).join('\n');
  const afgBody = `
${header()}
${crumbR17([['Home', '/'], ['Aesthetic Font Generator', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>Aesthetic Font Generator</h1>
    <p class="sub">Type anything and convert it to vaporwave, script, fraktur and more Unicode font styles — copy and paste into Instagram, Discord, TikTok or Roblox.</p>
    ${heroNotice('#faq')}
    <div class="tool">
      <div class="inputrow">
        <input type="text" id="afgText" placeholder="Type your text…" maxlength="40" aria-label="Your text" value="${esc(AFG_DEFAULT)}" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">Every style re-renders as you type — nothing leaves your browser.</span>
      </div>
      <div class="cplist">
${afgRows}
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is an aesthetic font generator?</h2>
    <p class="answer">It remaps the letters you type into decorative Unicode characters — fullwidth vaporwave, script, fraktur, small caps and more — so the styled text travels as plain text and pastes straight into bios, captions and chat boxes.</p>
    <div class="prose cols">
      <p>Every style above is a character map, not a font file: the letters you copy are real Unicode code points, so they keep their look in an Instagram bio, a Discord message or a Roblox rename without the app on the other end carrying anything.</p>
      <p>The spaced aesthetic style is the one you have seen across TikTok comments — fullwidth letters separated by spaces. Script and fraktur borrow their letterforms from the mathematical alphabets, which is why they read as fancy handwriting or gothic print.</p>
      <p>Want the same energy for a whole profile? The <a href="/aesthetic-bio-maker/">aesthetic bio maker</a> combines templates, symbols and these font styles into a finished bio. Staying closer to ink? The <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tattoo font generator</a> converts text with a tattoo flavor instead.</p>
      <p>These characters are for screens. If a real needle is the plan, browse <a href="/cursive-tattoo-lettering/">cursive tattoo lettering</a> or <a href="/handwriting-tattoo-lettering/">handwriting tattoo lettering</a> — the same playful letterforms, drawn as fonts your artist can trace.</p>
    </div>
    <div class="divert">Taking the aesthetic to your whole profile? <a href="/aesthetic-bio-maker/">Build the bio to match →</a></div>
  </div>
</section>
${faqBlock(FAQ_AFG, true)}
<div class="finalcta">
  <div class="wrap">
    <h2>Turn the fancy text into real tattoo lettering</h2>
    <a href="/">Start with your name</a>
  </div>
</div>
${footer()}
<script src="/tool.js" defer></script>
<script type="module" src="/${AFG_SLUG}/afg.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(AFG_SLUG + '/index.html', page({
    head: baseHead({
      title: 'Aesthetic Font Generator – Vaporwave & Fancy Text Copy Paste',
      meta: 'Convert any text into aesthetic Unicode font styles — vaporwave, script, fraktur, small caps and more — and paste it into Instagram, Discord, TikTok or Roblox. Free.',
      path: '/' + AFG_SLUG + '/',
    }) + '\n' + afgSchemas + '\n' + gtag(),
    body: afgBody,
  }));
  write(AFG_SLUG + '/afg.js', AFG_SCRIPT);

  // --- /aesthetic-bio-maker/ — template library × platform + symbols + preview ---
  const ABM_SLUG = 'aesthetic-bio-maker';
  const ABM_DEFAULT_NAME = 'Luna';
  const BIO_TEMPLATES = [
    { id: 'ig1', platform: 'Instagram', label: 'IG · golden hour', text: '✧ {name} ✧\n˚₊· ͟͟͞͞➳ collecting golden hours & soft playlists\n♡ softly chaotic since day one' },
    { id: 'ig2', platform: 'Instagram', label: 'IG · film diary', text: '୨୧ ┈┈┈┈┈┈┈┈┈┈┈┈ ୨୧\n{name} · they/them\n✎ film photos & 3am thoughts\n↳ new post every friday' },
    { id: 'tt1', platform: 'TikTok', label: 'TT · daily finds', text: '⋆ {name} ⋆\n⤷ daily aesthetic finds\n⤷ all original, no reposts\n⤷ posting at 2am as usual' },
    { id: 'tt2', platform: 'TikTok', label: 'TT · 2am posts', text: '︵︵︵︵︵︵︵︵︵︵\n {name} ˚ ༘♡\n⎯ dancing badly, lip-syncing proudly ⎯' },
    { id: 'dc1', platform: 'Discord', label: 'DC · server mod', text: '[ {name} ]\n‣ mod of two servers\n‣ online after midnight\n‣ professional vibe curator' },
    { id: 'dc2', platform: 'Discord', label: 'DC · about me', text: '✦ {name} — about me ✦\n⌁ gaming · lo-fi · late-night chats\n⌁ ping me, I probably muted everything' },
    { id: 'rb1', platform: 'Roblox', label: 'RBX · obby runner', text: '▶ {name}\n▸ obby speedrunner\n▸ trades: open\n▸ building the dream tycoon' },
    { id: 'rb2', platform: 'Roblox', label: 'RBX · fashion run', text: '★ {name} ★\n▸ dress to impress regular\n▸ friend requests: open\n▸ kind in chat, ruthless in obbies' },
  ];
  const BIO_SYMBOLS = ['✦', '✧', '⋆', '♡', '❥', '✿', '☾', '➳', '‧₊˚', '˚₊·'];
  const BIO_FONTS = [['plain', 'Plain'], ['spaced', 'Aesthetic spaced'], ['vapor', 'Vaporwave'], ['script', 'Script'], ['smallcaps', 'Small caps'], ['bold', 'Bold']];
  const composeBio = (tplId, name, font) => {
    const tpl = BIO_TEMPLATES.find(t => t.id === tplId) || BIO_TEMPLATES[0];
    const body = tpl.text.split('{name}').join(name || 'your name');
    return font && font !== 'plain' ? aeCore.transform(font, body) : body;
  };
  const tplButtons = BIO_TEMPLATES.map((t, i) =>
    `        <button class="ae-chip" type="button" data-tpl="${t.id}" data-platform="${t.platform}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(t.label)}</button>`
  ).join('\n');
  const fontButtons = BIO_FONTS.map(([id, label], i) =>
    `        <button class="ae-chip" type="button" data-biofont="${id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(label)}</button>`
  ).join('\n');
  const symButtons = BIO_SYMBOLS.map(s =>
    `        <button class="ae-chip ae-sym" type="button" data-sym="${esc(s)}" aria-label="Add symbol ${esc(s)}">${esc(s)}</button>`
  ).join('\n');
  const ABM_SCRIPT = `import { transform } from '/ae-core.js';

var TEMPLATES = ${JSON.stringify(BIO_TEMPLATES)};
var nameInput = document.getElementById('abmName');
var out = document.getElementById('abmOut');
var copyBtn = document.getElementById('abmCopy');
var resetBtn = document.getElementById('abmReset');
var tplWrap = document.getElementById('abmTpls');
var fontWrap = document.getElementById('abmFonts');
var symWrap = document.getElementById('abmSyms');
if (nameInput && out && tplWrap) {
  var state = { tpl: TEMPLATES[0].id, font: 'plain', syms: [] };
  function template() {
    for (var i = 0; i < TEMPLATES.length; i++) {
      if (TEMPLATES[i].id === state.tpl) return TEMPLATES[i];
    }
    return TEMPLATES[0];
  }
  function compose() {
    var name = (nameInput.value || '').trim().slice(0, 30) || 'your name';
    var body = template().text.split('{name}').join(name);
    if (state.syms.length) body += '\\n' + state.syms.join(' ');
    return state.font === 'plain' ? body : transform(state.font, body);
  }
  function mark(wrap, attr, value) {
    Array.prototype.forEach.call(wrap.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute(attr) === value ? 'true' : 'false');
    });
  }
  function render() {
    out.textContent = compose();
    mark(tplWrap, 'data-tpl', state.tpl);
    if (fontWrap) mark(fontWrap, 'data-biofont', state.font);
  }
  tplWrap.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tpl]');
    if (b) { state.tpl = b.getAttribute('data-tpl'); render(); }
  });
  if (fontWrap) fontWrap.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-biofont]');
    if (b) { state.font = b.getAttribute('data-biofont'); render(); }
  });
  if (symWrap) symWrap.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-sym]');
    if (b) { state.syms.push(b.getAttribute('data-sym')); render(); }
  });
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state.tpl = TEMPLATES[0].id;
    state.font = 'plain';
    state.syms = [];
    nameInput.value = '';
    render();
  });
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var value = out.textContent || '';
    var restore = function (done) {
      copyBtn.textContent = done ? 'Copied ✓' : 'Select & copy';
      setTimeout(function () { copyBtn.textContent = 'Copy bio'; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () { restore(true); }, function () { restore(false); });
    } else {
      restore(false);
    }
  });
  render();
}
`;
  // 增长·12-31 repair (task_preview_repair_7d55da18ec724cafbe53): FAQ_ABM was
  // referenced below but never defined, so `NEXT_PUBLIC_BUILD_ENV=preview npm run build`
  // died with "ReferenceError: FAQ_ABM is not defined" before dist was produced.
  // Defined here in the {q, a} object shape faqBlock()/faqSchemaJson() expect.
  const FAQ_ABM = [
    { q: 'Is this aesthetic bio maker free?', a: 'Yes — it runs entirely in your browser. Templates, symbols and font styles are combined locally and the finished bio is copied straight to your clipboard: no account, no watermark, nothing stored or sent.' },
    { q: 'Do these bio fonts work on Instagram, Discord and TikTok?', a: 'Instagram, Discord and TikTok accept these Unicode letters in bios and display names. Roblox filters many styled letters, so test a short styled name there first — the divider and flourish symbols usually survive everywhere.' },
    { q: 'Why do some letters show as empty boxes on my phone?', a: 'A device without a font glyph for that character draws an empty box (tofu). Every style here maps to real Unicode letters, but older system fonts may not draw all of them — switch to a heavier style like small caps or bold and the boxes disappear.' },
    { q: 'How do the divider symbols work?', a: 'Tap a symbol to add it as its own line at the end of the bio, and Start over clears everything back to the plain template. Dividers and flourishes sit best between lines; the bracket pairs look right around your name.' },
    { q: 'Do you store the name or bio I type?', a: 'No. There is no server call and no saved text — the preview renders locally and the copy button hands the finished bio to your device clipboard.' },
    { q: 'Can I use these bio fonts for a tattoo?', a: 'Not from copied text — these characters carry no true curves an artist can trace. When a phrase is ready for ink, browse cursive or handwriting tattoo lettering and render a print-ready preview with the home lettering generator.' },
  ];
  const abmSchemas = [
    webAppSchema('Aesthetic Bio Maker', '/' + ABM_SLUG + '/'),
    faqSchemaJson(FAQ_ABM),
    breadcrumbSchema('Aesthetic Bio Maker', ABM_SLUG),
  ].map(schemaTag).join('\n');
  const abmBody = `
${header()}
${crumbR17([['Home', '/'], ['Aesthetic Bio Maker', null]])}

<section class="hero" id="tool">
  <div class="wrap">
    <h1>Aesthetic Bio Maker</h1>
    <p class="sub">Pick a template, add your name, sprinkle symbols and a font style — then copy a finished bio for Instagram, TikTok, Discord or Roblox.</p>
    ${heroNotice('#faq')}
    <div class="tool">
      <div class="inputrow">
        <input type="text" id="abmName" placeholder="Your name or nickname…" maxlength="30" aria-label="Your name or nickname" value="${esc(ABM_DEFAULT_NAME)}" autocomplete="off">
        <span class="helper" style="margin:0;align-self:center">The preview below updates as you type.</span>
      </div>
      <div class="ae-row"><span class="ae-glabel">Template</span>
        <div class="ae-chips" id="abmTpls">
${tplButtons}
        </div>
      </div>
      <div class="ae-row"><span class="ae-glabel">Bio font</span>
        <div class="ae-chips" id="abmFonts">
${fontButtons}
        </div>
      </div>
      <div class="ae-row"><span class="ae-glabel">Symbols — tap to add</span>
        <div class="ae-chips" id="abmSyms">
${symButtons}
        </div>
      </div>
      <div class="bio-out-wrap">
        <div class="bio-out" id="abmOut">${esc(composeBio('ig1', ABM_DEFAULT_NAME, 'plain'))}</div>
        <div class="ae-acts">
          <button class="ae-copy" type="button" id="abmCopy">Copy bio</button>
          <button class="ae-copy ae-ghost" type="button" id="abmReset">Start over</button>
          <span class="helper">Template + name + symbols → one paste-ready bio.</span>
        </div>
      </div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What is an aesthetic bio maker?</h2>
    <p class="answer">A template library plus a live preview: choose a layout, drop in your name, decorate with symbols and a Unicode font style, and copy a finished bio that is ready for your profile.</p>
    <div class="prose cols">
      <p>Good short bios do three things: say who you are, set the mood, and give one hook — a posting rhythm, the game you main, the fandom you never leave. The templates above follow that shape so the finished bio reads put-together, not cluttered.</p>
      <p>Symbols carry the aesthetic. A row of ✦ or ⋆ marks reads softer than emoji on most platforms, survives plain-text fields, and never arrives as a broken image.</p>
      <p>Converting a single word or caption instead? The <a href="/aesthetic-font-generator/">aesthetic font generator</a> turns any text into a dozen Unicode styles you can paste anywhere.</p>
      <p>Screen fonts only, as always: when the lettering is headed for skin, start from <a href="/cursive-tattoo-lettering/">cursive tattoo lettering</a> or <a href="/handwriting-tattoo-lettering/">handwriting tattoo lettering</a> and let the <a href="/">lettering generator</a> render a print-ready preview.</p>
    </div>
    <div class="divert">Want one fancy word instead of a whole bio? <a href="/aesthetic-font-generator/">Convert it in the font generator →</a></div>
  </div>
</section>
${faqBlock(FAQ_ABM, true)}
<div class="finalcta">
  <div class="wrap">
    <h2>Turn the bio mood into real tattoo lettering</h2>
    <a href="/">Start with your name</a>
  </div>
</div>
${footer()}
<script src="/tool.js" defer></script>
<script type="module" src="/${ABM_SLUG}/abm.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write(ABM_SLUG + '/index.html', page({
    head: baseHead({
      title: 'Aesthetic Bio Maker – Templates, Symbols & Fancy Fonts',
      meta: 'Build an aesthetic bio for Instagram, TikTok, Discord or Roblox — templates, decorative symbols and Unicode font styles with a live preview. One tap copies the finished bio.',
      path: '/' + ABM_SLUG + '/',
    }) + '\n' + abmSchemas + '\n' + gtag(),
    body: abmBody,
  }));
  write(ABM_SLUG + '/abm.js', ABM_SCRIPT);
}

// ===== 增长·name-tattoo (task_aa030dc336ab4ee1b061) 404-fix: /name-tattoo-fonts-generator/ =====
// This route shipped only as an app/ Next.js page (app/name-tattoo-fonts-generator/page.tsx)
// — a structure this pure-static build never renders — so production GET
// /name-tattoo-fonts-generator/ 404'd although the page code, its inbound link and the
// app/sitemap.ts entry were merged. Re-landed here as a bespoke build block (12-18
// alternatives port precedent): the page's authored content module
// content/pages/name-tattoo-fonts-generator/content.ts is loaded at build time through the
// existing loadPageContent() loader, so every heading, paragraph, checklist item, FAQ and
// link rendered into dist IS the approved copy; the tool markup, scoped CSS and the
// vanilla NTFG runtime are ported verbatim from page.tsx (same eight site-library woff2
// fonts, lettering-style selector, live stage preview, per-font canvas PNG export).
// baseHead carries the approved title/description with the site's trailing-slash
// canonical (/name-tattoo-fonts-generator/). No existing page output changes; the
// requiredArtifact guard and the sitemap entry lock the route.
{
  const P = await loadPageContent(join('content', 'pages', 'name-tattoo-fonts-generator', 'content.ts'));
  const NTFG_FONTS = [
    { id: 'Alex Brush', label: 'Alex Brush', category: 'Script', file: '/fonts/AlexBrush-400-normal.woff2', weight: 400 },
    { id: 'Sacramento', label: 'Sacramento', category: 'Fine Cursive', file: '/fonts/Sacramento-400-normal.woff2', weight: 400 },
    { id: 'UnifrakturCook', label: 'UnifrakturCook', category: 'Old English', file: '/fonts/UnifrakturCook-700-normal.woff2', weight: 700 },
    { id: 'Pirata One', label: 'Pirata One', category: 'Old English', file: '/fonts/PirataOne-400-normal.woff2', weight: 400 },
    { id: 'Cinzel', label: 'Cinzel', category: 'Classic Serif', file: '/fonts/Cinzel-700-normal.woff2', weight: 700 },
    { id: 'Bungee', label: 'Bungee', category: 'Bold', file: '/fonts/Bungee-400-normal.woff2', weight: 400 },
    { id: 'Special Elite', label: 'Special Elite', category: 'Typewriter', file: '/fonts/SpecialElite-400-normal.woff2', weight: 400 },
    { id: 'Caveat', label: 'Caveat', category: 'Handwriting', file: '/fonts/Caveat-400-normal.woff2', weight: 400 },
  ];
  const NTFG_DEFAULT_NAME = 'Maria'; // keep in sync with EXAMPLE_TEXT on the copy-and-paste page
  const NTFG_CSS = `
.ntfg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ntfg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ntfg-hero p{font-size:18px;color:#4c463a;margin:0}
.ntfg-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ntfg-cta:hover{opacity:.9}
.ntfg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ntfg-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.ntfg-article p{margin:0 0 14px}
.ntfg-article ul{margin:0 0 16px;padding-left:22px}
.ntfg-article li{margin:0 0 8px}
.ntfg-article a{color:#6d4a1f}
.ntfg-tool{margin:20px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px;scroll-margin-top:24px}
.ntfg-controls{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:760px){.ntfg-controls{grid-template-columns:2fr 1fr 1fr}}
.ntfg-field{display:grid;gap:6px;align-content:start}
.ntfg-field>label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.ntfg-input{width:100%;padding:10px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:16px;color:#1c1a16;background:#fff}
.ntfg-range{width:100%}
.ntfg-tool .ntfg-status{font-size:13px;color:#6b6455;margin:12px 0 0}
.ntfg-stage{margin-top:14px;border:1px solid #e2dbc8;border-radius:10px;background:#f6efdd;padding:18px;display:grid;gap:12px;justify-items:start}
.ntfg-stage-meta{font-size:12px;color:#6b6455}
.ntfg-preview{color:#141414;overflow-wrap:anywhere;line-height:1.3;min-height:1.3em}
.ntfg-download{padding:10px 18px;border-radius:8px;border:1px solid #6d4a1f;background:#6d4a1f;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
.ntfg-download:hover{opacity:.9}
.ntfg-tool .ntfg-grid{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:1fr}
@media(min-width:640px){.ntfg-tool .ntfg-grid{grid-template-columns:1fr 1fr}}
.ntfg-tool .ntfg-grid li{margin:0}
.ntfg-card{border:1px solid #e2dbc8;border-radius:10px;background:#fff;padding:14px;display:grid;gap:8px;align-content:start;cursor:pointer}
.ntfg-card.active{border-color:#6d4a1f;box-shadow:inset 0 0 0 1px #6d4a1f}
.ntfg-card-meta{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6b6455}
.ntfg-card-meta em{font-style:normal;color:#8a8271}
.ntfg-sample{color:#141414;overflow-wrap:anywhere;line-height:1.3}
.ntfg-note{font-size:11px;color:#8a8271}
.ntfg-card-dl{justify-self:start;padding:8px 14px;border-radius:8px;border:1px solid #c9c2b0;background:#fff;color:#6d4a1f;font-size:13px;font-weight:600;cursor:pointer}
.ntfg-card-dl:hover{border-color:#6d4a1f}
.ntfg-tool .ntfg-hint{font-size:13px;color:#6b6455;margin:12px 0 0}
.ntfg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ntfg-footer a{color:#6d4a1f}
`;
  // page.tsx <Paragraphs/> contract: stored paragraphs may carry blank-line separated blocks.
  const ntfgParas = t => t.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => `      <p>${esc(b)}</p>`).join('\n');
  const ntfgOptions = NTFG_FONTS.map(f => `          <option value="${esc(f.id)}">${esc(f.label)} — ${esc(f.category)}</option>`).join('\n');
  const ntfgCards = NTFG_FONTS.map((f, i) => `        <li class="${i === 0 ? 'ntfg-card active' : 'ntfg-card'}" data-font="${esc(f.id)}" data-weight="${f.weight}" data-file="${esc(f.file)}">
          <span class="ntfg-card-meta">
            <strong>${esc(f.label)}</strong>
            <em>${esc(f.category)}</em>
          </span>
          <span class="ntfg-sample" style="font-family:'${esc(f.id)}', cursive;font-weight:${f.weight};font-size:34px">${esc(NTFG_DEFAULT_NAME)}</span>
          <span class="ntfg-note">Loading…</span>
          <button type="button" class="ntfg-card-dl">Download PNG</button>
        </li>`).join('\n');
  // Vanilla runtime, verbatim from page.tsx toolJs (plain concatenation, no template
  // literals) — DEFAULT_TEXT interpolates the same single-source constant as the markup.
  const NTFG_RUNTIME = `
(function () {
  "use strict";
  var DEFAULT_TEXT = "${NTFG_DEFAULT_NAME}";
  var tool = document.getElementById("name-font-preview");
  var input = document.getElementById("ntfg-text");
  var stage = document.getElementById("ntfg-preview");
  if (!tool || !input || !stage || input.getAttribute("data-ntfg-bound") === "1") return;
  input.setAttribute("data-ntfg-bound", "1");
  var size = document.getElementById("ntfg-size");
  var sizeVal = document.getElementById("ntfg-size-val");
  var status = document.getElementById("ntfg-status");
  var stageFont = document.getElementById("ntfg-stage-font");
  var fontSelect = document.getElementById("ntfg-font");
  var stageDownload = document.getElementById("ntfg-download");
  var cards = tool.querySelectorAll(".ntfg-card");
  var ready = {};
  var failed = {};
  var settledCount = 0;
  var selected = cards.length > 0 ? cards[0].getAttribute("data-font") : "";

  function fontCard(id) {
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute("data-font") === id) return cards[i];
    }
    return cards[0];
  }

  function currentText() {
    var value = input.value.trim();
    return value.length > 0 ? value : DEFAULT_TEXT;
  }

  function refreshStatus() {
    if (!status) return;
    var failedCount = 0;
    for (var key in failed) {
      if (failed[key]) failedCount++;
    }
    if (settledCount >= cards.length) {
      status.textContent = failedCount === 0
        ? "All " + cards.length + " tattoo fonts loaded from the site library — type your name, pick a style, download the PNG."
        : (cards.length - failedCount) + " of " + cards.length + " fonts loaded — the rest preview and download in a fallback font.";
    } else {
      status.textContent = "Loading tattoo fonts… (" + settledCount + "/" + cards.length + " settled)";
    }
  }

  function render() {
    var text = currentText();
    var px = size ? parseInt(size.value, 10) || 48 : 48;
    if (sizeVal) sizeVal.textContent = String(px);
    var card = selected ? fontCard(selected) : cards[0];
    var family = card ? card.getAttribute("data-font") : "";
    var weight = card ? card.getAttribute("data-weight") || "400" : "400";
    stage.textContent = text;
    stage.style.fontSize = px + "px";
    stage.style.fontFamily = '"' + family + '", cursive';
    stage.style.fontWeight = weight;
    if (stageFont && card) {
      var em = card.querySelector("em");
      stageFont.textContent = family + (em && em.textContent ? " — " + em.textContent : "");
    }
    for (var i = 0; i < cards.length; i++) {
      var row = cards[i];
      var sample = row.querySelector(".ntfg-sample");
      if (sample) {
        sample.textContent = text;
        sample.style.fontSize = Math.max(24, Math.round(px * 0.7)) + "px";
      }
      var active = row.getAttribute("data-font") === selected;
      if (row.classList) {
        row.classList.toggle("active", active);
      } else {
        row.className = active ? "ntfg-card active" : "ntfg-card";
      }
    }
    if (fontSelect && fontSelect.value !== selected) fontSelect.value = selected;
  }

  function selectFont(id) {
    if (!id) return;
    selected = id;
    render();
  }

  function loadFonts() {
    if (typeof FontFace !== "function" || !document.fonts) {
      settledCount = cards.length;
      refreshStatus();
      return;
    }
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var id = card.getAttribute("data-font");
        var file = card.getAttribute("data-file");
        var weight = card.getAttribute("data-weight") || "400";
        var note = card.querySelector(".ntfg-note");
        if (!file) {
          settledCount++;
          refreshStatus();
          return;
        }
        var face = new FontFace(id, "url(" + file + ")", { weight: weight });
        face.load().then(function (loaded) {
          document.fonts.add(loaded);
          ready[id] = true;
          settledCount++;
          if (note) note.textContent = "Loaded from the site font library";
          refreshStatus();
        }).catch(function () {
          failed[id] = true;
          settledCount++;
          if (note) note.textContent = "Using fallback font — preview unavailable";
          refreshStatus();
        });
      })(cards[i]);
    }
  }

  function slugify(value) {
    var slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return slug || "name";
  }

  function triggerDownload(href, filename) {
    var link = document.createElement("a");
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function downloadPng(card) {
    if (!card) return;
    var id = card.getAttribute("data-font");
    var weight = card.getAttribute("data-weight") || "400";
    var text = currentText();
    var filename = "name-tattoo-" + slugify(text).slice(0, 40) + "-" + slugify(id) + ".png";
    var px = 140;
    var pad = Math.round(px * 0.6);
    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext ? canvas.getContext("2d") : null;
    if (!ctx) {
      if (status) status.textContent = "This browser cannot export PNG — the previews above still work.";
      return;
    }
    var fontSpec = weight + " " + px + 'px "' + id + '", cursive';
    var done = function (href) {
      triggerDownload(href, filename);
      if (status) status.textContent = "Downloaded " + filename + " — hand it to your artist as the wording, lettercase and style reference.";
    };
    var draw = function () {
      ctx.font = fontSpec;
      var width = Math.ceil(ctx.measureText(text).width) + pad * 2;
      var height = Math.ceil(px * 1.8);
      var scale = width > 12000 ? 12000 / width : 1;
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#141414";
      ctx.textBaseline = "middle";
      ctx.font = fontSpec;
      ctx.fillText(text, pad, height / 2);
      if (typeof canvas.toBlob === "function") {
        canvas.toBlob(function (blob) {
          if (blob && typeof URL !== "undefined" && URL.createObjectURL) {
            var url = URL.createObjectURL(blob);
            done(url);
            setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
          } else {
            done(canvas.toDataURL("image/png"));
          }
        }, "image/png");
      } else {
        done(canvas.toDataURL("image/png"));
      }
    };
    if (ready[id] || failed[id] || !document.fonts || !document.fonts.load) {
      draw();
      return;
    }
    try {
      document.fonts.load(fontSpec, text).then(draw, draw);
    } catch (error) {
      draw();
    }
  }

  input.addEventListener("input", render);
  if (size) size.addEventListener("input", render);
  if (fontSelect) fontSelect.addEventListener("change", function () { selectFont(fontSelect.value); });
  if (stageDownload) stageDownload.addEventListener("click", function () {
    downloadPng(selected ? fontCard(selected) : cards[0]);
  });
  for (var i = 0; i < cards.length; i++) {
    (function (card) {
      card.addEventListener("click", function (event) {
        var target = event.target;
        var dl = target && target.closest ? target.closest(".ntfg-card-dl") : null;
        if (dl && card.contains(dl)) {
          downloadPng(card);
          return;
        }
        selectFont(card.getAttribute("data-font"));
      });
    })(cards[i]);
  }

  loadFonts();
  render();
})();
`;
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Name Tattoo Fonts Generator', null]])}
<main class="ntfg-page">
  <header class="ntfg-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="ntfg-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>

  <article class="ntfg-article">
    <h2>${esc(P.intro.heading)}</h2>
${P.intro.paragraphs.map(t => ntfgParas(t)).join('\n')}
${P.sections.map(sec => `    <h2>${esc(sec.heading)}</h2>
${sec.paragraphs.map(t => ntfgParas(t)).join('\n')}`).join('\n')}

    <h2>${esc(P.checklist.heading)}</h2>
    <ul>
${P.checklist.items.map(item => `      <li>${esc(item)}</li>`).join('\n')}
    </ul>

    <h2>${esc(P.embedPlaceholder.heading)}</h2>
    <p>
      Type any name below and the generator re-renders it across eight real lettering styles
      from the site font library as you type. Pick a style, scale it to your placement, and
      download a clean PNG of the exact spelling and lettercase — the reference your artist
      traces. For ink color, background and SVG export on top of this, the
      <a href="${esc(withSlash(P.embedPlaceholder.embedHref))}">tattoo design generator</a> is the full-page tool.
    </p>

    <div class="ntfg-tool" id="name-font-preview" role="region" aria-label="Name tattoo fonts generator">
      <div class="ntfg-controls">
        <div class="ntfg-field">
          <label for="ntfg-text">Type your name</label>
          <input id="ntfg-text" class="ntfg-input" type="text" value="${esc(NTFG_DEFAULT_NAME)}" maxlength="30" autocomplete="off" spellcheck="false" placeholder="e.g. Mia, Alexander, Rose">
        </div>
        <div class="ntfg-field">
          <label for="ntfg-size">
            Preview size (<span id="ntfg-size-val">48</span>px)
          </label>
          <input id="ntfg-size" class="ntfg-range" type="range" min="24" max="72" step="2" value="48">
        </div>
        <div class="ntfg-field">
          <label for="ntfg-font">Lettering style</label>
          <select id="ntfg-font" class="ntfg-input">
${ntfgOptions}
          </select>
        </div>
      </div>

      <p class="ntfg-status" id="ntfg-status" aria-live="polite">
        Loading tattoo fonts… (0/${NTFG_FONTS.length} settled)
      </p>

      <div class="ntfg-stage">
        <span class="ntfg-stage-meta" id="ntfg-stage-font">
          ${esc(NTFG_FONTS[0].label)} — ${esc(NTFG_FONTS[0].category)}
        </span>
        <div class="ntfg-preview" id="ntfg-preview" style="font-family:'${esc(NTFG_FONTS[0].id)}', cursive;font-weight:${NTFG_FONTS[0].weight};font-size:48px">${esc(NTFG_DEFAULT_NAME)}</div>
        <button type="button" id="ntfg-download" class="ntfg-download">Download PNG</button>
      </div>

      <ul class="ntfg-grid">
${ntfgCards}
      </ul>

      <p class="ntfg-hint">
        Everything runs in your browser — nothing you type is uploaded or stored. Downloads
        export a high-resolution PNG of the wording exactly as shown, on a plain white
        background; hand that file to your artist as the wording, lettercase and style
        reference.
      </p>
    </div>

    <h2>${esc(P.faqHeading)}</h2>
${P.faqs.map(f => `    <div>
      <h3>${esc(f.question)}</h3>
      <p>${esc(f.answer)}</p>
    </div>`).join('\n')}

    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="ntfg-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>

    <h2>Keep exploring tattoo lettering</h2>
    <ul>
      <li>
        Open the <a href="${esc(withSlash(P.embedPlaceholder.embedHref))}">tattoo design generator</a> to render
        your exact wording and export a print-ready file.
      </li>
      <li>
        Want the whole name-tattoo flow in one tool? The
        <a href="/name-tattoo-generator">name tattoo generator</a> takes
        your name from font and style selection to a live preview you can
        copy or export.
      </li>
${P.internalLinks.map(l => `      <li>
        Comparing styles before you commit? The
        <a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a> — ${esc(l.context)}
      </li>`).join('\n')}
    </ul>
  </article>

  <footer class="ntfg-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>

  <script>${NTFG_RUNTIME}</script>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('name-tattoo-fonts-generator/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/name-tattoo-fonts-generator/' }) + '\n' + gtag() + '\n<style>' + NTFG_CSS + '</style>',
    body,
  }));
}

// ===== 增长·2027-01-01 (chg_7a24c434d5cc4c5c9b7b) 404-fix: /tattoo-stencil-maker/ =====
// This route shipped only as an app/ Next.js page (app/tattoo-stencil-maker/page.tsx) —
// a structure this pure-static build never renders — so although the page code, its
// inbound links and the app/sitemap.ts entry were all merged, production GET
// /tattoo-stencil-maker/ returned 404. Same root cause as the 12-11 / 12-18 /
// 增长·2026-12-28 ports (see /tattoo-text-generator above); re-landed here as a bespoke
// build block with markup, scoped CSS and the TSM_RUNTIME canvas runtime ported verbatim
// from that page.tsx (the page is self-contained — no content.ts dependency). The
// runtime stays free of angle brackets and ampersands by design, so the inline
// <script type="module"> remains byte-safe. SEO rides the standard page() shell —
// baseHead carries the page's approved title/description with the site's trailing-slash
// canonical (/tattoo-stencil-maker/); the requiredArtifact guard and the sitemap entry
// lock the route. No existing page output changes.
{
  const TSM_CSS = `
.tsm-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tsm-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tsm-hero p{font-size:18px;color:#4c463a;margin:0}
.tsm-hero-cta{margin:18px 0 0}
.tsm-button{display:inline-block;background:#6d4a1f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:16px}
.tsm-button:hover{background:#583a17}
.tsm-tool{margin:26px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px 16px;scroll-margin-top:24px}
.tsm-tool-title{font-size:20px;font-weight:700;margin:0 0 2px}
.tsm-tool label{display:block;font-size:14px;color:#4c463a;margin:12px 0 6px}
.tsm-tool a{color:#6d4a1f}
.tsm-input{width:100%;max-width:460px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:18px;background:#fff;color:#1c1a16}
.tsm-select{padding:8px 10px;border:1px solid #b9ae94;border-radius:8px;font-size:15px;background:#fff;color:#1c1a16}
.tsm-range{width:100%;max-width:220px;vertical-align:middle}
.tsm-val{font-size:13px;color:#6b6455;margin-left:8px}
.tsm-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0 22px}
.tsm-tool .tsm-check{display:flex;align-items:center;gap:8px;font-size:15px;color:#1c1a16;margin:14px 0 0}
.tsm-tool .tsm-check input{width:16px;height:16px}
.tsm-preview{margin:18px 0 0}
.tsm-canvas{max-width:100%;height:auto;display:block;border:1px solid #d9d2c0;border-radius:10px;background:#fff}
.tsm-actions{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0}
.tsm-btn{background:#6d4a1f;color:#fff;border:0;border-radius:6px;padding:10px 16px;font-size:15px;cursor:pointer}
.tsm-btn:hover{background:#583a17}
.tsm-btn.copied{background:#3e6b32}
.tsm-hint{font-size:13px;color:#6b6455;margin:12px 0 0}
.tsm-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tsm-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.tsm-article p{margin:0 0 14px}
.tsm-article ul,.tsm-article ol{margin:0 0 16px;padding-left:22px}
.tsm-article li{margin:0 0 8px}
.tsm-article a{color:#6d4a1f}
.tsm-faq h3{font-size:18px;margin:22px 0 6px}
.tsm-faq p{margin:0 0 12px}
.tsm-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tsm-footer a{color:#6d4a1f}
`;
  // Verbatim from page.tsx TSM_RUNTIME — keep it free of angle brackets and ampersands
  // (the SVG export builds its XML specials from char codes at run time).
  const TSM_RUNTIME = `
// Tattoo stencil maker live tool — self-contained browser runtime (no network,
// no storage, nothing uploaded). Written with no angle bracket or ampersand
// character anywhere in this source: the XML specials needed for the SVG
// export are built from char codes at run time, so the emitted page stays
// byte-stable whether or not the build HTML-escapes script children — same
// convention as the aesthetic font generator runtime.
var TSM_DEFAULT = 'Stay True';
var TSM_MAXLEN = 30;
var TSM_LT = String.fromCharCode(60);
var TSM_GT = String.fromCharCode(62);
var TSM_AMP = String.fromCharCode(38);
var TSM_DQ = String.fromCharCode(34);
var TSM_SQ = String.fromCharCode(39);

var input = document.getElementById('tsm-text');
var styleEl = document.getElementById('tsm-style');
var sizeEl = document.getElementById('tsm-size');
var thickEl = document.getElementById('tsm-thickness');
var threshEl = document.getElementById('tsm-threshold');
var mirrorEl = document.getElementById('tsm-mirror');
var transpEl = document.getElementById('tsm-transparent');
var canvasEl = document.getElementById('tsm-canvas');
var sizeVal = document.getElementById('tsm-size-val');
var thickVal = document.getElementById('tsm-thickness-val');
var threshVal = document.getElementById('tsm-threshold-val');
var tsmMeasure = null;

function tsmMeasCtx() {
  if (tsmMeasure) return tsmMeasure;
  tsmMeasure = document.createElement('canvas').getContext('2d');
  return tsmMeasure;
}

function tsmFont(style, sizePx) {
  var px = Math.round(sizePx) + 'px ';
  if (style === 'serif') return '700 ' + px + 'Georgia, serif';
  if (style === 'type') return '700 ' + px + TSM_DQ + 'Courier New' + TSM_DQ + ', monospace';
  if (style === 'display') return '400 ' + px + 'Impact, sans-serif';
  return '900 ' + px + 'Arial, sans-serif';
}

function tsmMetrics(o) {
  var meas = tsmMeasCtx();
  meas.font = tsmFont(o.style, o.size);
  var m = meas.measureText(o.text);
  var asc = o.size * 0.8;
  var desc = o.size * 0.25;
  if (m.actualBoundingBoxAscent) {
    asc = m.actualBoundingBoxAscent;
    desc = m.actualBoundingBoxDescent;
  }
  return { width: Math.ceil(m.width), ascent: Math.ceil(asc), descent: Math.ceil(desc) };
}

function tsmPaint(canvas, o) {
  var s = o.scale;
  var m = tsmMetrics(o);
  var pad = 24 + o.thickness;
  var w = Math.ceil((m.width + pad * 2) * s);
  var h = Math.ceil((m.ascent + m.descent + pad * 2) * s);
  canvas.width = w;
  canvas.height = h;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  if (o.mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.font = tsmFont(o.style, o.size * s);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#000000';
  ctx.lineJoin = 'round';
  ctx.lineWidth = o.thickness * s;
  var x = pad * s;
  var y = pad * s + m.ascent * s;
  ctx.fillText(o.text, x, y);
  if (o.thickness !== 0) {
    ctx.strokeText(o.text, x, y);
  }
  ctx.restore();
  tsmThreshold(canvas, o.threshold, o.transparent);
}

// Real image thresholding pass: every pixel darker than t becomes pure ink
// black, every lighter pixel becomes paper white (or fully transparent), so
// the exported file is a crisp two-tone stencil, never a gray screenshot.
function tsmThreshold(canvas, t, transparent) {
  var ctx = canvas.getContext('2d');
  var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  var d = img.data;
  for (var i = 0; i !== d.length; i += 4) {
    var lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (Math.sign(t - lum) === 1) {
      d[i] = 0;
      d[i + 1] = 0;
      d[i + 2] = 0;
      d[i + 3] = 255;
    } else if (transparent) {
      d[i] = 0;
      d[i + 1] = 0;
      d[i + 2] = 0;
      d[i + 3] = 0;
    } else {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function tsmNum(el, fallback) {
  if (!el) return fallback;
  var n = Number(el.value);
  if (n !== n) return fallback;
  return n;
}

function tsmOptions(scale) {
  var text = input ? input.value : '';
  if (text === '') text = TSM_DEFAULT;
  text = text.slice(0, TSM_MAXLEN);
  return {
    text: text,
    style: styleEl ? styleEl.value : 'sans',
    size: tsmNum(sizeEl, 120),
    thickness: tsmNum(thickEl, 2),
    threshold: tsmNum(threshEl, 128),
    mirror: mirrorEl ? mirrorEl.checked : false,
    transparent: transpEl ? transpEl.checked : false,
    scale: scale
  };
}

function tsmReadouts(o) {
  if (sizeVal) sizeVal.textContent = Math.round(o.size) + ' px';
  if (thickVal) thickVal.textContent = Math.round(o.thickness) + ' px';
  if (threshVal) threshVal.textContent = Math.round(o.threshold) + '';
}

function tsmRefresh() {
  if (!canvasEl) return;
  var o = tsmOptions(1);
  tsmPaint(canvasEl, o);
  tsmReadouts(o);
}

function tsmXmlEsc(s) {
  var out = String(s);
  out = out.split(TSM_AMP).join(TSM_AMP + 'amp;');
  out = out.split(TSM_LT).join(TSM_AMP + 'lt;');
  out = out.split(TSM_GT).join(TSM_AMP + 'gt;');
  return out;
}

// Editable vector-text SVG with the same geometry, mirror transform and
// thickness as the canvas preview.
function tsmSvg(o) {
  var m = tsmMetrics(o);
  var pad = 24 + o.thickness;
  var w = m.width + pad * 2;
  var h = m.ascent + m.descent + pad * 2;
  var x = pad;
  var y = pad + m.ascent;
  var fam = 'Arial, sans-serif';
  var weight = '900';
  if (o.style === 'serif') {
    fam = 'Georgia, serif';
    weight = '700';
  }
  if (o.style === 'type') {
    fam = TSM_SQ + 'Courier New' + TSM_SQ + ', monospace';
    weight = '700';
  }
  if (o.style === 'display') {
    fam = 'Impact, sans-serif';
    weight = '400';
  }
  var D = TSM_DQ;
  var stroke = '';
  if (o.thickness !== 0) {
    stroke = ' stroke=' + D + '#000000' + D + ' stroke-width=' + D + o.thickness + D + ' stroke-linejoin=' + D + 'round' + D;
  }
  var tf = '';
  if (o.mirror) {
    tf = ' transform=' + D + 'matrix(-1 0 0 1 ' + w + ' 0)' + D;
  }
  var s = TSM_LT + 'svg xmlns=' + D + 'http://www.w3.org/2000/svg' + D + ' width=' + D + w + D + ' height=' + D + h + D + ' viewBox=' + D + '0 0 ' + w + ' ' + h + D + TSM_GT;
  if (!o.transparent) {
    s += TSM_LT + 'rect x=' + D + '0' + D + ' y=' + D + '0' + D + ' width=' + D + w + D + ' height=' + D + h + D + ' fill=' + D + '#ffffff' + D + ' /' + TSM_GT;
  }
  s += TSM_LT + 'text x=' + D + x + D + ' y=' + D + y + D + ' font-family=' + D + fam + D + ' font-weight=' + D + weight + D + ' font-size=' + D + Math.round(o.size) + D + ' fill=' + D + '#000000' + D + stroke + tf + TSM_GT;
  s += tsmXmlEsc(o.text);
  s += TSM_LT + '/text' + TSM_GT;
  s += TSM_LT + '/svg' + TSM_GT;
  return s;
}

function tsmDownload(blob, name) {
  var a = document.createElement('a');
  var url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
}

function tsmFlash(btn, label) {
  var original = btn.getAttribute('data-label') || btn.textContent;
  btn.setAttribute('data-label', original);
  btn.textContent = label;
  btn.className = 'tsm-btn copied';
  setTimeout(function () {
    btn.textContent = original;
    btn.className = 'tsm-btn';
  }, 1400);
}

function tsmLegacyCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  var good = false;
  try { good = document.execCommand('copy'); } catch (err) { good = false; }
  document.body.removeChild(ta);
  return good;
}

function tsmExportPng(btn) {
  var c = document.createElement('canvas');
  tsmPaint(c, tsmOptions(2));
  if (!c.toBlob) return;
  c.toBlob(function (blob) {
    if (blob) {
      tsmDownload(blob, 'tattoo-stencil.png');
      tsmFlash(btn, 'PNG saved ✓');
    }
  }, 'image/png');
}

function tsmExportSvg(btn) {
  var svg = tsmSvg(tsmOptions(1));
  var blob = new Blob([svg], { type: 'image/svg+xml' });
  tsmDownload(blob, 'tattoo-stencil.svg');
  tsmFlash(btn, 'SVG saved ✓');
}

function tsmCopyImage(btn) {
  var opts = tsmOptions(1);
  function useText() {
    tsmLegacyCopy(opts.text);
    tsmFlash(btn, 'Text copied ✓');
  }
  var clip = navigator.clipboard;
  var Item = null;
  if (window.ClipboardItem) Item = window.ClipboardItem;
  if (clip) {
    if (Item) {
      var c = document.createElement('canvas');
      tsmPaint(c, tsmOptions(2));
      if (c.toBlob) {
        c.toBlob(function (blob) {
          if (!blob) {
            useText();
            return;
          }
          var bag = {};
          bag['image/png'] = blob;
          try {
            clip.write([new Item(bag)]).then(function () {
              tsmFlash(btn, 'Image copied ✓');
            }, function () { useText(); });
          } catch (err) {
            useText();
          }
        }, 'image/png');
      } else {
        useText();
      }
    } else {
      useText();
    }
  } else {
    useText();
  }
}

function tsmListen(el) {
  if (!el) return;
  el.addEventListener('input', tsmRefresh);
  el.addEventListener('change', tsmRefresh);
}
tsmListen(input);
tsmListen(styleEl);
tsmListen(sizeEl);
tsmListen(thickEl);
tsmListen(threshEl);
tsmListen(mirrorEl);
tsmListen(transpEl);

var pngBtn = document.getElementById('tsm-png');
var svgBtn = document.getElementById('tsm-svg');
var copyBtn = document.getElementById('tsm-copy');
if (pngBtn) pngBtn.addEventListener('click', function () { tsmExportPng(pngBtn); });
if (svgBtn) svgBtn.addEventListener('click', function () { tsmExportSvg(svgBtn); });
if (copyBtn) copyBtn.addEventListener('click', function () { tsmCopyImage(copyBtn); });

tsmRefresh();
`;
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Stencil Maker', null]])}
<main class="tsm-page">
  <header class="tsm-hero">
    <h1>Tattoo Stencil Maker</h1>
    <p>
      Type a name, a date or a short phrase and this tattoo stencil maker turns it into a
      crisp black-and-white stencil preview you can actually hand to your artist. Tune the
      stroke thickness, ink threshold, letter style and size, flip the design for transfer
      paper with one toggle, then copy it or export a print-ready PNG or SVG — all in your
      browser, free, with no sign-up and nothing uploaded.
    </p>
    <p class="tsm-hero-cta">
      <a class="tsm-button" href="#stencil-tool">Make your stencil</a>
    </p>
  </header>

  <section id="stencil-tool" class="tsm-tool" aria-label="Tattoo stencil maker tool">
    <p class="tsm-tool-title">Make your stencil — right here</p>
    <label for="tsm-text">
      Your text — a name, word, date or short phrase (up to 30 characters, single line)
    </label>
    <input id="tsm-text" name="tsm-text" type="text" class="tsm-input" value="Stay True" maxlength="30" autocomplete="off" spellcheck="false">
    <div class="tsm-controls">
      <div class="tsm-field">
        <label for="tsm-style">Letter style</label>
        <select id="tsm-style" class="tsm-select">
          <option value="sans">Block sans (bold)</option>
          <option value="serif">Classic serif</option>
          <option value="type">Typewriter</option>
          <option value="display">Display caps (Impact)</option>
        </select>
      </div>
      <div class="tsm-field">
        <label for="tsm-size">
          Text size <span class="tsm-val" id="tsm-size-val">120 px</span>
        </label>
        <input type="range" id="tsm-size" class="tsm-range" min="48" max="240" step="2" value="120">
      </div>
      <div class="tsm-field">
        <label for="tsm-thickness">
          Stroke thickness <span class="tsm-val" id="tsm-thickness-val">2 px</span>
        </label>
        <input type="range" id="tsm-thickness" class="tsm-range" min="0" max="10" step="1" value="2">
      </div>
      <div class="tsm-field">
        <label for="tsm-threshold">
          Ink threshold <span class="tsm-val" id="tsm-threshold-val">128</span>
        </label>
        <input type="range" id="tsm-threshold" class="tsm-range" min="40" max="220" step="2" value="128">
      </div>
    </div>
    <label class="tsm-check" for="tsm-mirror">
      <input type="checkbox" id="tsm-mirror"> Mirror the design (for transfer paper)
    </label>
    <label class="tsm-check" for="tsm-transparent">
      <input type="checkbox" id="tsm-transparent"> Transparent background (no white box in the PNG or SVG)
    </label>
    <div class="tsm-preview">
      <canvas id="tsm-canvas" width="720" height="240" role="img" aria-label="Tattoo stencil preview, redrawn live from your text">
        Your browser shows the live stencil preview here.
      </canvas>
    </div>
    <div class="tsm-actions">
      <button type="button" id="tsm-png" class="tsm-btn">Download PNG</button>
      <button type="button" id="tsm-svg" class="tsm-btn">Download SVG</button>
      <button type="button" id="tsm-copy" class="tsm-btn">Copy image</button>
    </div>
    <p class="tsm-hint">
      The preview redraws on every keystroke and slider move, and nothing you type leaves
      this page. The PNG downloads at double resolution for crisp shop printing; the SVG
      keeps your wording as editable vector text. Designing the lettering in real tattoo
      fonts too? The
      <a href="/tattoo-design-generator/">tattoo design generator</a> previews your wording
      in dozens of script and blackletter faces with ink-color and background controls.
    </p>
    <script type="module">${TSM_RUNTIME}</script>
  </section>

  <article class="tsm-article">
    <h2>How this tattoo stencil generator works</h2>
    <p>
      A tattoo stencil is the black-and-white print your artist transfers onto skin before
      the needle starts, so the wording you approve here is the wording that lands there.
      This page is a text-first tattoo stencil generator: it renders your exact wording as
      clean, high-contrast linework in the format shop printers and transfer paper expect —
      no design software, no account, nothing uploaded. The whole flow is five steps and
      takes about a minute:
    </p>
    <ol>
      <li>
        <strong>Type your wording</strong> — a first name (“Emma”), a date (“06.14.2019”), a
        short phrase, or a word in another script you have already verified.
      </li>
      <li>
        <strong>Pick a letter style</strong> — block sans for bold statement pieces, classic
        serif for timeless capitals, typewriter for small minimal placements, display caps
        for loud one-word marks.
      </li>
      <li>
        <strong>Tune thickness and threshold</strong> until every stroke is solid and the
        counters — the enclosed spaces inside letters like “o” and “e” — are open and clean.
      </li>
      <li>
        <strong>Set the text size</strong> so the stencil matches the real placement instead
        of a guess.
      </li>
      <li>
        <strong>Mirror it, then copy or export</strong> — the PNG and SVG download straight
        from this page, ready to print at 1:1.
      </li>
    </ol>

    <h2>What the stencil controls actually do</h2>
    <p>
      The sliders on this tattoo stencil maker are not decoration — each one maps to a
      decision a shop makes when it prepares a stencil:
    </p>
    <ul>
      <li>
        <strong>Stroke thickness</strong> adds outline weight around every glyph. A little
        keeps thin serif and typewriter strokes from breaking up on paper; too much closes
        the counters, so watch letters like “e”, “a” and “o” as you raise it.
      </li>
      <li>
        <strong>Ink threshold</strong> decides how dark a mark must be before it counts as
        ink. Lower values keep only the solid core of each stroke — a lighter, single-needle
        look. Higher values fatten every anti-aliased edge into a heavy block. The middle of
        the range is right for most lettering.
      </li>
      <li>
        <strong>Text size</strong> sets the stencil in pixels, and the PNG export renders at
        double resolution, so a forearm-sized design still prints crisp on shop paper.
      </li>
      <li>
        <strong>Mirror</strong> flips the whole design horizontally. Transfer paper applies
        the design reversed onto skin, so anything printed for direct transfer must be
        mirrored first — the toggle does it without leaving the page.
      </li>
    </ul>
    <p>
      The transparent-background toggle removes the white box from the exported PNG and SVG,
      which makes the file easier to drop over photos or existing design drafts.
    </p>

    <h2>Mirror first: using the stencil at the shop</h2>
    <p>
      Print the mirrored PNG at 100% scale (never “fit to page”) at the size you previewed,
      then hand it over together with the SVG. Your artist prints it on thermal or
      dot-matrix transfer paper, applies the reversed print to shaved, cleaned skin, and
      peels — the wording that comes off is exactly the wording you typed here. For
      hand-traced pieces, the same print works under stencil paper with a fine pen.
    </p>

    <h2>A text stencil generator or an AI tattoo stencil generator?</h2>
    <p>
      An <strong>AI tattoo stencil generator</strong> invents artwork: it takes a photo or a
      written prompt and renders designs an algorithm dreamed up — useful when you want
      imagery and are happy to iterate through drafts, credits and queues. This page is a
      <strong>text stencil generator</strong> instead: it draws your exact wording with
      deterministic output, meaning the same text and settings always produce the same
      stencil. There is no account, no watermark, no credit budget and no server, because
      every pixel is computed in your own browser.
    </p>
    <p>
      For name tattoos, dates and lettering, exact wording is the entire point — a
      deterministic stencil maker is usually the faster, cleaner tool. Reach for an
      AI generator only when you want invented artwork around the lettering, and weigh the
      credit costs and watermark policies before you upload anything.
    </p>

    <h2>Wording that survives the transfer</h2>
    <ul>
      <li>
        <strong>Names and dates</strong> hold detail best at medium sizes; the classic serif
        and typewriter styles here keep digits crisp even when the design is small.
      </li>
      <li>
        <strong>Long phrases</strong> need width — preview at your real placement size, and
        remember hairline work blurs first on fingers and the inner wrist.
      </li>
      <li>
        <strong>Flowing script fonts</strong> live on the font side of the site: build the
        design in the
        <a href="/tattoo-design-generator/">tattoo design generator</a> first, then bring
        the wording back here to cut the print-ready stencil.
      </li>
      <li>
        <strong>Another writing system</strong> should be verified before it is inked — once
        the wording is confirmed, stencil it here exactly as verified.
      </li>
    </ul>

    <h2>More tattoo lettering tools on this site</h2>
    <ul>
      <li>
        Want a design that reads two ways? The
        <a href="/ambigram-tattoo-generator">ambigram tattoo generator</a> turns one layout
        into two names — one upright, one upside down — and the result stencils like any
        other lettering.
      </li>
      <li>
        Lettering in Arabic script? The
        <a href="/arabic-tattoo-generator">arabic tattoo generator</a> renders verified
        right-to-left calligraphy so the wording you confirmed is exactly what goes on skin.
      </li>
      <li>
        Browse every style family with examples in the
        <a href="/lettering-styles/">lettering styles</a> guide, or pick characters one by
        one from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
      </li>
      <li>
        Sizing the placement? The
        <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> lists forearm and
        upper-arm width ranges for single names and full wraps.
      </li>
    </ul>

    <h2>Tattoo stencil maker FAQ</h2>
    <div class="tsm-faq">
      <h3>Is this tattoo stencil maker free?</h3>
      <p>
        Yes — every control, export and copy is free and unlimited. The tool runs entirely
        in your browser: nothing you type is uploaded, stored or sent anywhere, and there is
        no sign-up and no watermark on the exported files.
      </p>
      <h3>Do I have to mirror my stencil?</h3>
      <p>
        For direct transfer printing, yes — transfer paper applies the design reversed onto
        skin, so the print must be mirrored beforehand or the wording lands backwards. Tick
        Mirror before you export. If you are handing a digital file to an artist who prints
        the stencil themselves, send it un-mirrored and say so — they will flip it at print
        time.
      </p>
      <h3>What does the ink threshold slider change?</h3>
      <p>
        It sets the cut-off between ink and paper. Low values keep only the darkest core of
        each stroke, which suits delicate small lettering; high values fatten every edge
        into a solid block, which suits bold statement pieces. Start in the middle and
        adjust while watching the counters of “o”, “e” and “a” — if they close up, step the
        threshold back down or reduce the thickness.
      </p>
      <h3>Can I make a name or date stencil?</h3>
      <p>
        That is the core use. Type the name or the date, pick the classic serif or
        typewriter style — both keep numerals crisp — set the size to your real placement,
        tick Mirror, and export. To compare letter shapes first, browse the
        <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a> letter by
        letter.
      </p>
      <h3>Do I need an AI tattoo stencil generator for lettering?</h3>
      <p>
        Usually not. AI generators shine at inventing imagery, but lettering has to be
        exact — and a design that invents strokes adds risk to the one part of the tattoo
        that must be precise. This text stencil generator renders precisely what you typed,
        deterministically and free, which is why most wording-first tattoos start here.
      </p>
      <h3>What file should I bring to my artist?</h3>
      <p>
        Both exports. The double-resolution PNG is the print-ready visual reference, and the
        SVG stays editable vector text, so shop software can resize or restyle it without
        blurring. Add a note with the exact placement size — the
        <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> and the rest of the size
        charts give the common width ranges.
      </p>
      <h3>Will the finished tattoo look exactly like the preview?</h3>
      <p>
        The stencil is the map and skin is the terrain: expect your artist to adjust curve
        and line weight to the placement. The preview is faithful for every letterform
        decision — style, weight, size, legibility — and healing always adds a little
        softness on top.
      </p>
    </div>
  </article>

  <footer class="tsm-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-stencil-maker/index.html', page({
    head: baseHead({
      title: 'Tattoo Stencil Maker — Free Tattoo Stencil Generator for Names and Text',
      meta: 'Free tattoo stencil maker: type a name, word or date and preview it as a crisp black-and-white tattoo stencil with adjustable thickness, threshold, size and a transfer-paper mirror. Copy the image or export a print-ready PNG or SVG — everything runs in your browser, no sign-up, no watermark.',
      path: '/tattoo-stencil-maker/',
    }) + '\n' + gtag() + '\n<style>' + TSM_CSS + '</style>',
    body,
  }));
}

// ===== 增长·name-tattoo 404-fix (chg_4c035a938a394cdfb3ba, task_a3453bbc66c447fe8511): /name-tattoo-generator/ =====
// This route shipped only as an app/ Next.js page (app/name-tattoo-generator/page.tsx) —
// a structure this pure-static build never renders — so although the page code, its
// inbound links and the app/sitemap.ts entry were all merged, production GET
// /name-tattoo-generator/ returned 404. Same root cause and fix pattern as the
// /tattoo-stencil-maker and /name-tattoo-fonts-generator ports above: markup, scoped
// CSS and the inline vanilla runtime are ported verbatim from that page.tsx (the page
// is self-contained — no content.ts dependency; the fourteen preset style cards read
// the same src/fonts.js FONTS catalog this build already imports). SEO rides the
// standard page() shell — baseHead carries the page's approved title/description with
// the site's trailing-slash canonical (/name-tattoo-generator/); the requiredArtifact
// guard and the sitemapUrls entry below lock the route (app/sitemap.ts already lists
// it). No existing page output changes.
{
  // Preset style ids + category labels, verbatim from page.tsx STYLE_IDS / CAT_LABELS.
  const NTG_STYLE_IDS = [
    'aurora', // cursive — Great Vibes
    'sunrise', // cursive — Dancing Script
    'marabou', // cursive — Alex Brush
    'regency', // calligraphy — Pinyon Script
    'solstice', // calligraphy — Italianno
    'feather', // fine line — Sacramento
    'quillnib', // fine line — Cormorant Garamond
    'westside', // chicano — Yellowtail
    'ironbark', // old english — UnifrakturMaguntia
    'ravenscourt', // old english — Pirata One
    'cathedral', // old english — Grenze Gotisch
    'hw-quillsign', // handwriting — Caveat
    'hw-neatprint', // handwriting — Kalam
    'hw-appleseed', // handwriting — Homemade Apple
  ];
  const NTG_CAT_LABELS = {
    cursive: 'Cursive script',
    calligraphy: 'Calligraphy',
    'fine line': 'Fine line',
    chicano: 'Chicano script',
    'old english': 'Old English / gothic',
    handwriting: 'Handwriting',
  };
  // Same FONTS lookup as page.tsx: unknown ids are dropped instead of crashing the page.
  const NTG_STYLES = NTG_STYLE_IDS.map(id => {
    const f = FONTS.find(x => x.id === id);
    return f ? { id: f.id, name: f.name, family: f.family, cat: f.cat, weight: f.weight || 400 } : null;
  }).filter(Boolean);
  const NTG_FALLBACK_STYLE = { id: 'aurora', name: 'Aurora', family: "'Great Vibes',cursive", cat: 'cursive', weight: 400 };
  const NTG_DEFAULT_STYLE = NTG_STYLES[0] || NTG_FALLBACK_STYLE;
  const NTG_EXAMPLE_TEXT = 'Maria'; // site-wide example name (matches /cp.js EXAMPLE)
  const NTG_CSS = `
@import url('/fonts/fonts.css');
.ntg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ntg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ntg-hero p{font-size:18px;color:#4c463a;margin:0}
.ntg-hero-cta{margin:18px 0 0}
.ntg-button{display:inline-block;background:#6d4a1f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:16px;border:0;cursor:pointer;font-family:inherit}
.ntg-button:hover{background:#583a17}
.ntg-button-ghost{background:#fffdf6;color:#6d4a1f;border:1px solid #6d4a1f}
.ntg-button-ghost:hover{background:#f7f1e3}
.ntg-article a{color:#6d4a1f}
.ntg-hint a,.ntg-footer a{color:#6d4a1f}
.ntg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ntg-article p{margin:0 0 14px}
.ntg-article ol,.ntg-article ul{margin:0 0 16px;padding-left:22px}
.ntg-article li{margin:0 0 8px}
.ntg-tool{margin:26px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px 16px;scroll-margin-top:24px}
.ntg-tool-title{font-size:20px;font-weight:700;margin:0 0 2px}
.ntg-tool label{display:block;font-size:14px;color:#4c463a;margin:12px 0 6px}
.ntg-picker{display:block;font-size:14px;color:#4c463a;margin:14px 0 6px}
.ntg-input{width:100%;max-width:460px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:18px;background:#fff;color:#1c1a16}
.ntg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px;margin:0;padding:0}
.ntg-card{appearance:none;text-align:left;background:#fff;border:1px solid #d9d2c0;border-radius:10px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-width:0;font-family:inherit}
.ntg-card:hover{border-color:#b9ae94}
.ntg-card-on,.ntg-card-on:hover{border-color:#6d4a1f;background:#f7f1e3;box-shadow:0 0 0 1px #6d4a1f inset}
.ntg-card-name{font-size:22px;line-height:1.3;color:#1c1a16;overflow-wrap:anywhere}
.ntg-card-cat{font-size:12px;color:#6b6455;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
.ntg-preview{margin:16px 0 0;border:1px solid #d9d2c0;border-radius:10px;background:#fff;padding:22px 16px;text-align:center}
.ntg-preview-text{margin:0;font-size:44px;line-height:1.2;overflow-wrap:anywhere;min-height:54px;color:#1c1a16}
.ntg-preview-meta{margin:10px 0 0;font-size:13px;color:#6b6455}
.ntg-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0 0}
.ntg-hint{font-size:13px;color:#6b6455;margin:10px 0 0}
.ntg-faq h3{font-size:18px;margin:22px 0 6px}
.ntg-faq p{margin:0 0 12px}
.ntg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ntg-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1c1a16;color:#f7f3e8;padding:10px 16px;border-radius:8px;font-size:15px;max-width:90vw;z-index:50;box-shadow:0 6px 18px rgba(28,26,22,.3);opacity:0;pointer-events:none;transition:opacity .2s ease}
.ntg-toast.ntg-toast-on{opacity:1}
@media (max-width:560px){.ntg-preview-text{font-size:34px}.ntg-card-name{font-size:20px}}
`;
  // Inline vanilla runtime, verbatim from page.tsx ntgScript (single quotes only, no
  // double quotes, no angle brackets, no template literals — safe to embed straight
  // into the static HTML).
  const NTG_SCRIPT = `
(function () {
  var input = document.getElementById('ntg-name');
  if (!input) return;
  var preview = document.getElementById('ntg-preview');
  var styleName = document.getElementById('ntg-style-name');
  var styleCat = document.getElementById('ntg-style-cat');
  var copyBtn = document.getElementById('ntg-copy');
  var toast = document.getElementById('ntg-toast');
  var toastTimer = null;
  var DEFAULT_NAME = input.defaultValue || 'Maria';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.ntg-card'));
  var selected = null;

  function currentName() {
    var v = input.value.trim();
    return v ? v : DEFAULT_NAME;
  }

  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('ntg-toast-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('ntg-toast-on');
    }, 2200);
  }

  function apply() {
    if (preview) preview.textContent = currentName();
  }

  function pick(card) {
    selected = card || null;
    cards.forEach(function (c) {
      var on = c === card;
      c.classList.toggle('ntg-card-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (!card) return;
    if (preview) {
      preview.style.fontFamily = card.getAttribute('data-family') || 'cursive';
      preview.style.fontWeight = card.getAttribute('data-weight') || '400';
    }
    if (styleName) styleName.textContent = card.getAttribute('data-label') || '';
    if (styleCat) styleCat.textContent = card.getAttribute('data-cat') || '';
  }

  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      pick(c);
    });
  });

  input.addEventListener('input', apply);

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var n = currentName();
      var done = function () {
        say('Copied — ' + n + ' is on your clipboard. Paste it into notes or send it to your artist.');
      };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = n;
        ta.setAttribute('readonly', 'readonly');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (e) {
          ok = false;
        }
        document.body.removeChild(ta);
        if (ok) {
          done();
        } else {
          say('Copy failed — select the preview text and copy it manually.');
        }
      };
      if (navigator.clipboard) {
        if (navigator.clipboard.writeText) {
          navigator.clipboard.writeText(n).then(done, fallback);
          return;
        }
      }
      fallback();
    });
  }

  cards.forEach(function (c) {
    if (c.classList.contains('ntg-card-on')) selected = c;
  });
  apply();
})();
`;
  const ntgStyleCards = NTG_STYLES.map(s => `      <button type="button" class="ntg-card${s.id === NTG_DEFAULT_STYLE.id ? ' ntg-card-on' : ''}" data-family="${esc(s.family)}" data-weight="${s.weight}" data-label="${esc(s.name)}" data-cat="${esc(NTG_CAT_LABELS[s.cat] || s.cat)}" aria-pressed="${s.id === NTG_DEFAULT_STYLE.id ? 'true' : 'false'}" style="font-family:${esc(s.family)};font-weight:${s.weight}">
        <span class="ntg-card-name">${esc(s.name)}</span>
        <span class="ntg-card-cat">${esc(NTG_CAT_LABELS[s.cat] || s.cat)}</span>
      </button>`).join('\n');
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Name Tattoo Generator', null]])}
<main class="ntg-page">
  <header class="ntg-hero">
    <h1>Name Tattoo Generator — Try Your Name in Real Tattoo Fonts</h1>
    <p>
      Type a name, tap a style and watch it redraw live in real tattoo
      fonts — cursive script, Old English, handwriting, calligraphy, fine
      line and chicano, all drawn from the site's self-hosted font library.
      This free name tattoo generator runs entirely in your browser: no
      sign-up, no watermark, no limit on how many names and styles you
      compare.
    </p>
    <p>
      The preview shows true letterforms, not a costume font — the same
      families the rest of tattooletter.site renders with. What it does not
      give you is the tattoo file: copied text carries the wording, and the
      ink-ready export waits one click away in the main generator, linked
      under the tool.
    </p>
    <p class="ntg-hero-cta">
      <a class="ntg-button" href="#ntg-tool">Try your name now</a>
    </p>
  </header>

  <section id="ntg-tool" class="ntg-tool" aria-label="Name tattoo generator tool">
    <p class="ntg-tool-title">See your name in every style — right here</p>
    <label for="ntg-name">
      Type a name (up to 30 characters — a first name, a surname, or a name and a date)
    </label>
    <input id="ntg-name" name="ntg-name" type="text" value="${esc(NTG_EXAMPLE_TEXT)}" maxlength="30" autocomplete="off" spellcheck="false">

    <p class="ntg-picker">
      Choose a font style — every card renders its own preset name in the actual font
    </p>
    <div class="ntg-grid" role="group" aria-label="Tattoo font styles">
${ntgStyleCards}
    </div>

    <div class="ntg-preview">
      <p id="ntg-preview" class="ntg-preview-text" style="font-family:${esc(NTG_DEFAULT_STYLE.family)};font-weight:${NTG_DEFAULT_STYLE.weight}">${esc(NTG_EXAMPLE_TEXT)}</p>
      <p class="ntg-preview-meta">
        Style: <span id="ntg-style-name">${esc(NTG_DEFAULT_STYLE.name)}</span> ·
        <span id="ntg-style-cat">${esc(NTG_CAT_LABELS[NTG_DEFAULT_STYLE.cat] || NTG_DEFAULT_STYLE.cat)}</span>
      </p>
    </div>

    <div class="ntg-actions">
      <button type="button" id="ntg-copy" class="ntg-button">
        Copy the name
      </button>
      <a class="ntg-button ntg-button-ghost" href="/tattoo-design-generator/">
        Export the ink-ready file
      </a>
    </div>
    <p class="ntg-hint">
      Copy takes the wording away as plain text — paste it into notes or a
      message to your artist. The export button opens the
      <a href="/tattoo-design-generator/">tattoo design generator</a>,
      where the same wording becomes a high-resolution PNG or SVG your
      artist can trace as a stencil.
    </p>
    <script>${NTG_SCRIPT}</script>
  </section>

  <article class="ntg-article">
    <h2>How this name tattoo generator works</h2>
    <p>
      The whole loop stays on this page and runs in your browser. The
      preview is drawn with the same self-hosted tattoo fonts the rest of
      the site uses, and nothing you type is uploaded, stored or sent
      anywhere — there is no backend to send it to.
    </p>
    <ol>
      <li>
        <strong>Type the name.</strong> A first name, a surname, two names
        or a name with a date — up to thirty characters, the sweet spot for
        a tattoo line that stays legible at real placement sizes.
      </li>
      <li>
        <strong>Choose a style.</strong> Every card in the grid above
        renders its preset name in the actual font, so you are choosing
        between real renders, not thumbnails. Tap one and the large preview
        redraws instantly.
      </li>
      <li>
        <strong>Compare live.</strong> Retype the wording and the preview
        follows as you type — switch from script to blackletter to
        handwriting and watch the same letters change character without
        touching anything else.
      </li>
      <li>
        <strong>Copy or export.</strong> Copy takes the name away as plain
        text; the export hand-off opens the tattoo design generator, which
        turns the same wording into the ink-ready file.
      </li>
    </ol>

    <h2>Choosing a font style for a name tattoo</h2>
    <p>
      The fourteen presets group into six families, and each family suits a
      different kind of name tattoo. None is universally best — the right
      one matches the feeling you want the name to carry and the placement
      you plan to wear.
    </p>
    <p>
      <strong>Cursive script</strong> — Aurora, Sunrise and Marabou — is
      the classic choice for a single name: flowing, connected letters with
      flourished capitals that read as romantic and personal. It suits
      forearms, collarbones and ribs, where a horizontal line has room to
      breathe.
    </p>
    <p>
      <strong>Old English / gothic</strong> — Ironbark, Ravenscourt and
      Cathedral — is dense blackletter built for statement pieces. The
      heavy verticals and diamond serifs look striking on chests, shoulders
      and backs, and read best when the name is short; long words in
      blackletter turn into a wall of strokes.
    </p>
    <p>
      <strong>Handwriting</strong> — Quillsign, Neatprint and Appleseed —
      looks like a note written by a person rather than a font. It is the
      natural pick when the name belongs to someone: a child's name kept in
      a parent's hand, or a signature preserved exactly as it was written.
    </p>
    <p>
      <strong>Calligraphy and fine line</strong> — Regency, Solstice,
      Feather and Quillnib — carry delicate hairlines for small placements:
      wrists, fingers, behind the ear. The honest caveat: very thin lines
      are the first to soften as skin heals and ages, so fine line names
      reward slightly larger sizing and a patient artist.
    </p>
    <p>
      <strong>Chicano script</strong> — Westside — splits the difference: a
      bold, flowing single-line script with more attitude than cursive and
      more legibility than blackletter, at home along an arm or across a
      shoulder.
    </p>
    <p>
      For the letterform-level differences between the full families, the
      <a href="/lettering-styles/">lettering styles</a> overview goes style
      by style, and the
      <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a>
      guide covers where blackletter belongs on the body.
    </p>

    <h2>From preview to real ink</h2>
    <p>
      Be clear about what this page hands you: true letterforms and a
      settled wording. A copied name is plain text — it carries the
      spelling, not the curves, stroke weight or spacing, so no shop can
      print it as a stencil. That is what the export step is for.
    </p>
    <p>
      The hand-off takes a minute: open the
      <a href="/tattoo-design-generator/">tattoo design generator</a>, type
      the same name, pick the family you chose here, then set ink color,
      size and letter spacing for your placement — roughly one inch for a
      wrist, two to three for a forearm — and download the high-resolution
      PNG or SVG your artist traces as a stencil. The letterforms match
      what you previewed, so nothing changes between deciding and inking.
    </p>
    <p>
      Two companion tools cover the rest. The
      <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator copy and paste</a>
      page renders wording as fancy unicode text you can paste into notes,
      bios and messages, and the
      <a href="/name-tattoo-fonts-generator/">name tattoo fonts generator</a>
      browses more name-font ideas when none of the fourteen presets here
      feels right.
    </p>

    <h2>FAQ</h2>
    <div class="ntg-faq">
      <h3>Is this name tattoo generator free to use?</h3>
      <p>
        Yes. It runs entirely in your browser — no sign-up, no watermark
        and no limit on how many names or styles you try. Nothing you type
        is uploaded or stored.
      </p>
      <h3>Does the preview show exactly how the finished tattoo will look?</h3>
      <p>
        It shows the true letterforms of each font — the shapes your artist
        will trace — but not the final size, spacing or ink color, and not
        how skin heals. Those are set in the design generator and on the
        day; fine hairline styles in particular soften slightly as they
        heal.
      </p>
      <h3>Can I download the design from this page?</h3>
      <p>
        Not here — the copy button gives you the wording as plain text. The
        ink-ready file comes from the
        <a href="/tattoo-design-generator/">tattoo design generator</a>,
        which exports a high-resolution PNG or SVG sized for your
        placement.
      </p>
      <h3>How long can the name be?</h3>
      <p>
        Thirty characters — the sweet spot for a tattoo line. That fits a
        name, two names or a name plus a date. Longer wording stops reading
        clearly at real placement sizes; if you need more, a larger
        placement or a narrower style like fine line carries it better.
      </p>
      <h3>Is anything I type stored or uploaded?</h3>
      <p>
        No. There is no backend — the preview is drawn on your device with
        the site's font files, and the text disappears when you close the
        page.
      </p>
      <h3>Which styles stay readable at small sizes?</h3>
      <p>
        The heavier faces: blackletter on short names, chicano script and
        the bolder handwriting presets. Very thin calligraphy and fine line
        styles blur first when scaled down — try the squint test at arm's
        length before you commit one to a finger or wrist.
      </p>
    </div>
  </article>

  <footer class="ntg-footer">
    Part of tattooletter.site — free tattoo lettering tools and references.
    <a href="/">Back to home</a>. Also try the
    <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tattoo font generator</a>
    and the
    <a href="/name-tattoo-fonts-generator/">name tattoo fonts generator</a>.
  </footer>

  <p id="ntg-toast" class="ntg-toast" role="status" aria-live="polite"></p>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('name-tattoo-generator/index.html', page({
    head: baseHead({
      title: 'Name Tattoo Generator — Preview Your Name in Real Tattoo Fonts',
      meta: 'Free name tattoo generator: type a name and preview it live in script, Old English, handwriting, calligraphy and fine line tattoo fonts — then copy the wording or hand it to the design generator for an ink-ready PNG or SVG.',
      path: '/name-tattoo-generator/',
    }) + '\n' + gtag() + '\n<style>' + NTG_CSS + '</style>',
    body,
  }));
}

// ===== 新内页排期 #4 (task_1bbb64c68b154a1da983) static-build port: /tattoo-designs-name-generator/ =====
// This route currently ships only as an app/ Next.js page
// (app/tattoo-designs-name-generator/page.tsx) — a structure this pure-static
// build never renders — so without an output step here it would 404 in
// production exactly like the earlier growth pages did (12-11 / 12-18 /
// 2026-12-28 / inkstudio / name-tattoo ports above). Re-landed as a bespoke
// build block using the same pattern: the page's authored content module
// content/pages/tattoo-designs-name-generator/content.ts is loaded at build
// time through the existing loadPageContent() loader, so every heading,
// paragraph, checklist item, FAQ and link rendered into dist IS the approved
// copy; the tool markup, scoped CSS and the vanilla TDNG runtime are ported
// verbatim from page.tsx (same eight site-library woff2 fonts as the shared
// preview board, lettering-style selector, live stage preview, image
// copy-to-clipboard with wording fallback, per-style canvas PNG export and
// font-embedded SVG export — everything in the browser, no payment or login).
// baseHead carries the approved title/description with the site's
// trailing-slash canonical (/tattoo-designs-name-generator/) and the standard
// og:image artifact; the requiredArtifact guard and the sitemapUrls entry
// below lock the route (app/sitemap.ts gains the matching URL in lockstep).
// No existing page output, analytics tag or event interface changes.
{
  const P = await loadPageContent(join('content', 'pages', 'tattoo-designs-name-generator', 'content.ts'));
  // The same library set the shared TattooDesignFontPreview board uses —
  // existing src/fonts.js presets with their self-hosted /fonts woff2 files
  // (verbatim from page.tsx TOOL_FONTS; no new font downloads).
  const TDNG_FONTS = [
    { id: 'Alex Brush', label: 'Alex Brush', category: 'Script', file: '/fonts/AlexBrush-400-normal.woff2', weight: 400 },
    { id: 'Sacramento', label: 'Sacramento', category: 'Fine Cursive', file: '/fonts/Sacramento-400-normal.woff2', weight: 400 },
    { id: 'UnifrakturCook', label: 'UnifrakturCook', category: 'Old English', file: '/fonts/UnifrakturCook-700-normal.woff2', weight: 700 },
    { id: 'Pirata One', label: 'Pirata One', category: 'Old English', file: '/fonts/PirataOne-400-normal.woff2', weight: 400 },
    { id: 'Cinzel', label: 'Cinzel', category: 'Classic Serif', file: '/fonts/Cinzel-700-normal.woff2', weight: 700 },
    { id: 'Bungee', label: 'Bungee', category: 'Bold', file: '/fonts/Bungee-400-normal.woff2', weight: 400 },
    { id: 'Special Elite', label: 'Special Elite', category: 'Typewriter', file: '/fonts/SpecialElite-400-normal.woff2', weight: 400 },
    { id: 'Caveat', label: 'Caveat', category: 'Handwriting', file: '/fonts/Caveat-400-normal.woff2', weight: 400 },
  ];
  const TDNG_DEFAULT_NAME = 'Mia'; // lettercase examples in the guide (MIA / Mia / mia)
  // Scoped page CSS, verbatim from page.tsx pageCss.
  const TDNG_CSS = `
.tdng-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.tdng-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.tdng-hero p{font-size:18px;color:#4c463a;margin:0}
.tdng-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.tdng-cta:hover{opacity:.9}
.tdng-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.tdng-article h3{font-size:18px;margin:22px 0 6px;line-height:1.3}
.tdng-article p{margin:0 0 14px}
.tdng-article ul{margin:0 0 16px;padding-left:22px}
.tdng-article li{margin:0 0 8px}
.tdng-article a{color:#6d4a1f}
.tdng-tool{margin:20px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px;scroll-margin-top:24px}
.tdng-controls{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:760px){.tdng-controls{grid-template-columns:2fr 1fr 1fr}}
.tdng-field{display:grid;gap:6px;align-content:start}
.tdng-field>label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.tdng-input{width:100%;padding:10px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:16px;color:#1c1a16;background:#fff}
.tdng-range{width:100%}
.tdng-tool .tdng-status{font-size:13px;color:#6b6455;margin:12px 0 0}
.tdng-stage{margin-top:14px;border:1px solid #e2dbc8;border-radius:10px;background:#f6efdd;padding:18px;display:grid;gap:12px;justify-items:start}
.tdng-stage-meta{font-size:12px;color:#6b6455}
.tdng-preview{color:#141414;overflow-wrap:anywhere;line-height:1.3;min-height:1.3em}
.tdng-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.tdng-copy{padding:10px 18px;border-radius:8px;border:1px solid #c9c2b0;background:#fff;color:#6d4a1f;font-size:15px;font-weight:600;cursor:pointer}
.tdng-copy:hover{border-color:#6d4a1f}
.tdng-download{padding:10px 18px;border-radius:8px;border:1px solid #6d4a1f;background:#6d4a1f;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
.tdng-download:hover{opacity:.9}
.tdng-tool .tdng-grid{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:1fr}
@media(min-width:640px){.tdng-tool .tdng-grid{grid-template-columns:1fr 1fr}}
.tdng-tool .tdng-grid li{margin:0}
.tdng-card{border:1px solid #e2dbc8;border-radius:10px;background:#fff;padding:14px;display:grid;gap:8px;align-content:start;cursor:pointer}
.tdng-card.active{border-color:#6d4a1f;box-shadow:inset 0 0 0 1px #6d4a1f}
.tdng-card-meta{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6b6455}
.tdng-card-meta em{font-style:normal;color:#8a8271}
.tdng-sample{color:#141414;overflow-wrap:anywhere;line-height:1.3}
.tdng-note{font-size:11px;color:#8a8271}
.tdng-card-dl{justify-self:start;padding:8px 14px;border-radius:8px;border:1px solid #c9c2b0;background:#fff;color:#6d4a1f;font-size:13px;font-weight:600;cursor:pointer}
.tdng-card-dl:hover{border-color:#6d4a1f}
.tdng-tool .tdng-hint{font-size:13px;color:#6b6455;margin:12px 0 0}
.tdng-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.tdng-footer a{color:#6d4a1f}
`;
  // page.tsx <Paragraphs/> contract: stored paragraphs may carry blank-line separated blocks.
  const tdngParas = t => t.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => `      <p>${esc(b)}</p>`).join('\n');
  const tdngOptions = TDNG_FONTS.map(f => `          <option value="${esc(f.id)}">${esc(f.label)} — ${esc(f.category)}</option>`).join('\n');
  const tdngCards = TDNG_FONTS.map((f, i) => `        <li class="${i === 0 ? 'tdng-card active' : 'tdng-card'}" data-font="${esc(f.id)}" data-weight="${f.weight}" data-file="${esc(f.file)}">
          <span class="tdng-card-meta">
            <strong>${esc(f.label)}</strong>
            <em>${esc(f.category)}</em>
          </span>
          <span class="tdng-sample" style="font-family:'${esc(f.id)}', cursive;font-weight:${f.weight};font-size:34px">${esc(TDNG_DEFAULT_NAME)}</span>
          <span class="tdng-note">Loading…</span>
          <button type="button" class="tdng-card-dl">Download PNG</button>
        </li>`).join('\n');
  // Vanilla runtime, verbatim from page.tsx toolJs (plain concatenation, no
  // template literals) — DEFAULT_TEXT interpolates the same single-source
  // constant as the markup.
  const TDNG_RUNTIME = `
(function () {
  "use strict";
  var DEFAULT_TEXT = "${TDNG_DEFAULT_NAME}";
  var tool = document.getElementById("name-design-preview");
  var input = document.getElementById("tdng-text");
  var stage = document.getElementById("tdng-preview");
  if (!tool || !input || !stage || input.getAttribute("data-tdng-bound") === "1") return;
  input.setAttribute("data-tdng-bound", "1");
  var size = document.getElementById("tdng-size");
  var sizeVal = document.getElementById("tdng-size-val");
  var status = document.getElementById("tdng-status");
  var stageFont = document.getElementById("tdng-stage-font");
  var fontSelect = document.getElementById("tdng-font");
  var copyBtn = document.getElementById("tdng-copy");
  var pngBtn = document.getElementById("tdng-download-png");
  var svgBtn = document.getElementById("tdng-download-svg");
  var cards = tool.querySelectorAll(".tdng-card");
  var ready = {};
  var failed = {};
  var settledCount = 0;
  var selected = cards.length > 0 ? cards[0].getAttribute("data-font") : "";

  function fontCard(id) {
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute("data-font") === id) return cards[i];
    }
    return cards[0];
  }

  function currentText() {
    var value = input.value.trim();
    return value.length > 0 ? value : DEFAULT_TEXT;
  }

  function refreshStatus() {
    if (!status) return;
    var failedCount = 0;
    for (var key in failed) {
      if (failed[key]) failedCount++;
    }
    if (settledCount >= cards.length) {
      status.textContent = failedCount === 0
        ? "All " + cards.length + " lettering styles loaded from the site font library — type your name, pick a style, copy or export the design."
        : (cards.length - failedCount) + " of " + cards.length + " styles loaded — the rest preview and export in a fallback font.";
    } else {
      status.textContent = "Loading lettering styles… (" + settledCount + "/" + cards.length + " settled)";
    }
  }

  function render() {
    var text = currentText();
    var px = size ? parseInt(size.value, 10) || 48 : 48;
    if (sizeVal) sizeVal.textContent = String(px);
    var card = selected ? fontCard(selected) : cards[0];
    var family = card ? card.getAttribute("data-font") : "";
    var weight = card ? card.getAttribute("data-weight") || "400" : "400";
    stage.textContent = text;
    stage.style.fontSize = px + "px";
    stage.style.fontFamily = '"' + family + '", cursive';
    stage.style.fontWeight = weight;
    if (stageFont && card) {
      var em = card.querySelector("em");
      stageFont.textContent = family + (em && em.textContent ? " — " + em.textContent : "");
    }
    for (var i = 0; i < cards.length; i++) {
      var row = cards[i];
      var sample = row.querySelector(".tdng-sample");
      if (sample) {
        sample.textContent = text;
        sample.style.fontSize = Math.max(24, Math.round(px * 0.7)) + "px";
      }
      var active = row.getAttribute("data-font") === selected;
      if (row.classList) {
        row.classList.toggle("active", active);
      } else {
        row.className = active ? "tdng-card active" : "tdng-card";
      }
    }
    if (fontSelect && fontSelect.value !== selected) fontSelect.value = selected;
  }

  function selectFont(id) {
    if (!id) return;
    selected = id;
    render();
  }

  function loadFonts() {
    if (typeof FontFace !== "function" || !document.fonts) {
      settledCount = cards.length;
      refreshStatus();
      return;
    }
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var id = card.getAttribute("data-font");
        var file = card.getAttribute("data-file");
        var weight = card.getAttribute("data-weight") || "400";
        var note = card.querySelector(".tdng-note");
        if (!file) {
          settledCount++;
          refreshStatus();
          return;
        }
        var face = new FontFace(id, "url(" + file + ")", { weight: weight });
        face.load().then(function (loaded) {
          document.fonts.add(loaded);
          ready[id] = true;
          settledCount++;
          if (note) note.textContent = "Loaded from the site font library";
          refreshStatus();
        }).catch(function () {
          failed[id] = true;
          settledCount++;
          if (note) note.textContent = "Using fallback font — preview unavailable";
          refreshStatus();
        });
      })(cards[i]);
    }
  }

  function slugify(value) {
    var slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return slug || "name";
  }

  function triggerDownload(href, filename) {
    var link = document.createElement("a");
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function ensureFont(text, id, weight, px, done) {
    var spec = weight + " " + px + 'px "' + id + '", cursive';
    if (ready[id] || failed[id] || !document.fonts || !document.fonts.load) {
      done();
      return;
    }
    try {
      document.fonts.load(spec, text).then(done, done);
    } catch (err) {
      done();
    }
  }

  function buildCanvas(card, done) {
    if (!card) return;
    var id = card.getAttribute("data-font");
    var weight = card.getAttribute("data-weight") || "400";
    var text = currentText();
    var px = 140;
    var pad = Math.round(px * 0.6);
    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext ? canvas.getContext("2d") : null;
    if (!ctx) {
      if (status) status.textContent = "This browser cannot render exports — the previews above still work.";
      return;
    }
    var fontSpec = weight + " " + px + 'px "' + id + '", cursive';
    ensureFont(text, id, weight, px, function () {
      ctx.font = fontSpec;
      var width = Math.ceil(ctx.measureText(text).width) + pad * 2;
      var height = Math.ceil(px * 1.8);
      var scale = width > 12000 ? 12000 / width : 1;
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#141414";
      ctx.textBaseline = "middle";
      ctx.font = fontSpec;
      ctx.fillText(text, pad, height / 2);
      done(canvas, "name-design-" + slugify(text).slice(0, 40) + "-" + slugify(id) + ".png");
    });
  }

  function downloadPng(card) {
    buildCanvas(card, function (canvas, filename) {
      var finish = function (href) {
        triggerDownload(href, filename);
        if (status) status.textContent = "Downloaded " + filename + " — hand it to your artist as the wording, lettercase and style reference.";
      };
      if (typeof canvas.toBlob === "function" && typeof URL !== "undefined" && URL.createObjectURL) {
        canvas.toBlob(function (blob) {
          if (blob) {
            var url = URL.createObjectURL(blob);
            finish(url);
            setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
          } else {
            finish(canvas.toDataURL("image/png"));
          }
        }, "image/png");
      } else {
        finish(canvas.toDataURL("image/png"));
      }
    });
  }

  function embedFontCss(card, done) {
    var id = card.getAttribute("data-font");
    var weight = card.getAttribute("data-weight") || "400";
    var file = card.getAttribute("data-file");
    if (!file || typeof fetch !== "function") { done(""); return; }
    fetch(file).then(function (res) {
      return res.ok ? res.arrayBuffer() : null;
    }).then(function (buf) {
      if (!buf) { done(""); return; }
      var bytes = new Uint8Array(buf);
      var parts = [];
      for (var i = 0; i < bytes.length; i += 8192) {
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)));
      }
      var b64 = "";
      try { b64 = btoa(parts.join("")); } catch (err) { b64 = ""; }
      done(b64 ? "@font-face{font-family:'" + id + "';font-weight:" + weight + ";src:url(data:font/woff2;base64," + b64 + ") format('woff2');}" : "");
    }).catch(function () { done(""); });
  }

  function downloadSvg(card) {
    if (!card) return;
    var id = card.getAttribute("data-font");
    var weight = card.getAttribute("data-weight") || "400";
    var text = currentText();
    var px = 140;
    embedFontCss(card, function (fontCss) {
      var width = 600;
      var height = 252;
      var measure = document.createElement("canvas");
      var ctx = measure.getContext ? measure.getContext("2d") : null;
      if (ctx) {
        ctx.font = weight + " " + px + 'px "' + id + '", cursive';
        width = Math.ceil(ctx.measureText(text).width) + Math.round(px * 1.2);
        height = Math.ceil(px * 1.8);
      }
      var esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">' +
        (fontCss ? "<defs><style>" + fontCss + "</style></defs>" : "") +
        '<rect width="' + width + '" height="' + height + '" fill="#ffffff"/>' +
        '<text x="' + Math.round(px * 0.6) + '" y="' + Math.round(height / 2) + '" font-family="' + id + '" font-weight="' + weight + '" font-size="' + px + '" fill="#141414" dominant-baseline="middle">' + esc + '</text></svg>';
      var filename = "name-design-" + slugify(text).slice(0, 40) + "-" + slugify(id) + ".svg";
      try {
        var blob = new Blob([svg], { type: "image/svg+xml" });
        if (typeof URL !== "undefined" && URL.createObjectURL) {
          var url = URL.createObjectURL(blob);
          triggerDownload(url, filename);
          setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        } else {
          triggerDownload("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), filename);
        }
        if (status) status.textContent = "Downloaded " + filename + " — the style's font is embedded, so it renders anywhere.";
      } catch (err) {
        if (status) status.textContent = "SVG export failed in this browser — the PNG download still works.";
      }
    });
  }

  function execCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyTextFallback(text) {
    var done = function (ok) {
      if (status) status.textContent = ok
        ? "Image copy is not available in this browser — copied the wording as text instead."
        : "Copying was blocked by the browser — select the wording above and copy it manually.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(execCopy(text)); });
    } else {
      done(execCopy(text));
    }
  }

  function copyDesign(card) {
    if (!card) return;
    var text = currentText();
    if (typeof ClipboardItem === "function" && navigator.clipboard && navigator.clipboard.write) {
      buildCanvas(card, function (canvas) {
        try {
          canvas.toBlob(function (blob) {
            if (!blob) { copyTextFallback(text); return; }
            try {
              navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(function () {
                if (status) status.textContent = "Copied the design as a PNG image — paste it anywhere.";
              }, function () { copyTextFallback(text); });
            } catch (err) {
              copyTextFallback(text);
            }
          }, "image/png");
        } catch (err) {
          copyTextFallback(text);
        }
      });
    } else {
      copyTextFallback(text);
    }
  }

  input.addEventListener("input", render);
  if (size) size.addEventListener("input", render);
  if (fontSelect) fontSelect.addEventListener("change", function () { selectFont(fontSelect.value); });
  if (copyBtn) copyBtn.addEventListener("click", function () { copyDesign(selected ? fontCard(selected) : cards[0]); });
  if (pngBtn) pngBtn.addEventListener("click", function () { downloadPng(selected ? fontCard(selected) : cards[0]); });
  if (svgBtn) svgBtn.addEventListener("click", function () { downloadSvg(selected ? fontCard(selected) : cards[0]); });
  for (var j = 0; j < cards.length; j++) {
    (function (card) {
      card.addEventListener("click", function (event) {
        var target = event.target;
        var dl = target && target.closest ? target.closest(".tdng-card-dl") : null;
        if (dl && card.contains(dl)) {
          downloadPng(card);
          return;
        }
        selectFont(card.getAttribute("data-font"));
      });
    })(cards[j]);
  }

  loadFonts();
  render();
})();
`;
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Tattoo Designs Name Generator', null]])}
<main class="tdng-page">
  <header class="tdng-hero">
    <h1>${esc(P.hero.heading)}</h1>
    <p>${esc(P.hero.subheading)}</p>
    <a class="tdng-cta" href="${esc(withSlash(P.hero.cta.href))}">${esc(P.hero.cta.label)}</a>
  </header>

  <article class="tdng-article">
    <h2>${esc(P.intro.heading)}</h2>
${P.intro.paragraphs.map(t => tdngParas(t)).join('\n')}
${P.sections.map(sec => `    <h2>${esc(sec.heading)}</h2>
${sec.paragraphs.map(t => tdngParas(t)).join('\n')}`).join('\n')}

    <h2>${esc(P.checklist.heading)}</h2>
    <ul>
${P.checklist.items.map(item => `      <li>${esc(item)}</li>`).join('\n')}
    </ul>

    <h2>${esc(P.embedPlaceholder.heading)}</h2>
    <p>
      Type your name below and the generator re-renders it across eight real lettering styles
      from the site font library as you type. Pick a style, scale it to your placement, then
      copy the design or export a clean PNG or SVG of the exact spelling and lettercase — the
      reference your artist traces. For ink color, background and a longer style list, the
      <a href="${esc(withSlash(P.embedPlaceholder.embedHref))}">tattoo design generator</a> is the full-page tool.
    </p>

    <div class="tdng-tool" id="name-design-preview" role="region" aria-label="Tattoo designs name generator">
      <div class="tdng-controls">
        <div class="tdng-field">
          <label for="tdng-text">Type your name or word</label>
          <input id="tdng-text" class="tdng-input" type="text" value="${esc(TDNG_DEFAULT_NAME)}" maxlength="30" autocomplete="off" spellcheck="false" placeholder="e.g. Mia, Alexander, Rose">
        </div>
        <div class="tdng-field">
          <label for="tdng-size">
            Preview size (<span id="tdng-size-val">48</span>px)
          </label>
          <input id="tdng-size" class="tdng-range" type="range" min="24" max="72" step="2" value="48">
        </div>
        <div class="tdng-field">
          <label for="tdng-font">Lettering style</label>
          <select id="tdng-font" class="tdng-input">
${tdngOptions}
          </select>
        </div>
      </div>

      <p class="tdng-status" id="tdng-status" aria-live="polite">
        Loading lettering styles… (0/${TDNG_FONTS.length} settled)
      </p>

      <div class="tdng-stage">
        <span class="tdng-stage-meta" id="tdng-stage-font">
          ${esc(TDNG_FONTS[0].label)} — ${esc(TDNG_FONTS[0].category)}
        </span>
        <div class="tdng-preview" id="tdng-preview" style="font-family:'${esc(TDNG_FONTS[0].id)}', cursive;font-weight:${TDNG_FONTS[0].weight};font-size:48px">${esc(TDNG_DEFAULT_NAME)}</div>
        <div class="tdng-actions">
          <button type="button" id="tdng-copy" class="tdng-copy">Copy design</button>
          <button type="button" id="tdng-download-png" class="tdng-download">Download PNG</button>
          <button type="button" id="tdng-download-svg" class="tdng-download">Download SVG</button>
        </div>
      </div>

      <ul class="tdng-grid">
${tdngCards}
      </ul>

      <p class="tdng-hint">
        Everything runs in your browser — nothing you type is uploaded or stored. Copy puts the
        finished design on your clipboard (the wording as text when image copy is blocked);
        downloads save a clean high-resolution PNG on a plain white background or an SVG with
        the font embedded — no watermark, no account, unlimited. Hand the file to your artist
        as the wording, lettercase and style reference.
      </p>
    </div>

    <h2>${esc(P.faqHeading)}</h2>
${P.faqs.map(f => `    <div>
      <h3>${esc(f.question)}</h3>
      <p>${esc(f.answer)}</p>
    </div>`).join('\n')}

    <h2>${esc(P.outro.heading)}</h2>
    <p>${esc(P.outro.body)}</p>
    <a class="tdng-cta" href="${esc(withSlash(P.outro.ctaHref))}">${esc(P.outro.ctaLabel)}</a>

    <h2>Keep exploring tattoo lettering</h2>
    <ul>
      <li>
        Want the whole flow in one place? The
        <a href="${esc(withSlash(P.embedPlaceholder.embedHref))}">tattoo design generator</a> renders
        your exact wording with ink and background controls and exports a print-ready file.
      </li>
${P.internalLinks.map(l => `      <li>
        <a href="${esc(withSlash(l.href))}">${esc(l.anchorText)}</a> — ${esc(l.context)}
      </li>`).join('\n')}
    </ul>
  </article>

  <footer class="tdng-footer">
    Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
  </footer>

  <script>${TDNG_RUNTIME}</script>
</main>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('tattoo-designs-name-generator/index.html', page({
    head: baseHead({ title: P.meta.title, meta: P.meta.description, path: '/tattoo-designs-name-generator/' }) + '\n' + gtag() + '\n<style>' + TDNG_CSS + '</style>',
    body,
  }));
}

// build guard (chg_de1c44fb998e4bf2bc50): the three 12-18 routes MUST land in
// dist — their absence is exactly the production 404 this port fixes.
// 增长·2026-12-28 static-build port (task_6cd456121be94cdebe63): /tattoo-text-generator/
// joins this guard — its Next.js page, inlinks and app/sitemap.ts entry were all in the
// repo while this static build never emitted the route, so the live URL 404'd; the
// requiredArtifact check below turns any future regression into a loud build failure.
// 增长·12-31 (chg_7d55da18ec724cafbe53): both aesthetic tool pages join the guard too
// (dist/ae-core.js, afg.js and abm.js are emitted beside them by the block above).
// 竞品·inkstudio static-build port (chg_1505178111014c4fb360, task_04412ebd514b4fce8cf6):
// /alternatives/inkstudio-ai/ joins the guard — page code, content.ts and the app/sitemap.ts
// entry were merged while this build never emitted the route, so production GET 404'd
// (live-verified 2026-12-31); same root cause and fix pattern as the /tattoo-text-generator 404.
// 增长·name-tattoo 404-fix (chg_4c035a938a394cdfb3ba, task_a3453bbc66c447fe8511):
// /name-tattoo-generator/ joins the guard — its Next.js page, inbound links and the
// app/sitemap.ts entry were merged while this build never emitted the route, so
// production GET 404'd; same root cause and fix pattern as the two sibling
// name-tattoo routes above.
// 新内页排期 #4 (task_1bbb64c68b154a1da983): /tattoo-designs-name-generator/ joins the
// guard — its Next.js page exists but this build previously had no output step for the
// route, which is exactly how every earlier new page 404'd; the check below turns any
// regression into a loud build failure and also verifies the page's ogImage artifact.
for (const requiredArtifact of ['alternatives/tat-ink-ai/index.html', 'alternatives/blackink-ai/index.html', 'alternatives/inkstudio-ai/index.html', 'tattoo-price-calculator/index.html', 'tattoo-text-generator/index.html', 'aesthetic-font-generator/index.html', 'aesthetic-bio-maker/index.html', 'tattoo-stencil-maker/index.html', 'name-tattoo-fonts-generator/index.html', 'name-tattoo-generator/index.html', 'tattoo-designs-name-generator/index.html']) {
  if (!written.includes(requiredArtifact)) throw new Error('build: expected route artifact missing from dist: ' + requiredArtifact);
}
// ogImage requiredArtifact for the new page: baseHead references the shared
// dist/og-image.png (copied from public/og-image.png above); it must ship with
// the HTML or the page's OG card breaks.
if (!existsSync(join(DIST, 'og-image.png'))) throw new Error('build: expected ogImage artifact missing from dist: og-image.png (required by /tattoo-designs-name-generator/)');

// ===== legal & trust pages (真实独立路由, plain typography reuse) =====
const prosePage = ({ path, title, h1, inner, noindex = false, extraHead = '', meta }) => {
  // R17: legal pages keep their plain layout (no hero, no crumb — status quo per
  // the 30-page matrix "legal ×2 + about + contact + 404: 现状各自维持"); their
  // footer .fdisc FAQ link points at the home FAQ (no local #faq section).
  footer._isHome = true;
  const body = `
${header()}
<div class="wrap"><article class="prose cols" style="padding:40px 24px 64px">
<h1 style="font-family:var(--font-display);font-weight:600;font-size:42px;line-height:1.1">${esc(h1)}</h1>
${inner}
</article></div>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  footer._isHome = false;
  write(path, page({
    head: baseHead({ title, meta: meta || (title.split('–')[0].trim() + ' — ' + SITE.brand), path, noindex }) + extraHead,
    body,
  }));
};

// about / privacy / terms / contact — 墨盾 v0 定稿正文 (R10.2 B1)
// legal-pages/*.md is the source of truth; build does 排版装配 only (md → .prose markup),
// 条款文字逐字保留。md H1 → page <h1>; "## X" → <h3>. metaLine (About) is the md first line.
// task_7d8c8b3e19ab4a8fb574: legal-pages now lives INSIDE the repository at
// legal-pages/<name> — the build never reads outside it (the ../legal-pages sibling
// directory was never committed). Per-file contract (md()/legalSource):
//   1. legal-pages/<name> exists → return its content verbatim (behavior unchanged);
//   2. missing → synthesize a minimal valid markdown placeholder AT THAT EXACT PATH
//      (title from the page name, neutral "pending content" body), write it there, and
//      return it — the build continues, never throws, no network fetch.
// The four route documents are checked in (legal-pages/{about,privacy,terms,contact}.md);
// synthesis only fires when one is absent, so a fresh checkout still builds.
const LEGAL_PAGES_DIR = join(ROOT, 'legal-pages');
const LEGAL_PLACEHOLDER_TITLES = {
  'about.md': 'About',
  'privacy.md': 'Privacy Policy',
  'terms.md': 'Terms of Service',
  'contact.md': 'Contact',
};
const legalPlaceholder = (name) => {
  const title = LEGAL_PLACEHOLDER_TITLES[name]
    || name.replace(/\.md$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return `# ${title}\n\nThis page is pending content. The full text has not been published yet — it will appear here once its source document is checked in.\n`;
};
const legalSource = (name) => {
  const p = join(LEGAL_PAGES_DIR, name);
  if (existsSync(p)) return readFileSync(p, 'utf8');
  const md = legalPlaceholder(name);
  mkdirSync(LEGAL_PAGES_DIR, { recursive: true });
  writeFileSync(p, md);
  console.warn(`[build] warning: legal-pages/${name} was missing — synthesized a minimal placeholder at that path (page is pending content). Check in the real document to override it.`);
  return md;
};
const FALLBACK_LEGAL_INNER = (label) => `<p><em>Build-time fallback.</em> The source document for this page is not committed to the repository, so the full published text is not included in this build.</p>
<p>For the authoritative ${label} — or any question about this site — email <a href="mailto:${SITE.contactEmail}">${SITE.contactEmail}</a>.</p>`;

// about
{
  const m = legalSource('about.md');
  const inner = m == null ? FALLBACK_LEGAL_INNER('About page') : legalInner(m);
  prosePage({
    path: 'about/index.html',
    title: 'About ' + SITE.brand,
    h1: 'About',
    meta: 'Who runs this tattoo lettering generator, what the tool is (and is not), and how the fonts are licensed.',
    inner,
    extraHead: schemaTag({ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.brand, url: absUrl('/'), email: SITE.contactEmail }),
  });
}

// privacy
{
  const m = legalSource('privacy.md');
  const inner = m == null ? FALLBACK_LEGAL_INNER('Privacy Policy') : legalInner(m);
  prosePage({
    path: 'privacy/index.html',
    title: 'Privacy Policy — ' + SITE.brand,
    h1: 'Privacy Policy',
    meta: 'What this tattoo lettering generator collects (and does not): local-only tool input, waitlist email use, abuse prevention, analytics and your privacy rights.',
    inner,
  });
}

// terms
{
  const m = legalSource('terms.md');
  const inner = m == null ? FALLBACK_LEGAL_INNER('Terms of Service') : legalInner(m);
  prosePage({
    path: 'terms/index.html',
    title: 'Terms of Service — ' + SITE.brand,
    h1: 'Terms of Service',
    meta: 'Rules for using this tattoo lettering generator: free personal-use exports, acceptable use, age, fonts and licensing, and warranties.',
    inner,
  });
}

// contact — R12: indexable (expert sites keep contact findable: brand-nav searches,
// E-E-A-T trust signal; noindex here was blocking prod-domain indexing checklist item 3)
{
  const m = legalSource('contact.md');
  const inner = m == null ? FALLBACK_LEGAL_INNER('Contact page') : legalInner(m);
  prosePage({
    path: 'contact/index.html',
    title: 'Contact — ' + SITE.brand,
    h1: 'Contact',
    meta: 'How to reach us: email for questions, font licensing queries, feedback, and privacy requests.',
    inner,
  });
}

// ===== 404 page (R9.5 P1-2: workerd assets not_found_handling="404-page" serves /404.html) =====
{
  footer._isHome = true; // R17: no local #faq on 404 — fdisc links home FAQ
  const body = `
${header()}
${crumbR17([['Home', '/'], ['Page not found', null]])}
<div class="wrap"><article class="prose" style="max-width:760px;padding:40px 24px 64px;text-align:center">
<h1 style="font-family:var(--font-display);font-weight:600;font-size:42px;line-height:1.1">404</h1>
<p class="answer" style="margin:0 auto 20px">Page not found — the link may be old or mistyped.</p>
<p style="margin-bottom:24px"><a href="/" style="color:var(--flash-red)">← Back to the lettering generator</a></p>
<p style="font-size:14px;color:var(--ink-45)">Style pages:
<a href="/cursive-tattoo-lettering/">Cursive</a> ·
<a href="/calligraphy-tattoo-lettering/">Calligraphy</a> ·
<a href="/old-english-tattoo-lettering/">Old English</a> ·
<a href="/fine-line-tattoo-lettering/">Fine Line</a> ·
<a href="/chicano-tattoo-lettering/">Chicano</a> ·
<a href="/tattoo-font-generator-copy-and-paste/">Copy &amp; Paste</a></p>
</article></div>
${footer()}
<script src="/tool.js" defer></script>
<script src="/r17.js" defer></script>
`;
  write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page Not Found — ${esc(SITE.brand)}</title>
<meta name="robots" content="noindex, follow">
${cfBeaconTag()}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="/favicon.ico" sizes="16x16 32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<script>if(!/\\.workers\\.dev$/.test(location.hostname)){var d=document,s=d.createElement('script');s.defer=true;s.setAttribute('data-domain','${SITE.domain}');s.src='https://plausible.shipsolo.io/js/script.js';d.head.appendChild(s);}</script>
${analyticsTagsExtra()}
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`);
  footer._isHome = false;
}

// ===== static assets =====
// fonts
mkdirSync(join(DIST, 'fonts'), { recursive: true });
for (const f of readdirSync(join(ROOT, 'public', 'fonts'))) copyFileSync(join(ROOT, 'public', 'fonts', f), join(DIST, 'fonts', f));
// C1: publish the font license manifest with dist (per-font license chain, publicly reachable)
copyFileSync(join(ROOT, 'fonts', 'license-manifest.md'), join(DIST, 'fonts', 'license-manifest.md'));
copyFileSync(join(ROOT, 'public', 'og-image.png'), join(DIST, 'og-image.png'));

// R12.2: IndexNow key file — served at site root as /{key}.txt (content = key).
// Picked up from public/ so the key is stable across builds.
{
  const kf = readdirSync(join(ROOT, 'public')).find(f => /^[0-9a-f]{32}\.txt$/.test(f));
  if (kf) copyFileSync(join(ROOT, 'public', kf), join(DIST, kf));
}
// favicon (ink square with red dot, matches flash-sheet identity)
writeFileSync(join(DIST, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#14120E"/><text x="16" y="23" font-family="Georgia,serif" font-size="20" font-style="italic" text-anchor="middle" fill="#F3EEE4">T</text><circle cx="26" cy="7" r="3" fill="#C22F2F"/></svg>`);
copyFileSync(join(ROOT, 'public', 'favicon.ico'), join(DIST, 'favicon.ico'));
copyFileSync(join(ROOT, 'public', 'apple-touch-icon.png'), join(DIST, 'apple-touch-icon.png'));
// BWT: Bing Webmaster Tools site verification file (served at /BingSiteAuth.xml)
copyFileSync(join(ROOT, 'public', 'BingSiteAuth.xml'), join(DIST, 'BingSiteAuth.xml'));

// analytics-404 (task_0d88e032b8e94fa3bd6f): public/** is copied selectively above
// (fonts / og-image / indexnow key / favicons / BingSiteAuth) — public/analytics/track.js
// was never in that list, so the previous round's source-only fix (the intentional
// no-op placeholder, see its header comment) never reached dist/ and the homepage's
// /analytics/track.js request kept 404ing in production. Copy the whole public/analytics
// directory (same pattern as public/fonts) so every file referenced under /analytics/*
// is real in the deploy artifact. Serving is the contract: the file stays a no-op —
// no tracking added, no analytics tag or reference changed. Routing verified clean:
// functions/api/_middleware.js only diverts /api/_site/events, and worker/worker.js's
// JSON 404 only covers /api/* (track.js skips the trailing-slash 301 — it has a dot —
// and flows straight to env.ASSETS.fetch), so no middleware/Worker pass-through needed.
mkdirSync(join(DIST, 'analytics'), { recursive: true });
for (const f of readdirSync(join(ROOT, 'public', 'analytics'))) {
  copyFileSync(join(ROOT, 'public', 'analytics', f), join(DIST, 'analytics', f));
}

// tool.js + cp.js (client JS) + unicode-map.js (shared by SSG build and cp.js)
copyFileSync(join(ROOT, 'src', 'tool.js'), join(DIST, 'tool.js'));
copyFileSync(join(ROOT, 'src', 'cp.js'), join(DIST, 'cp.js'));
copyFileSync(join(ROOT, 'src', 'unicode-map.js'), join(DIST, 'unicode-map.js'));
// R15: culture-cluster client scripts
copyFileSync(join(ROOT, 'src', 'runes.js'), join(DIST, 'runes.js'));
copyFileSync(join(ROOT, 'src', 'ambigram.js'), join(DIST, 'ambigram.js'));
// R17: nav dropdown + hamburger drawer interactions (t_58e67ca1)
copyFileSync(join(ROOT, 'src', 'r17.js'), join(DIST, 'r17.js'));
// R20.1: placement generator client (crypto RNG, no URL state)
copyFileSync(join(ROOT, 'src', 'r201.js'), join(DIST, 'r201.js'));
// R23a: client layer for preset chips / roman converter / A–Z filter / morse encode
copyFileSync(join(ROOT, 'src', 'r23.js'), join(DIST, 'r23.js'));
// R27 (t_74caf335): korean romanization suggestions + greek letter panel
copyFileSync(join(ROOT, 'src', 'r27.js'), join(DIST, 'r27.js'));

// robots.txt
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${absUrl('/sitemap.xml')}\n`);

// sitemap.xml (38 URLs — R13.6: 13 → R15: +6 culture = 19 → R16.2: +11 batch-2 =
// 2 aggregates + size chart hub + 8 placements; price calculator 6 页已砍 — the
// single-page calculator below replaces the cut cluster in the index;
// R20.1: +1 random tattoo placement generator = 31; R25c: +2 meaning pages = 33;
// 12-11 growth fix (static-build port): +2 tattoo design generator pages = 35;
// 12-18 competitor port (chg_de1c44fb998e4bf2bc50): +3 — tat.ink + BlackInk
// comparisons + tattoo price calculator = 38;
// 增长·2026-12-28 static-build port (task_6cd456121be94cdebe63): +1
// /tattoo-text-generator/ = 39;
// 增长·12-31 (chg_7d55da18ec724cafbe53): +2 aesthetic tool pages =
// /aesthetic-font-generator/ + /aesthetic-bio-maker/ — listed here (the live
// sitemap.xml actually served) and in app/sitemap.ts so both stay in sync.
// 竞品·inkstudio static-build port (chg_1505178111014c4fb360): +1
// /alternatives/inkstudio-ai/ = 42 — the app/sitemap.ts entry already exists and
// stays untouched; this is the live sitemap.xml actually served.
// 增长·name-tattoo 404-fix (chg_4c035a938a394cdfb3ba): +1 /name-tattoo-generator/ —
// the app/sitemap.ts entry already exists and stays untouched; this is the live
// sitemap.xml actually served.
// 新内页排期 #4 (task_1bbb64c68b154a1da983): +1 /tattoo-designs-name-generator/ = 44 —
// the app/sitemap.ts entry is added in lockstep; this is the live sitemap.xml served.
const sitemapUrls = ['/', ...C.STYLES.map(s => '/' + s.slug + '/'), ...CULTURE.map(p => '/' + p.slug + '/'), '/rune-tattoo-meanings/', '/celtic-tattoo-meanings/', '/tattoo-font-generator-copy-and-paste/', '/lettering-styles/', '/writing-systems/', '/tattoo-size-chart/', ...R162.PLACEMENTS.map(p => '/tattoo-size-chart/' + p.slug + '/'), '/random-tattoo-placement-generator/', '/tattoo-design-generator/', '/tattoo-design-font-generator/', '/tattoo-text-generator/', '/aesthetic-font-generator/', '/aesthetic-bio-maker/', '/alternatives/tat-ink-ai/', '/alternatives/blackink-ai/', '/alternatives/inkstudio-ai/', '/tattoo-price-calculator/', '/tattoo-stencil-maker/', '/name-tattoo-fonts-generator/', '/name-tattoo-generator/', '/tattoo-designs-name-generator/', '/about/', '/contact/', '/privacy/', '/terms/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemapUrls.map(u => `  <url><loc>${absUrl(u)}</loc></url>`).join('\n') + '\n</urlset>\n');

console.log('Built pages:');
for (const w of written) console.log(' -', w);
console.log(`total pages: ${written.length}`);
