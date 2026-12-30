// Aesthetic font generator — new pure-frontend Unicode tool page (change
// 增长·12-31, task: 实现 /aesthetic-font-generator 纯前端 Unicode 花体转换页).
// The visitor types any word, name or bio line and every row redraws instantly
// as fancy unicode text in thirteen styles: the spaced vaporwave aesthetic
// look, unspaced fullwidth, cursive script, bold script, fraktur, bold
// fraktur, small caps, double-struck outline, monospace, serif italic, bold
// italic, serif bold and sans bold italic — one-tap copy per row
// (navigator.clipboard, execCommand fallback).
//
// Zero external API calls, zero keys, nothing uploaded or stored: the whole
// tool is character arithmetic in the browser. The eight Mathematical
// Alphanumeric styles reuse the exact anchors from src/unicode-map.js
// (read-only single source — same values, same fill conventions, same
// apostrophe/dash dressing) through the imported unicodeStyle helper. The five
// additional styles (aesthetic spaced, fullwidth, small caps, double-struck,
// monospace) are defined below with the same contiguous-offset convention; the
// double-struck letter holes are filled with their canonical Letterlike
// Symbols equivalents (C U+2102, H U+210D, N U+2115, P U+2119, Q U+211A,
// R U+211D, Z U+2124, lowercase l U+2113).
//
// Interactivity ships as ONE inline ES module (AFG_RUNTIME below) instead of
// an external /afg.js because this task may write only this single page file.
// The runtime carries a self-contained copy of the same style maps so the SSR
// rows and the live-typing output can never drift — edit the module maps and
// AFG_RUNTIME together. Markup contract: #afg-txt input (maxLength 40),
// .afg-row rows carrying data-style/data-label, .afg-out output span,
// .afg-copy button. The runtime avoids every character HTML escaping could
// rewrite (no angle brackets, no ampersands), so the emitted page is
// byte-stable regardless of how the build renders style and script children.
//
// SEO: canonical /aesthetic-font-generator (no trailing slash, matching the
// sitemap convention), multi-platform coverage for Instagram / Discord /
// TikTok / Roblox, FAQ as h3+p like the sibling copy-and-paste page. Section
// order: hero, tool, what-it-is, styles at a glance, where each style shines
// (per platform), vaporwave explainer, steps, where styled text can and
// cannot go, FAQ, then backlinks (cursive / calligraphy / handwriting tattoo
// lettering, the copy-and-paste guide, and the aesthetic bio maker sibling).
import { unicodeStyle } from "../../src/unicode-map.js";

export const metadata = {
  title: "Aesthetic Font Generator — Unicode Fonts to Copy and Paste",
  description:
    "Free aesthetic font generator: type any text and copy it instantly as fancy unicode fonts — spaced vaporwave aesthetic, cursive, fraktur, small caps and more for Instagram, Discord, TikTok and Roblox bios.",
  alternates: { canonical: "/aesthetic-font-generator" },
};

