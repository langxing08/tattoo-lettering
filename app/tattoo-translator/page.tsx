// Tattoo translator — new landing page (change 新内页：tattoo translator 工具页,
// task_a561190e9b144e3b9d5f). Built to receive the "tattoo translator" search
// demand and its variants ("runes translator for tattoos", "tattoo lettering
// translator"). Structure follows app/tattoo-font-generator-copy-and-paste/
// page.tsx and app/tattoo-text-generator/page.tsx: a server component with
// static metadata (title / description / H1 all on "tattoo translator", robots
// index,follow, canonical /tattoo-translator), one scoped <style> block, a
// hero, an embedded tool, original body copy, an FAQ block and natural
// cross-links to the adjacent tools (/tattoo-design-generator/,
// /tattoo-font-generator-copy-and-paste, /tattoo-text-generator,
// /morse-code-tattoo-generator and more).
//
// The tool reuses the site's existing single-source mappings: src/unicode-map.js
// (CP_STYLES / unicodeStyle — the same map the copy-and-paste page and its
// /cp.js render) and src/runic-map.js (RUNE_MAPS / toRunes — the source of
// truth that src/runes.js mirrors for the viking page; importing the source
// here avoids loading the viking page's window.tlgRunes shim). The server
// component SSRs the default preview and all twelve target rows from those
// imports and serializes the SAME imported data to window.__TT_DATA; the one
// inline script below re-renders on every keystroke with logic mirroring
// mapChar()/toRunes(). SSR and the live output are fed from the same modules
// at build time, so they can never drift. Everything runs in the browser: no
// network calls, nothing uploaded or stored, no sign-up, no watermark.
// Interactivity is self-contained — no new public/*.js file is needed.
import { CP_STYLES, unicodeStyle } from "../../src/unicode-map.js";
import { RUNE_MAPS, toRunes } from "../../src/runic-map.js";

export const metadata = {
  title: "Tattoo Translator — Translate Your Text into Tattoo Lettering & Runes",
  description:
    "Free tattoo translator: type a name, date or phrase and see it translated instantly into tattoo lettering forms — Elder and Younger Futhark runes plus eight unicode lettering styles — with one-tap copy and .txt export. Runs entirely in your browser: no sign-up, no watermark, nothing uploaded.",
  alternates: { canonical: "/tattoo-translator" },
  robots: "index, follow",
};

const EXAMPLE_TEXT = "Maria"; // keep in sync with EXAMPLE in src/cp.js

type Target = { key: string; kind: "runes" | "style"; label: string };

const TARGETS: Target[] = [
  { key: "elder-futhark", kind: "runes", label: "Elder Futhark" },
  { key: "younger-futhark", kind: "runes", label: "Younger Futhark (long branch)" },
  { key: "shorttwig", kind: "runes", label: "Younger Futhark (short twig)" },
  { key: "dotted", kind: "runes", label: "Dotted runes" },
  { key: "script", kind: "style", label: "Script" },
  { key: "boldScript", kind: "style", label: "Bold script" },
  { key: "fraktur", kind: "style", label: "Fraktur" },
  { key: "boldFraktur", kind: "style", label: "Bold fraktur" },
  { key: "italic", kind: "style", label: "Italic" },
  { key: "boldItalic", kind: "style", label: "Bold italic" },
  { key: "bold", kind: "style", label: "Bold" },
  { key: "sansBoldItalic", kind: "style", label: "Sans bold italic" },
];

// Same tables toRunes reads on the server, re-keyed for the serialized payload.
const RUNE_TABLES: Record<string, Record<string, string>> = RUNE_MAPS;

function translate(key: string, kind: Target["kind"], text: string): string {
  return kind === "runes" ? toRunes(text, RUNE_TABLES[key]) : unicodeStyle(key, text);
}

// Serialized once at build from the same imports that render the SSR rows —
// the inline script consumes this instead of shipping its own copy of the maps.
const TRANSLATOR_DATA = JSON.stringify({ styles: CP_STYLES, runes: RUNE_TABLES });

