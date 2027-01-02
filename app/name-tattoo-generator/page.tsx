// Name tattoo generator (task_44f6a93eff924b1abb2d, Change 新内页·name tattoo
// generator) — new pure-frontend tool page for the name tattoo generator
// keyword, built on the tattoo-font-generator-copy-and-paste page shape:
// server-rendered markup + page-scoped CSS + one small inline vanilla script,
// so the whole tool runs client-side with zero backend calls, nothing
// uploaded and nothing stored. The visitor types a name, taps one of fourteen
// preset style cards drawn from the existing self-hosted font catalog
// (src/fonts.js — cursive script, calligraphy, fine line, chicano, Old
// English/gothic, handwriting) and the live preview redraws the name in that
// real font family as they type. Copy takes the wording away as plain text;
// the export hand-off links to the main tattoo design generator, which
// produces the ink-ready PNG/SVG a copied text never can. Font faces come
// from the self-hosted sheet /fonts/fonts.css (written by
// scripts/fetch-fonts.mjs per src/fonts.js) via @import, with cursive/serif
// fallbacks so the preview still renders if a family is missing. No existing
// page file is touched here — the home/adjacent-page internal links and the
// sitemap entry land in the follow-up wiring tasks per the change plan.
import { FONTS } from '../../src/fonts.js';

export const metadata = {
  title: 'Name Tattoo Generator — Preview Your Name in Real Tattoo Fonts',
  description:
    'Free name tattoo generator: type a name and preview it live in script, Old English, handwriting, calligraphy and fine line tattoo fonts — then copy the wording or hand it to the design generator for an ink-ready PNG or SVG.',
  alternates: { canonical: '/name-tattoo-generator' },
};

const pageCss = `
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

// Preset styles shown on this page — a curated cross-section of the existing
// src/fonts.js catalog (every family already self-hosted in public/fonts).
// Ids must exist in FONTS; unknown ids are dropped instead of crashing the page.
const STYLE_IDS = [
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

const CAT_LABELS = {
  cursive: 'Cursive script',
  calligraphy: 'Calligraphy',
  'fine line': 'Fine line',
  chicano: 'Chicano script',
  'old english': 'Old English / gothic',
  handwriting: 'Handwriting',
};

const STYLES = STYLE_IDS.map((id) => {
  const f = FONTS.find((x) => x.id === id);
  return f
    ? { id: f.id, name: f.name, family: f.family, cat: f.cat, weight: f.weight || 400 }
    : null;
}).filter(Boolean);

const FALLBACK_STYLE = {
  id: 'aurora',
  name: 'Aurora',
  family: "'Great Vibes',cursive",
  cat: 'cursive',
  weight: 400,
};
const DEFAULT_STYLE = STYLES[0] || FALLBACK_STYLE;
const EXAMPLE_TEXT = 'Maria'; // site-wide example name (matches /cp.js EXAMPLE)

// Inline vanilla script (no hydration, no backend): wires the name input, the
// style cards, the live preview and the copy button. Deliberately written
// without double quotes or angle brackets so the code survives verbatim on
// its way into the static HTML.
const ntgScript = `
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