const pageCss = `
.afg-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.afg-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.afg-hero p{font-size:18px;color:#4c463a;margin:0}
.afg-hero-cta{margin:18px 0 0}
.afg-button{display:inline-block;background:#6d4a1f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:16px}
.afg-button:hover{background:#583a17}
.afg-article a{color:#6d4a1f}
.afg-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.afg-article p{margin:0 0 14px}
.afg-article h3{font-size:20px;margin:26px 0 8px;line-height:1.3}
.afg-article ul,.afg-article ol{margin:0 0 16px;padding-left:22px}
.afg-article li{margin:0 0 8px}
.afg-tool{margin:26px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px 16px;scroll-margin-top:24px}
.afg-tool-title{font-size:20px;font-weight:700;margin:0 0 2px}
.afg-tool label{display:block;font-size:14px;color:#4c463a;margin:12px 0 6px}
.afg-tool a{color:#6d4a1f}
.afg-input{width:100%;max-width:460px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:18px;background:#fff;color:#1c1a16}
.afg-hint{font-size:13px;color:#6b6455;margin:10px 0 0}
.afg-rows{list-style:none;margin:12px 0 0;padding:0}
.afg-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px dashed #e4dcc8}
.afg-row:first-child{border-top:0}
.afg-lbl{flex:0 0 150px;font-size:13px;color:#6b6455}
.afg-out{flex:1 1 auto;font-size:22px;line-height:1.45;overflow-wrap:anywhere;font-family:"Noto Sans Math","Segoe UI Symbol","Apple Symbols","Segoe UI Historic",sans-serif}
.afg-copy{flex:0 0 auto;background:#6d4a1f;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-size:14px;cursor:pointer}
.afg-copy:hover{background:#583a17}
.afg-copy.copied{background:#3e6b32}
.afg-platforms{margin:0 0 16px;padding:12px 16px;border:1px solid #d9d2c0;border-radius:10px;background:#fffdf6}
.afg-platforms li{margin:0 0 8px;font-size:16px}
.afg-platforms li:last-child{margin-bottom:0}
.afg-faq h3{font-size:18px;margin:22px 0 6px}
.afg-faq p{margin:0 0 12px}
.afg-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.afg-footer a{color:#6d4a1f}
@media (max-width:560px){.afg-lbl{flex:0 0 110px}.afg-out{font-size:18px}}
`;