const pageCss = `
.ttr-page{max-width:880px;margin:0 auto;padding:36px 20px 64px;color:#1c1a16;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.65}
.ttr-hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}
.ttr-hero p{font-size:18px;color:#4c463a;margin:0}
.ttr-cta{display:inline-block;margin-top:18px;padding:14px 22px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.ttr-cta:hover{opacity:.9}
.ttr-tool{margin:26px 0 8px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px 16px;scroll-margin-top:24px}
.ttr-tool-title{font-size:20px;font-weight:700;margin:0 0 2px}
.ttr-label{display:block;font-size:14px;color:#4c463a;margin:12px 0 6px}
.ttr-input{display:block;width:100%;max-width:560px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:18px;font-family:inherit;background:#fff;color:#1c1a16;resize:vertical}
.ttr-select{display:block;width:100%;max-width:340px;box-sizing:border-box;padding:10px 12px;border:1px solid #b9ae94;border-radius:8px;font-size:16px;background:#fff;color:#1c1a16}
.ttr-preview-row{margin-top:14px}
.ttr-preview{font-size:32px;line-height:1.35;min-height:52px;overflow-wrap:anywhere;white-space:pre-wrap;border:1px dashed #e4dcc8;border-radius:10px;background:#fff;padding:14px 16px}
.ttr-actions{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
.ttr-btn{background:#6d4a1f;color:#fff;border:0;border-radius:6px;padding:10px 16px;font-size:15px;cursor:pointer}
.ttr-btn:hover{background:#583a17}
.ttr-btn--ghost{background:#fff;color:#6d4a1f;border:1px solid #6d4a1f}
.ttr-btn--ghost:hover{background:#f4ead8}
.ttr-rows{list-style:none;margin:16px 0 0;padding:0}
.ttr-rows .ttr-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px dashed #e4dcc8}
.ttr-rows .ttr-row:first-child{border-top:0}
.ttr-lbl{flex:0 0 190px;font-size:13px;color:#6b6455}
.ttr-txt{flex:1 1 auto;font-size:22px;line-height:1.3;overflow-wrap:anywhere}
.ttr-rows .ttr-btn{padding:8px 14px;font-size:14px;flex:0 0 auto}
.ttr-hint{font-size:13px;color:#6b6455;margin:12px 0 0}
.ttr-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1c1a16;color:#f7f3e8;padding:10px 16px;border-radius:8px;font-size:15px;z-index:50;box-shadow:0 6px 18px rgba(28,26,22,.3)}
.ttr-toast[hidden]{display:none}
.ttr-article a{color:#6d4a1f}
.ttr-article h2{font-size:26px;margin:36px 0 10px;line-height:1.25}
.ttr-article h3{font-size:20px;margin:26px 0 8px;line-height:1.3}
.ttr-article p{margin:0 0 14px}
.ttr-article ol,.ttr-article ul{margin:0 0 16px;padding-left:22px}
.ttr-article li{margin:0 0 8px}
.ttr-faq h3{font-size:18px;margin:22px 0 6px}
.ttr-faq p{margin:0 0 12px}
.ttr-footer{margin-top:52px;border-top:1px solid #d9d2c0;padding-top:16px;font-size:14px;color:#6b6455}
.ttr-footer a{color:#6d4a1f}
@media (max-width:560px){.ttr-lbl{flex:0 0 130px}.ttr-txt{font-size:18px}.ttr-preview{font-size:26px}}
`;

