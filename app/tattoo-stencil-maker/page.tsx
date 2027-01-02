// Tattoo stencil maker — new pure-frontend tool page (change 增长·2027-01-01,
// task_dbfd5879e86c42b59410, pinned base 4429aa4b). Primary keyword: "tattoo
// stencil maker". Variants "tattoo stencil generator" and "AI tattoo stencil
// generator" are covered naturally in the body copy, section headings and FAQ.
//
// Zero backend, zero cost: the visitor types a name, word or date and the page
// renders a crisp black-and-white stencil preview on canvas with live controls
// (letter style, text size, stroke thickness, ink threshold) plus a
// transfer-paper mirror toggle and a transparent-background toggle. Copy and
// PNG/SVG export run through the same render pipeline as the preview, so the
// downloaded file is exactly the approved design. The four letter styles map
// to families every OS ships (Arial, Georgia, Courier New, Impact) — no font
// downloads, no keys, nothing uploaded.
//
// Interactivity ships as ONE inline ES module (TSM_RUNTIME below) instead of
// an external script because this task may write only this single page file —
// same convention as the aesthetic font generator page. The runtime is
// deliberately written without a single angle bracket or ampersand character
// (the XML specials needed for the SVG export are built from char codes at
// run time), so the emitted page stays byte-stable however the build renders
// script children.
//
// SEO: canonical /tattoo-stencil-maker, no trailing slash, matching the
// sitemap convention. Per the change plan the homepage link, the
// adjacent-tool backlinks (/ambigram-tattoo-generator,
// /arabic-tattoo-generator) and the app/sitemap.ts entry are added by the
// follow-up step — this task must not modify any existing page file. The
// outbound links below reuse hrefs that are already live on the site.

export const metadata = {
  title: "Tattoo Stencil Maker — Free Tattoo Stencil Generator for Names and Text",
  description:
    "Free tattoo stencil maker: type a name, word or date and preview it as a crisp black-and-white tattoo stencil with adjustable thickness, threshold, size and a transfer-paper mirror. Copy the image or export a print-ready PNG or SVG — everything runs in your browser, no sign-up, no watermark.",
  alternates: { canonical: "/tattoo-stencil-maker" },
};