// ---- additional style maps (AFG_RUNTIME below carries a copy: keep in sync) ----
// Anchors follow the same contiguous-offset convention as src/unicode-map.js:
// monospace U+1D670 / U+1D68A, digits U+1D7F6; double-struck U+1D538 / U+1D552,
// digits U+1D7D8, with the canonical Letterlike Symbols filling the holes.
const AF_ANCHORS = {
  monospace: { upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
  doubleStruck: {
    upper: 0x1d538, lower: 0x1d552, digits: 0x1d7d8,
    fills: { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124, l: 0x2113 },
  },
};

// Unicode small capitals (Phonetic Extensions + Latin Letterlike). q and x
// have no small-cap code points and pass through unchanged — the standard
// generator behavior.
const SMALL_CAPS = {
  a: 0x1d00, b: 0x0299, c: 0x1d04, d: 0x1d05, e: 0x1d07, f: 0xa730, g: 0x0262,
  h: 0x029c, i: 0x026a, j: 0x1d0a, k: 0x1d0b, l: 0x029f, m: 0x1d0d, n: 0x0274,
  o: 0x1d0f, p: 0x1d18, r: 0x0280, s: 0xa731, t: 0x1d1b, u: 0x1d1c, v: 0x1d20,
  w: 0x1d21, y: 0x028f, z: 0x1d22,
};

// Same bodies as AFG_RUNTIME below — keep the two copies textually identical.
function afChar(key, ch) {
  if (key === "fullwidth" || key === "aesthetic") {
    if (/[!-~]/.test(ch)) return String.fromCharCode(0xff01 + ch.charCodeAt(0) - 0x21);
    return ch;
  }
  if (key === "smallCaps") {
    const sc = SMALL_CAPS[ch.toLowerCase()];
    if (sc) return String.fromCodePoint(sc);
    return ch;
  }
  const m = AF_ANCHORS[key];
  if (!m) return ch;
  if (m.fills) { const fl = m.fills[ch]; if (fl) return String.fromCodePoint(fl); }
  if (/[A-Z]/.test(ch)) return String.fromCodePoint(m.upper + ch.charCodeAt(0) - 65);
  if (/[a-z]/.test(ch)) return String.fromCodePoint(m.lower + ch.charCodeAt(0) - 97);
  if (m.digits) { if (/[0-9]/.test(ch)) return String.fromCodePoint(m.digits + ch.charCodeAt(0) - 48); }
  return ch;
}

function afStyle(key, text) {
  const out = [];
  Array.from(String(text == null ? "" : text)).forEach((ch) => out.push(afChar(key, ch)));
  return out.join(key === "aesthetic" ? " " : "");
}

function styleText(key, text) {
  if (key === "fullwidth" || key === "aesthetic" || key === "smallCaps") return afStyle(key, text);
  if (AF_ANCHORS[key]) return afStyle(key, text);
  return unicodeStyle(key, text);
}

// Row keys: the 8 Mathematical Alphanumeric keys mirror CP_STYLES in
// src/unicode-map.js (rendered through the imported unicodeStyle); the other
// 5 render through the AF maps above.
const EXAMPLE_TEXT = "aesthetic"; // keep in sync with EXAMPLE in AFG_RUNTIME
const MAX_INPUT = 40;             // keep in sync with MAXLEN in AFG_RUNTIME

const AFG_ROWS = [
  { key: "aesthetic", label: "Aesthetic (spaced)", tag: "aesthetic spaced" },
  { key: "fullwidth", label: "Vaporwave fullwidth", tag: "vaporwave fullwidth" },
  { key: "script", label: "Cursive script", tag: "script" },
  { key: "boldScript", label: "Bold script", tag: "bold script" },
  { key: "fraktur", label: "Fraktur gothic", tag: "fraktur" },
  { key: "boldFraktur", label: "Bold fraktur", tag: "bold fraktur" },
  { key: "smallCaps", label: "Small caps", tag: "small caps" },
  { key: "doubleStruck", label: "Double-struck", tag: "double-struck" },
  { key: "monospace", label: "Monospace", tag: "monospace" },
  { key: "italic", label: "Serif italic", tag: "italic" },
  { key: "boldItalic", label: "Bold italic", tag: "bold italic" },
  { key: "bold", label: "Serif bold", tag: "bold" },
  { key: "sansBoldItalic", label: "Sans bold italic", tag: "sans bold italic" },
];

// Self-contained browser runtime: the same maps as the module scope (SSR rows
// and live typing can never drift — edit both together), live re-render on
// input, and per-row copy with navigator.clipboard plus an execCommand
// fallback. Deliberately written without angle brackets or ampersands so the
// emitted script is identical whether or not the build HTML-escapes children.
const AFG_RUNTIME = `
// Aesthetic font generator live rows — self-contained browser runtime (no
// network, no storage). Mirrors the module maps in page.tsx: keep in sync.
var CP_STYLES = {
  boldScript: { upper: 0x1d4d0, lower: 0x1d4ea },
  boldFraktur: { upper: 0x1d56c, lower: 0x1d586 },
  fraktur: { upper: 0x1d504, lower: 0x1d51e, fills: { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 } },
  script: { upper: 0x1d49c, lower: 0x1d4b6, fills: { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134, h: 0x210e } },
  boldItalic: { upper: 0x1d468, lower: 0x1d482 },
  italic: { upper: 0x1d434, lower: 0x1d44e, fills: { h: 0x210e } },
  bold: { upper: 0x1d400, lower: 0x1d41a, digits: 0x1d7ce },
  sansBoldItalic: { upper: 0x1d63c, lower: 0x1d656, digits: 0x1d7ec }
};
var AF_ANCHORS = {
  monospace: { upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
  doubleStruck: { upper: 0x1d538, lower: 0x1d552, digits: 0x1d7d8, fills: { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124, l: 0x2113 } }
};
var SMALL_CAPS = { a: 0x1d00, b: 0x0299, c: 0x1d04, d: 0x1d05, e: 0x1d07, f: 0xa730, g: 0x0262, h: 0x029c, i: 0x026a, j: 0x1d0a, k: 0x1d0b, l: 0x029f, m: 0x1d0d, n: 0x0274, o: 0x1d0f, p: 0x1d18, r: 0x0280, s: 0xa731, t: 0x1d1b, u: 0x1d1c, v: 0x1d20, w: 0x1d21, y: 0x028f, z: 0x1d22 };
var EXAMPLE = 'aesthetic';
var MAXLEN = 40;

function mapChar(style, ch) {
  var s = CP_STYLES[style];
  if (!s) return ch;
  if (s.fills) { var f = s.fills[ch]; if (f) return String.fromCodePoint(f); }
  if (/[A-Z]/.test(ch)) return String.fromCodePoint(s.upper + ch.charCodeAt(0) - 65);
  if (/[a-z]/.test(ch)) return String.fromCodePoint(s.lower + ch.charCodeAt(0) - 97);
  if (s.digits) { if (/[0-9]/.test(ch)) return String.fromCodePoint(s.digits + ch.charCodeAt(0) - 48); }
  if (ch === String.fromCharCode(39)) return String.fromCodePoint(8217);
  if (ch === String.fromCharCode(34)) return String.fromCodePoint(8221);
  if (ch === '-') return String.fromCodePoint(8211);
  return ch;
}
function unicodeStyle(style, text) {
  var out = [];
  Array.from(String(text == null ? '' : text)).forEach(function (ch) { out.push(mapChar(style, ch)); });
  return out.join('');
}
function afChar(key, ch) {
  if (key === 'fullwidth' || key === 'aesthetic') {
    if (/[!-~]/.test(ch)) return String.fromCharCode(0xff01 + ch.charCodeAt(0) - 0x21);
    return ch;
  }
  if (key === 'smallCaps') {
    var sc = SMALL_CAPS[ch.toLowerCase()];
    if (sc) return String.fromCodePoint(sc);
    return ch;
  }
  var m = AF_ANCHORS[key];
  if (!m) return ch;
  if (m.fills) { var fl = m.fills[ch]; if (fl) return String.fromCodePoint(fl); }
  if (/[A-Z]/.test(ch)) return String.fromCodePoint(m.upper + ch.charCodeAt(0) - 65);
  if (/[a-z]/.test(ch)) return String.fromCodePoint(m.lower + ch.charCodeAt(0) - 97);
  if (m.digits) { if (/[0-9]/.test(ch)) return String.fromCodePoint(m.digits + ch.charCodeAt(0) - 48); }
  return ch;
}
function afStyle(key, text) {
  var out = [];
  Array.from(String(text == null ? '' : text)).forEach(function (ch) { out.push(afChar(key, ch)); });
  return out.join(key === 'aesthetic' ? ' ' : '');
}
function styleText(key, text) {
  if (key === 'fullwidth' || key === 'aesthetic' || key === 'smallCaps') return afStyle(key, text);
  if (AF_ANCHORS[key]) return afStyle(key, text);
  return unicodeStyle(key, text);
}

var input = document.getElementById('afg-txt');
var rows = Array.prototype.slice.call(document.querySelectorAll('.afg-row'));

function currentText() {
  if (!input) return EXAMPLE;
  var v = input.value.slice(0, MAXLEN);
  return v === '' ? EXAMPLE : v;
}
function refresh() {
  var text = currentText();
  rows.forEach(function (row) {
    var out = row.querySelector('.afg-out');
    if (out) out.textContent = styleText(row.getAttribute('data-style'), text);
  });
}
function flash(btn) {
  var original = btn.getAttribute('data-label') || btn.textContent;
  btn.setAttribute('data-label', original);
  btn.textContent = 'Copied ✓';
  btn.className = 'afg-copy copied';
  setTimeout(function () {
    btn.textContent = original;
    btn.className = 'afg-copy';
  }, 1200);
}
function legacyCopy(text) {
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

rows.forEach(function (row) {
  var btn = row.querySelector('.afg-copy');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var out = row.querySelector('.afg-out');
    var text = out ? out.textContent : '';
    if (!text) return;
    var clip = navigator.clipboard;
    if (clip) {
      if (clip.writeText) {
        clip.writeText(text).then(function () { flash(btn); }, function () {
          if (legacyCopy(text)) flash(btn);
        });
      } else if (legacyCopy(text)) { flash(btn); }
    } else if (legacyCopy(text)) { flash(btn); }
  });
});

if (input) {
  input.addEventListener('input', refresh);
  refresh();
}
`;

export default function Page() {
  return (
    <main className="afg-page">
      <style>{pageCss}</style>

      <header className="afg-hero">
        <h1>Aesthetic Font Generator</h1>
        <p>
          Type any word, name or bio line and watch it redraw instantly in
          thirteen unicode font styles — the spaced ａｅｓｔｈｅｔｉｃ
          vaporwave look, cursive script, gothic fraktur, small caps,
          double-struck outline, monospace and more. Copy any style with one
          tap and paste it straight into your Instagram bio, a Discord message,
          a TikTok caption or a Roblox name field.
        </p>
        <p>
          What you copy is text, not a font file: every letter is swapped for a
          lookalike unicode character, so the style travels inside the
          characters themselves and pastes anywhere ordinary text goes — no
          app install, no image, no sign-up.
        </p>
        <p className="afg-hero-cta">
          <a className="afg-button" href="#afg-tool">Type your text and copy a style</a>
        </p>
      </header>

      <section id="afg-tool" className="afg-tool" aria-label="Aesthetic font generator tool">
        <p className="afg-tool-title">Try every style — right here</p>
        <label htmlFor="afg-txt">Type a word, name or short bio line (up to 40 characters)</label>
        <input
          id="afg-txt"
          name="afg-txt"
          type="text"
          className="afg-input"
          defaultValue={EXAMPLE_TEXT}
          maxLength={MAX_INPUT}
          autoComplete="off"
          spellCheck={false}
        />
        <ul className="afg-rows">
          {AFG_ROWS.map((row) => (
            <li key={row.key} className="afg-row" data-style={row.key} data-label={row.tag}>
              <span className="afg-lbl">{row.label}</span>
              <span className="afg-out">{styleText(row.key, EXAMPLE_TEXT)}</span>
              <button type="button" className="afg-copy">Copy</button>
            </li>
          ))}
        </ul>
        <p className="afg-hint">
          Every row is real selectable text rendered from your input — tap
          Copy and paste it anywhere plain text is accepted. Assembling a
          profile too? The <a href="/aesthetic-bio-maker/">aesthetic bio
          maker</a> pairs these fonts with bio templates and decorative
          symbols.
        </p>
        <script type="module">{AFG_RUNTIME}</script>
      </section>

      <article className="afg-article">
        <h2>What an aesthetic font generator actually does</h2>
        <p>
          An aesthetic font generator swaps every letter of your text for a
          lookalike unicode character, so a word can wear a costume — flowing
          script, gothic fraktur, tiny capitals, the spaced ａｅｓｔｈｅｔｉｃ
          vaporwave look — while staying ordinary, copyable text underneath.
          Nothing is installed and nothing is rendered to an image: the style
          lives inside the characters themselves, which is why the result
          pastes into an Instagram bio, a Discord message, a TikTok caption or
          a Roblox name field like any other text. Type once in the tool above
          and all thirteen rows redraw as you type; tap Copy beside the ones
          you like.
        </p>

        <h2>The thirteen styles at a glance</h2>
        <ul>
          <li>
            <strong>Aesthetic (spaced) and vaporwave fullwidth</strong> — the
            ａｅｓｔｈｅｔｉｃ look vaporwave cover art made famous;
            unmistakable in a bio.
          </li>
          <li>
            <strong>Cursive script and bold script</strong> — flowing
            calligraphy-style letters, the most requested look for Instagram
            names and quotes.
          </li>
          <li>
            <strong>Fraktur and bold fraktur</strong> — gothic blackletter
            energy for Discord names, gamer tags and moody captions.
          </li>
          <li>
            <strong>Small caps</strong> — quiet, readable tiny capitals that
            hold up better than most styles at small font sizes.
          </li>
          <li>
            <strong>Double-struck and monospace</strong> — hollow outline
            letters and a typewriter-style code look.
          </li>
          <li>
            <strong>Serif italic, bold italic, serif bold and sans bold
            italic</strong> — workhorse styles for dates, headers and
            messages; monospace, double-struck, serif bold and sans bold
            italic are the cuts that also carry digits, so years and dates
            render in those rows.
          </li>
        </ul>

        <h2>Where each style shines: Instagram, Discord, TikTok and Roblox</h2>
        <p>
          The characters paste the same way everywhere; what changes is each
          app's character budget and each device's font coverage.
        </p>
        <ul className="afg-platforms">
          <li>
            <strong>Instagram</strong> — bios, display names, captions and
            comments all accept pasted unicode. Instagram caps bios at 150
            characters and every styled character counts as one, so the
            spaced aesthetic style inflates fast: save it for short lines and
            lean on small caps or bold script for everything else.
          </li>
          <li>
            <strong>Discord</strong> — messages, nicknames and status text
            take styled unicode, and fraktur and double-struck are community
            favorites. What every reader sees depends on their device fonts,
            so favor the bold cuts where the crowd skews older-device;
            messages cap at 2,000 characters, so length is rarely the
            problem.
          </li>
          <li>
            <strong>TikTok</strong> — bios (80 characters) and captions
            accept the same styles; script and small caps stay readable at
            caption sizes.
          </li>
          <li>
            <strong>Roblox</strong> — the strictest of the four. Roblox runs
            display names through a filter that strips or rejects many styled
            characters, so expect decorative cuts to bounce. Copy a style,
            try it in the app, and keep a plain-text backup — the filter, not
            this page, decides.
          </li>
        </ul>

        <h2>The vaporwave aesthetic style, explained</h2>
        <p>
          The row labeled Aesthetic (spaced) is the ａ ｅ ｓ ｔ ｈ ｅ ｔ ｉ ｃ
          look. Each character is swapped for its fullwidth cousin — a wider
          glyph family designed for CJK typography — and a normal space is
          inserted between characters. Two things follow: the line reads
          instantly as "aesthetic" to anyone raised on the internet, and it
          roughly doubles in length, because nine letters become seventeen
          characters. Instagram's 150-character bio fits about eight short
          spaced words; TikTok's 80 fits fewer. The unspaced fullwidth row
          keeps the same look at normal width — try it when the spaced
          version will not fit.
        </p>

        <h2>Steps: type, pick, copy</h2>
        <ol>
          <li>
            <strong>Type.</strong> Enter your word, name or bio line in the
            tool above — up to 40 characters. Every row redraws on each
            keystroke, and nothing leaves your browser.
          </li>
          <li>
            <strong>Pick.</strong> Watch the rows and settle on one or two
            styles. The heavier cuts — bold script, bold fraktur, serif bold
            — keep their shape on the widest range of devices; the spaced
            aesthetic row is the loudest and the longest.
          </li>
          <li>
            <strong>Copy.</strong> Tap Copy beside a row and paste it into
            your bio, message or name field — then paste a test into the real
            app before you commit it anywhere that matters. Clearing the
            input returns every row to the example.
          </li>
        </ol>

        <h2>Where styled text can and cannot go</h2>
        <p>
          Yes: bios, captions, comments, chat messages, nicknames and notes.
          No: passwords, security codes, formal documents, and anywhere a
          real font file matters — these characters look styled but carry
          none of a font's actual curves, so nothing can be traced, printed
          or typeset from them.
        </p>
        <p>
          About the boxes: a device without a font covering the mathematical
          symbol blocks draws empty squares (tofu) instead of letters. Phones
          and computers from the last decade cover every style on this page;
          older Androids and stripped-down in-app browsers are the usual
          offenders. The{" "}
          <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste
          tattoo font guide</a> has the full tofu playbook, device by device.
        </p>

        <h2>From bio fonts to real ink</h2>
        <p>
          Styled text settles how a word looks on a screen. If the word is
          headed for skin instead, the site's tattoo-side guides pick up where
          this page stops:{" "}
          <a href="/cursive-tattoo-lettering/">cursive tattoo lettering</a>{" "}
          for flowing script,{" "}
          <a href="/calligraphy-tattoo-lettering/">calligraphy tattoo
          lettering</a> for formal hands,{" "}
          <a href="/handwriting-tattoo-lettering/">handwriting tattoo
          lettering</a> for a real person's writing, and the{" "}
          <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>{" "}
          to compare every letter from A to Z.
        </p>

        <h2>FAQ</h2>
        <div className="afg-faq">
          <h3>Is this aesthetic font generator free?</h3>
          <p>
            Yes — every style is free to copy and paste, as often as you
            like, with no sign-up. Everything runs in your browser: nothing
            you type is uploaded, stored or sent anywhere, and the styled
            text you copy is exactly the characters you saw rendered on the
            page.
          </p>
          <h3>Why do some styles turn into boxes after I paste?</h3>
          <p>
            Empty squares — typesetters call them tofu — mean the device you
            pasted on has no font covering those styled characters. Recent
            phones and computers render every style on this page; older
            Androids and stripped-down in-app browsers are the usual
            offenders. Favor the heavier cuts (bold script, bold fraktur,
            serif bold) and test one paste in the actual app before you rely
            on a style.
          </p>
          <h3>Do these fonts work in an Instagram or TikTok bio?</h3>
          <p>
            Yes — paste them like normal text. Instagram caps bios at 150
            characters and TikTok at 80, and every styled character counts as
            one, so watch the budget: the spaced aesthetic style roughly
            doubles a word's length, while small caps and the plain bold
            styles are the most compact. Test the paste in the app itself —
            what renders here is not a promise about every device.
          </p>
          <h3>Why did Roblox remove my styled name?</h3>
          <p>
            Roblox runs display names through a filter that strips or rejects
            many styled unicode characters, so decorative cuts often bounce.
            Copy a style, try it in the app, and keep a plain-text backup of
            the spelling. If a style disappears, that is Roblox's filter at
            work — nothing on this page can override it.
          </p>
          <h3>What exactly is the spaced aesthetic style?</h3>
          <p>
            It is the ａ ｅ ｓ ｔ ｈ ｅ ｔ ｉ ｃ look vaporwave artwork made
            famous: every letter is swapped for its wider fullwidth cousin
            from CJK typography, then a normal space is inserted between
            characters. The word still reads normally — same letters, dressed
            up — which is why it pastes anywhere plain text goes. Just budget
            for the extra length.
          </p>
          <h3>Can I use these styles as my Discord nickname?</h3>
          <p>
            Usually yes — Discord accepts styled unicode in nicknames,
            messages and status text, and fraktur and double-struck are
            community favorites. What each reader sees depends on their
            device fonts, so the bold cuts travel best. Some servers restrict
            nickname changes; that is a server permission, not a limit of the
            characters themselves.
          </p>
          <h3>Can an aesthetic font become a real tattoo?</h3>
          <p>
            Not from copied text. These characters carry no true curves,
            stroke weight or spacing, so nothing can be traced from them —
            they settle wording for screens, not skin. When a phrase is ready
            for ink, the site's tattoo side takes over: the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font
            generator copy-and-paste guide</a> covers the tattoo-facing
            styles, and the{" "}
            <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>{" "}
            compares every letter A to Z.
          </p>
        </div>
      </article>

      <footer className="afg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.
        Building a profile next? Assemble the bio itself in the{" "}
        <a href="/aesthetic-bio-maker/">aesthetic bio maker</a>.{" "}
        <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