// Inline translator script — mirrors mapChar()/unicodeStyle() from
// src/unicode-map.js and toRunes() from src/runic-map.js, consuming
// window.__TT_DATA (serialized from those same modules at build time) so the
// live output can never drift from the server-rendered rows.
const TT_JS = `
(function () {
  'use strict';
  var DATA = window.__TT_DATA || {};
  var STYLES = DATA.styles || {};
  var RUNES = DATA.runes || {};
  var input = document.getElementById('tt-input');
  var target = document.getElementById('tt-target');
  var preview = document.getElementById('tt-preview');
  var toast = document.getElementById('tt-toast');
  var toastTimer = null;
  var rows = Array.prototype.slice.call(document.querySelectorAll('.ttr-rows [data-target]'));

  function mapChar(style, ch) {
    var s = STYLES[style];
    if (!s) return ch;
    if (s.fills && Object.prototype.hasOwnProperty.call(s.fills, ch)) return String.fromCodePoint(s.fills[ch]);
    if (ch >= 'A' && ch <= 'Z') return String.fromCodePoint(s.upper + ch.charCodeAt(0) - 65);
    if (ch >= 'a' && ch <= 'z') return String.fromCodePoint(s.lower + ch.charCodeAt(0) - 97);
    if (s.digits && ch >= '0' && ch <= '9') return String.fromCodePoint(s.digits + ch.charCodeAt(0) - 48);
    if (ch === "'" || ch.charCodeAt(0) === 96) return '’';
    if (ch === '"') return '”';
    if (ch === '-') return '–';
    return ch;
  }

  function unicodeStyle(style, text) {
    return String(text == null ? '' : text).split('').map(function (ch) {
      return mapChar(style, ch);
    }).join('');
  }

  function toRunes(text, map) {
    var t = (text || '').toLowerCase(), out = '', i = 0;
    var ds = ['th', 'ng', 'ae', 'oe', 'ei'], d;
    outer: while (i < t.length) {
      for (d = 0; d < ds.length; d++) {
        if (t.substr(i, 2) === ds[d] && map[ds[d]]) { out += map[ds[d]]; i += 2; continue outer; }
      }
      out += map[t[i]] || t[i];
      i++;
    }
    return out;
  }

  function translate(text, key) {
    return RUNES[key] ? toRunes(text, RUNES[key]) : unicodeStyle(key, text);
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 1800);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  function render() {
    var text = input ? input.value : '';
    var key = target && target.value ? target.value : '';
    if (preview) preview.textContent = key ? translate(text, key) : '';
    for (var r = 0; r < rows.length; r++) {
      rows[r].textContent = translate(text, rows[r].getAttribute('data-target'));
    }
  }

  if (input) input.addEventListener('input', render);
  if (target) target.addEventListener('change', render);

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('.ttr-copybtn') : null;
    if (!btn) return;
    var scope = btn.closest('.ttr-row') || btn.closest('.ttr-preview-row') || btn.parentNode;
    var el = scope && scope.querySelector ? scope.querySelector('[data-target]') : null;
    var text = el ? el.textContent : '';
    if (!text) { showToast('Type something to copy first'); return; }
    copyText(text, function (ok) {
      showToast(ok ? 'Copied to clipboard' : 'Copy failed — select the text and copy manually');
    });
  });

  var dl = document.getElementById('tt-download');
  if (dl) dl.addEventListener('click', function () {
    var text = preview ? preview.textContent : '';
    if (!text) { showToast('Type something to export first'); return; }
    var key = target && target.value ? target.value : 'translation';
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'tattoo-translator-' + key + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Saved ' + a.download);
  });

  render();
})();
`;