export default function Page() {
  return (
    <main className='ntg-page'>
      <style>{pageCss}</style>

      <header className='ntg-hero'>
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
        <p className='ntg-hero-cta'>
          <a className='ntg-button' href='#ntg-tool'>Try your name now</a>
        </p>
      </header>

      <section id='ntg-tool' className='ntg-tool' aria-label='Name tattoo generator tool'>
        <p className='ntg-tool-title'>See your name in every style — right here</p>
        <label htmlFor='ntg-name'>
          Type a name (up to 30 characters — a first name, a surname, or a name and a date)
        </label>
        <input
          id='ntg-name'
          name='ntg-name'
          type='text'
          defaultValue={EXAMPLE_TEXT}
          maxLength={30}
          autoComplete='off'
          spellCheck={false}
        />

        <p className='ntg-picker'>
          Choose a font style — every card renders its own preset name in the actual font
        </p>
        <div className='ntg-grid' role='group' aria-label='Tattoo font styles'>
          {STYLES.map((s) => (
            <button
              key={s.id}
              type='button'
              className={'ntg-card' + (s.id === DEFAULT_STYLE.id ? ' ntg-card-on' : '')}
              data-family={s.family}
              data-weight={String(s.weight)}
              data-label={s.name}
              data-cat={CAT_LABELS[s.cat] || s.cat}
              aria-pressed={s.id === DEFAULT_STYLE.id ? 'true' : 'false'}
              style={{ fontFamily: s.family, fontWeight: s.weight }}
            >
              <span className='ntg-card-name'>{s.name}</span>
              <span className='ntg-card-cat'>{CAT_LABELS[s.cat] || s.cat}</span>
            </button>
          ))}
        </div>

        <div className='ntg-preview'>
          <p
            id='ntg-preview'
            className='ntg-preview-text'
            style={{ fontFamily: DEFAULT_STYLE.family, fontWeight: DEFAULT_STYLE.weight }}
          >
            {EXAMPLE_TEXT}
          </p>
          <p className='ntg-preview-meta'>
            Style: <span id='ntg-style-name'>{DEFAULT_STYLE.name}</span> ·{' '}
            <span id='ntg-style-cat'>{CAT_LABELS[DEFAULT_STYLE.cat] || DEFAULT_STYLE.cat}</span>
          </p>
        </div>

        <div className='ntg-actions'>
          <button type='button' id='ntg-copy' className='ntg-button'>
            Copy the name
          </button>
          <a className='ntg-button ntg-button-ghost' href='/tattoo-design-generator/'>
            Export the ink-ready file
          </a>
        </div>
        <p className='ntg-hint'>
          Copy takes the wording away as plain text — paste it into notes or a
          message to your artist. The export button opens the{' '}
          <a href='/tattoo-design-generator/'>tattoo design generator</a>,
          where the same wording becomes a high-resolution PNG or SVG your
          artist can trace as a stencil.
        </p>
        <script dangerouslySetInnerHTML={{ __html: ntgScript }} />
      </section>

      <article className='ntg-article'>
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
          For the letterform-level differences between the full families, the{' '}
          <a href='/lettering-styles/'>lettering styles</a> overview goes style
          by style, and the{' '}
          <a href='/old-english-tattoo-lettering/'>Old English tattoo lettering</a>{' '}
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
          The hand-off takes a minute: open the{' '}
          <a href='/tattoo-design-generator/'>tattoo design generator</a>, type
          the same name, pick the family you chose here, then set ink color,
          size and letter spacing for your placement — roughly one inch for a
          wrist, two to three for a forearm — and download the high-resolution
          PNG or SVG your artist traces as a stencil. The letterforms match
          what you previewed, so nothing changes between deciding and inking.
        </p>
        <p>
          Two companion tools cover the rest. The{' '}
          <a href='/tattoo-font-generator-copy-and-paste/'>tattoo font generator copy and paste</a>{' '}
          page renders wording as fancy unicode text you can paste into notes,
          bios and messages, and the{' '}
          <a href='/name-tattoo-fonts-generator/'>name tattoo fonts generator</a>{' '}
          browses more name-font ideas when none of the fourteen presets here
          feels right.
        </p>

        <h2>FAQ</h2>
        <div className='ntg-faq'>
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
            ink-ready file comes from the{' '}
            <a href='/tattoo-design-generator/'>tattoo design generator</a>,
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

      <footer className='ntg-footer'>
        Part of tattooletter.site — free tattoo lettering tools and references.{' '}
        <a href='/'>Back to home</a>. Also try the{' '}
        <a href='/tattoo-font-generator-copy-and-paste/'>copy-and-paste tattoo font generator</a>{' '}
        and the{' '}
        <a href='/name-tattoo-fonts-generator/'>name tattoo fonts generator</a>.
        Need wording ideas first? The{" "}
        <a href='/tattoo-designs-name-generator/'>tattoo designs name generator</a>{" "}
        suggests name designs by style.
      </footer>

      <p id='ntg-toast' className='ntg-toast' role='status' aria-live='polite'></p>
    </main>
  );
}