const pageCss = `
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

// Self-contained browser runtime: live re-render on every keystroke and
// slider move, one shared render pipeline for preview, PNG export (2x), SVG
// export and clipboard copy. Single quotes only, no arrow functions, and no
// angle bracket or ampersand characters anywhere in this string — keep it
// that way when editing (see the file header comment).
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

export default function Page() {
  return (
    <main className="tsm-page">
      <style>{pageCss}</style>

      <header className="tsm-hero">
        <h1>Tattoo Stencil Maker</h1>
        <p>
          Type a name, a date or a short phrase and this tattoo stencil maker turns it into a
          crisp black-and-white stencil preview you can actually hand to your artist. Tune the
          stroke thickness, ink threshold, letter style and size, flip the design for transfer
          paper with one toggle, then copy it or export a print-ready PNG or SVG — all in your
          browser, free, with no sign-up and nothing uploaded.
        </p>
        <p className="tsm-hero-cta">
          <a className="tsm-button" href="#stencil-tool">Make your stencil</a>
        </p>
      </header>

      <section id="stencil-tool" className="tsm-tool" aria-label="Tattoo stencil maker tool">
        <p className="tsm-tool-title">Make your stencil — right here</p>
        <label htmlFor="tsm-text">
          Your text — a name, word, date or short phrase (up to 30 characters, single line)
        </label>
        <input
          id="tsm-text"
          name="tsm-text"
          type="text"
          className="tsm-input"
          defaultValue="Stay True"
          maxLength={30}
          autoComplete="off"
          spellCheck={false}
        />
        <div className="tsm-controls">
          <div className="tsm-field">
            <label htmlFor="tsm-style">Letter style</label>
            <select id="tsm-style" className="tsm-select">
              <option value="sans">Block sans (bold)</option>
              <option value="serif">Classic serif</option>
              <option value="type">Typewriter</option>
              <option value="display">Display caps (Impact)</option>
            </select>
          </div>
          <div className="tsm-field">
            <label htmlFor="tsm-size">
              Text size <span className="tsm-val" id="tsm-size-val">120 px</span>
            </label>
            <input type="range" id="tsm-size" className="tsm-range" min={48} max={240} step={2} defaultValue={120} />
          </div>
          <div className="tsm-field">
            <label htmlFor="tsm-thickness">
              Stroke thickness <span className="tsm-val" id="tsm-thickness-val">2 px</span>
            </label>
            <input type="range" id="tsm-thickness" className="tsm-range" min={0} max={10} step={1} defaultValue={2} />
          </div>
          <div className="tsm-field">
            <label htmlFor="tsm-threshold">
              Ink threshold <span className="tsm-val" id="tsm-threshold-val">128</span>
            </label>
            <input type="range" id="tsm-threshold" className="tsm-range" min={40} max={220} step={2} defaultValue={128} />
          </div>
        </div>
        <label className="tsm-check" htmlFor="tsm-mirror">
          <input type="checkbox" id="tsm-mirror" /> Mirror the design (for transfer paper)
        </label>
        <label className="tsm-check" htmlFor="tsm-transparent">
          <input type="checkbox" id="tsm-transparent" /> Transparent background (no white box in the PNG or SVG)
        </label>
        <div className="tsm-preview">
          <canvas id="tsm-canvas" width={720} height={240} role="img" aria-label="Tattoo stencil preview, redrawn live from your text">
            Your browser shows the live stencil preview here.
          </canvas>
        </div>
        <div className="tsm-actions">
          <button type="button" id="tsm-png" className="tsm-btn">Download PNG</button>
          <button type="button" id="tsm-svg" className="tsm-btn">Download SVG</button>
          <button type="button" id="tsm-copy" className="tsm-btn">Copy image</button>
        </div>
        <p className="tsm-hint">
          The preview redraws on every keystroke and slider move, and nothing you type leaves
          this page. The PNG downloads at double resolution for crisp shop printing; the SVG
          keeps your wording as editable vector text. Designing the lettering in real tattoo
          fonts too? The{" "}
          <a href="/tattoo-design-generator/">tattoo design generator</a> previews your wording
          in dozens of script and blackletter faces with ink-color and background controls.
        </p>
        <script type="module">{TSM_RUNTIME}</script>
      </section>

      <article className="tsm-article">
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
          imagery and are happy to iterate through drafts, credits and queues. This page is a{" "}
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
            design in the{" "}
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
            Want a design that reads two ways? The{" "}
            <a href="/ambigram-tattoo-generator">ambigram tattoo generator</a> turns one layout
            into two names — one upright, one upside down — and the result stencils like any
            other lettering.
          </li>
          <li>
            Lettering in Arabic script? The{" "}
            <a href="/arabic-tattoo-generator">arabic tattoo generator</a> renders verified
            right-to-left calligraphy so the wording you confirmed is exactly what goes on skin.
          </li>
          <li>
            Browse every style family with examples in the{" "}
            <a href="/lettering-styles/">lettering styles</a> guide, or pick characters one by
            one from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>.
          </li>
          <li>
            Sizing the placement? The{" "}
            <a href="/tattoo-size-chart/arm">arm tattoo size chart</a> lists forearm and
            upper-arm width ranges for single names and full wraps.
          </li>
        </ul>

        <h2>Tattoo stencil maker FAQ</h2>
        <div className="tsm-faq">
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
            tick Mirror, and export. To compare letter shapes first, browse the{" "}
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
            blurring. Add a note with the exact placement size — the{" "}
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

      <footer className="tsm-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>
    </main>
  );
}