export default function Page() {
  return (
    <main className="ttr-page">
      <style>{pageCss}</style>

      <header className="ttr-hero">
        <h1>Tattoo Translator</h1>
        <p>
          Type any name, date or phrase and the tattoo translator rewrites it
          instantly, letter for letter, into the characters you plan to wear —
          Elder and Younger Futhark runes, or eight unicode lettering styles
          from flowing script to dense blackletter. Copy any translation with
          one tap or export it as a text file. Everything runs in your browser:
          free, no sign-up, no watermark.
        </p>
        <a className="ttr-cta" href="#tt-tool">
          Translate your text
        </a>
      </header>

      <section id="tt-tool" className="ttr-tool" aria-label="Tattoo translator">
        <p className="ttr-tool-title">Translate your wording right here</p>
        <label className="ttr-label" htmlFor="tt-input">
          Type a name, date or short phrase (up to 120 characters)
        </label>
        <textarea
          id="tt-input"
          name="tt-input"
          className="ttr-input"
          rows={2}
          maxLength={120}
          defaultValue={EXAMPLE_TEXT}
          autoComplete="off"
          spellCheck={false}
        />
        <label className="ttr-label" htmlFor="tt-target">
          Translate into
        </label>
        <select
          id="tt-target"
          name="tt-target"
          className="ttr-select"
          defaultValue="elder-futhark"
        >
          <optgroup label="Runic alphabets">
            <option value="elder-futhark">Elder Futhark runes</option>
            <option value="younger-futhark">Younger Futhark runes (long branch)</option>
            <option value="shorttwig">Younger Futhark runes (short twig)</option>
            <option value="dotted">Dotted runes</option>
          </optgroup>
          <optgroup label="Unicode lettering styles">
            <option value="script">Script</option>
            <option value="boldScript">Bold script</option>
            <option value="fraktur">Fraktur</option>
            <option value="boldFraktur">Bold fraktur</option>
            <option value="italic">Italic</option>
            <option value="boldItalic">Bold italic</option>
            <option value="bold">Bold</option>
            <option value="sansBoldItalic">Sans bold italic</option>
          </optgroup>
        </select>

        <div className="ttr-preview-row">
          <div
            id="tt-preview"
            className="ttr-preview"
            data-target="elder-futhark"
            aria-live="polite"
          >
            {translate("elder-futhark", "runes", EXAMPLE_TEXT)}
          </div>
          <div className="ttr-actions">
            <button type="button" className="ttr-btn ttr-copybtn">
              Copy
            </button>
            <button type="button" id="tt-download" className="ttr-btn ttr-btn--ghost">
              Export .txt
            </button>
          </div>
        </div>

        <ul className="ttr-rows">
          {TARGETS.map((row) => (
            <li key={row.key} className="ttr-row">
              <span className="ttr-lbl">{row.label}</span>
              <span className="ttr-txt" data-target={row.key}>
                {translate(row.key, row.kind, EXAMPLE_TEXT)}
              </span>
              <button type="button" className="ttr-btn ttr-copybtn">
                Copy
              </button>
            </li>
          ))}
        </ul>

        <p className="ttr-hint">
          Everything above is live: type once and the rune preview and all
          twelve rows re-translate as you type. Tap Copy on any line, or export
          the preview as a plain .txt file — it all happens in your browser,
          and nothing you type is uploaded or stored.
        </p>

        <div id="tt-toast" className="ttr-toast" hidden />
        <script
          dangerouslySetInnerHTML={{
            __html: "window.__TT_DATA=" + TRANSLATOR_DATA + ";\n" + TT_JS,
          }}
        />
      </section>

      <article className="ttr-article">
        <h2>What a tattoo translator actually does</h2>
        <p>
          A tattoo translator closes the gap between the words in your notes
          and the characters that will carry them on skin. You type the
          wording once — a name, a date, coordinates, a short motto — and it
          rewrites that wording letter by letter into the character set you
          are considering: a runic alphabet with centuries of history, or one
          of the styled unicode families people actually ask for, from flowing
          script to dense blackletter. The preview re-translates on every
          keystroke, so weighing one wording in three different alphabets
          takes seconds instead of three separate tools.
        </p>
        <p>
          One boundary is worth knowing before anything is inked: this tattoo
          translator converts characters, not meanings. Every letter maps onto
          exactly one rune or styled character, and your spelling and letter
          count never change — so Maria becomes ᛗᚨᚱᛁᚨ in Elder Futhark rather
          than being re-expressed in Old Norse. That letter-for-letter
          transliteration is exactly what a tattoo wants: the wording stays
          yours and reads back to anyone who knows the alphabet, while true
          language-to-language translation is a different job that no
          character map can do honestly.
        </p>

        <h2>How to use the tattoo translator</h2>
        <ol>
          <li>
            <strong>Type your wording</strong> — a name, a date, coordinates
            or a short phrase, up to 120 characters. For a single placement
            line, around thirty characters is the sweet spot; longer lines
            stop reading clearly at real tattoo sizes.
          </li>
          <li>
            <strong>Pick the target alphabet</strong> — a rune table for the
            Norse look, or a unicode style for text that travels as plain
            characters. Switch any time: the preview and every row
            re-translate instantly.
          </li>
          <li>
            <strong>Copy or export</strong> — one tap puts the translation on
            your clipboard as text, and Export .txt saves the current preview
            to a plain text file you can keep with your tattoo notes.
          </li>
        </ol>

        <h2>What the tattoo translator converts your text into</h2>
        <p>
          The runic half draws on the site's verified rune maps: Elder
          Futhark, the oldest and most widely recognized runic alphabet and
          the classic choice for viking-style word tattoos, plus Younger
          Futhark in both its long-branch and short-twig forms and the dotted
          variant. Letter pairs that runes spell with a single character are
          handled for you — th, ng, ae, oe and ei each become one rune — which
          is why names like Keith or Astrid keep their natural rhythm instead
          of splitting into stray letters. Runes predate the printing press
          and have no digits, so numbers and punctuation pass through
          unchanged; a date belongs in the styled families below.
        </p>
        <p>
          The styled half reuses the same eight unicode lettering styles the{" "}
          <a href="/tattoo-font-generator-copy-and-paste">
            tattoo font generator (copy and paste)
          </a>{" "}
          renders — bold script, script, bold fraktur, fraktur, bold italic,
          italic, bold and sans bold italic — and, unlike the runes, the bold
          and sans bold italic sets also carry digits, so dates and
          coordinates translate cleanly. These styles are ordinary unicode
          characters wearing the lettering as a costume, which is precisely
          what makes them copy-paste-friendly: the copy-and-paste page is the
          same map with a copy-first workflow for bios and messages, and the{" "}
          <a href="/aesthetic-font-generator/">aesthetic font generator</a>{" "}
          extends the idea to thirteen more looks.
        </p>

        <h2>Copy, export, and what each one is for</h2>
        <p>
          Copy puts the current translation on your clipboard as selectable
          text — paste it into notes, a message to your artist or a mockup,
          and it stays the exact characters you saw, because nothing
          re-renders or re-styles on the way out. Export .txt saves the
          preview as a plain UTF-8 text file, handy for keeping the finalized
          wording with your placement sketches or for dropping several
          alphabets' versions of one phrase side by side in a single
          document. Every row carries its own copy button, so collecting the
          whole comparison takes a few taps.
        </p>
        <p>
          Two practical caveats. Heavier styles — bold, bold script, bold
          fraktur and sans bold italic — have the widest device font coverage,
          while the thinner styles can draw a little lighter on some phones.
          And copied characters are always drawn by whatever fonts the
          receiving app owns, so paste a sample in the real destination before
          you rely on it.
        </p>

        <h2>From translated characters to real ink</h2>
        <p>
          A translation settles what the tattoo says; it does not produce what
          the needle follows. Copied runes and styled characters carry no
          stroke weight, spacing or curves, so no shop can print them as a
          stencil — that is true of every unicode tool, not just this one.
          When the wording is settled, the{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a>{" "}
          renders it in the site's real lettering fonts at your true placement
          size and exports the print-ready PNG or SVG your artist traces; the{" "}
          <a href="/tattoo-text-generator">tattoo text generator</a> runs the
          same flow with full style guidance, and the{" "}
          <a href="/tattoo-design-font-generator/">
            tattoo design font generator
          </a>{" "}
          guide explains how to judge any lettering at real size before you
          book.
        </p>

        <h2>Tattoo translator FAQ</h2>
        <div className="ttr-faq">
          <h3>Is this tattoo translator really free?</h3>
          <p>
            Yes — no account, no watermark, no usage limit, and every
            translation is computed in your browser. Nothing you type is
            uploaded, stored or sent anywhere, so the wording stays on your
            device.
          </p>
          <h3>Does it translate English into Old Norse or another language?</h3>
          <p>
            No, and that is deliberate. The tattoo translator maps characters,
            not meanings: each letter of your wording becomes the matching
            rune or styled character while the spelling stays intact.
            Semantic translation changes what a tattoo says — a decision to
            make with a fluent speaker, never with a character map.
          </p>
          <h3>Why do some phones show boxes instead of the translated characters?</h3>
          <p>
            Boxes — typesetters call them tofu — appear when a device has no
            font covering those characters. The heavy styles travel widest;
            very old Android system fonts can miss the mathematical symbol
            blocks entirely. The characters themselves never break — a device
            without the style just draws plainer shapes — and the{" "}
            <a href="/tattoo-font-generator-copy-and-paste">
              copy-and-paste guide
            </a>{" "}
            lists the apps that are the usual offenders.
          </p>
          <h3>Can my artist ink the exported translation directly?</h3>
          <p>
            The .txt export keeps the wording; the needle follows curves, not
            characters. Take the settled wording to the{" "}
            <a href="/tattoo-design-generator/">tattoo design generator</a>,
            render it at your real placement size, and hand your artist the
            exported PNG or SVG — the{" "}
            <a href="/tattoo-design-font-generator/">
              tattoo design font generator
            </a>{" "}
            guide has the pre-appointment checklist for judging that
            lettering.
          </p>
          <h3>How do I translate a date into runes?</h3>
          <p>
            For the digits, you mostly don't — runic alphabets have no
            numerals, so the translator leaves numbers unchanged and the rune
            rows show them as plain Latin. For a date, translate the wording
            into bold or sans bold italic, the two styles whose character
            sets include digits, so the numerals stay even-width and legible
            at small sizes.
          </p>
        </div>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Start over from the <a href="/">tattoo lettering generator</a>{" "}
            home page — type your name straight into the main tool.
          </li>
          <li>
            Turn a word or a date into dots and dashes with the{" "}
            <a href="/morse-code-tattoo-generator">
              morse code tattoo generator
            </a>.
          </li>
          <li>
            Want lettering that reads upright and inverted? The{" "}
            <a href="/ambigram-tattoo-generator">
              ambigram tattoo generator
            </a>{" "}
            builds exactly that.
          </li>
          <li>
            Weighing delicate linework instead? Read the{" "}
            <a href="/fine-line-tattoo-lettering">
              fine line tattoo lettering
            </a>{" "}
            guide.
          </li>
        </ul>
      </article>

      <footer className="ttr-footer">
        Part of tattooletter.site — free tattoo lettering tools and references.{" "}
        <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
