// Tattoo designs name generator — fourth zero-cost front-end tool page (新内页排期 #4).
// Structure mirrors app/name-tattoo-fonts-generator/page.tsx: every heading and paragraph comes
// from content/pages/tattoo-designs-name-generator/content.ts (metadata title/description,
// robotsMeta "index, follow", canonical /tattoo-designs-name-generator/, ogImage
// /og/tattoo-designs-name-generator.png, H1, guide sections, checklist, FAQ, internal links,
// outro), with the generator embedded at the #name-design-preview anchor the hero and outro CTAs
// target. The tool reuses the site font library — the same eight self-hosted woff2 families the
// shared TattooDesignFontPreview board loads, all existing src/fonts.js presets — and adds what a
// name-design flow needs on top of that sample board: a lettering-style selector, a live stage
// preview, image copy-to-clipboard (wording fallback) and per-style PNG/SVG export via canvas,
// everything in the browser. Interactivity ships as one inline script (the
// app/name-tattoo-fonts-generator page's markup-plus-script pattern) so the route stays a single
// server component file with exported metadata: no new client component file, no backend calls,
// no payment or login entry, no analytics surface.
import {
  meta,
  hero,
  intro,
  sections,
  checklist,
  embedPlaceholder,
  faqHeading,
  faqs,
  internalLinks,
  outro,
} from "../../content/pages/tattoo-designs-name-generator/content";

export const metadata = {
  title: meta.title,
  description: meta.description,
  robots: meta.robotsMeta,
  alternates: { canonical: meta.canonical },
  openGraph: {
    title: meta.title,
    description: meta.description,
    url: meta.canonical,
    type: "website",
    images: [{ url: meta.ogImage }],
  },
};

type ToolFont = {
  id: string;
  label: string;
  category: string;
  file: string;
  weight: number;
};

// The same library set the shared TattooDesignFontPreview board uses (Alex Brush,
// Sacramento, UnifrakturCook, Pirata One, Cinzel, Bungee, Special Elite, Caveat) —
// existing src/fonts.js presets with their self-hosted /fonts woff2 files, so this
// page introduces no new font downloads.
const TOOL_FONTS: ToolFont[] = [
  { id: "Alex Brush", label: "Alex Brush", category: "Script", file: "/fonts/AlexBrush-400-normal.woff2", weight: 400 },
  { id: "Sacramento", label: "Sacramento", category: "Fine Cursive", file: "/fonts/Sacramento-400-normal.woff2", weight: 400 },
  { id: "UnifrakturCook", label: "UnifrakturCook", category: "Old English", file: "/fonts/UnifrakturCook-700-normal.woff2", weight: 700 },
  { id: "Pirata One", label: "Pirata One", category: "Old English", file: "/fonts/PirataOne-400-normal.woff2", weight: 400 },
  { id: "Cinzel", label: "Cinzel", category: "Classic Serif", file: "/fonts/Cinzel-700-normal.woff2", weight: 700 },
  { id: "Bungee", label: "Bungee", category: "Bold", file: "/fonts/Bungee-400-normal.woff2", weight: 400 },
  { id: "Special Elite", label: "Special Elite", category: "Typewriter", file: "/fonts/SpecialElite-400-normal.woff2", weight: 400 },
  { id: "Caveat", label: "Caveat", category: "Handwriting", file: "/fonts/Caveat-400-normal.woff2", weight: 400 },
];

const DEFAULT_NAME = "Mia"; // lettercase examples in the guide (MIA / Mia / mia)

const pageCss = `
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

// Stored guide paragraphs may contain blank-line separated blocks; render each
// block as its own <p> so the guide keeps its intended paragraph breaks. Same
// helper as the sibling tool pages.
function Paragraphs({ text }: { text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
  return (
    <>
      {blocks.map((block, index) => (
        <p key={index}>{block}</p>
      ))}
    </>
  );
}

// Vanilla script driving the generator: FontFace loading (mirroring the shared
// board's loader), live re-render of the stage and every card on input, image
// copy-to-clipboard with a plain-text fallback, and canvas PNG / SVG (font
// embedded) export per style. Plain string concatenation only — no template
// literals — so the source survives being embedded verbatim below.
const toolJs = `
(function () {
  "use strict";
  var DEFAULT_TEXT = "${DEFAULT_NAME}";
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

export default function Page() {
  return (
    <main className="tdng-page">
      <style>{pageCss}</style>

      <header className="tdng-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="tdng-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="tdng-article">
        <h2>{intro.heading}</h2>
        {intro.paragraphs.map((paragraph, index) => (
          <Paragraphs key={index} text={paragraph} />
        ))}

        {sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <Paragraphs key={index} text={paragraph} />
            ))}
          </div>
        ))}

        <h2>{checklist.heading}</h2>
        <ul>
          {checklist.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>{embedPlaceholder.heading}</h2>
        <p>
          Type your name below and the generator re-renders it across eight real lettering styles
          from the site font library as you type. Pick a style, scale it to your placement, then
          copy the design or export a clean PNG or SVG of the exact spelling and lettercase — the
          reference your artist traces. For ink color, background and a longer style list, the{" "}
          <a href={embedPlaceholder.embedHref}>tattoo design generator</a> is the full-page tool.
        </p>
        <div className="tdng-tool" id="name-design-preview" role="region" aria-label="Tattoo designs name generator">
          <div className="tdng-controls">
            <div className="tdng-field">
              <label htmlFor="tdng-text">Type your name or word</label>
              <input
                id="tdng-text"
                className="tdng-input"
                type="text"
                defaultValue={DEFAULT_NAME}
                maxLength={30}
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. Mia, Alexander, Rose"
              />
            </div>
            <div className="tdng-field">
              <label htmlFor="tdng-size">
                Preview size (<span id="tdng-size-val">48</span>px)
              </label>
              <input
                id="tdng-size"
                className="tdng-range"
                type="range"
                min={24}
                max={72}
                step={2}
                defaultValue={48}
              />
            </div>
            <div className="tdng-field">
              <label htmlFor="tdng-font">Lettering style</label>
              <select id="tdng-font" className="tdng-input" defaultValue={TOOL_FONTS[0].id}>
                {TOOL_FONTS.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label} — {font.category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="tdng-status" id="tdng-status" aria-live="polite">
            Loading lettering styles… (0/{TOOL_FONTS.length} settled)
          </p>

          <div className="tdng-stage">
            <span className="tdng-stage-meta" id="tdng-stage-font">
              {TOOL_FONTS[0].label} — {TOOL_FONTS[0].category}
            </span>
            <div
              className="tdng-preview"
              id="tdng-preview"
              style={{
                fontFamily: `"${TOOL_FONTS[0].id}", cursive`,
                fontWeight: TOOL_FONTS[0].weight,
                fontSize: "48px",
              }}
            >
              {DEFAULT_NAME}
            </div>
            <div className="tdng-actions">
              <button type="button" id="tdng-copy" className="tdng-copy">
                Copy design
              </button>
              <button type="button" id="tdng-download-png" className="tdng-download">
                Download PNG
              </button>
              <button type="button" id="tdng-download-svg" className="tdng-download">
                Download SVG
              </button>
            </div>
          </div>

          <ul className="tdng-grid">
            {TOOL_FONTS.map((font, index) => (
              <li
                key={font.id}
                className={index === 0 ? "tdng-card active" : "tdng-card"}
                data-font={font.id}
                data-weight={font.weight}
                data-file={font.file}
              >
                <span className="tdng-card-meta">
                  <strong>{font.label}</strong>
                  <em>{font.category}</em>
                </span>
                <span
                  className="tdng-sample"
                  style={{
                    fontFamily: `"${font.id}", cursive`,
                    fontWeight: font.weight,
                    fontSize: "34px",
                  }}
                >
                  {DEFAULT_NAME}
                </span>
                <span className="tdng-note">Loading…</span>
                <button type="button" className="tdng-card-dl">
                  Download PNG
                </button>
              </li>
            ))}
          </ul>

          <p className="tdng-hint">
            Everything runs in your browser — nothing you type is uploaded or stored. Copy puts the
            finished design on your clipboard (the wording as text when image copy is blocked);
            downloads save a clean high-resolution PNG on a plain white background or an SVG with
            the font embedded — no watermark, no account, unlimited. Hand the file to your artist
            as the wording, lettercase and style reference.
          </p>
        </div>

        <h2>{faqHeading}</h2>
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </div>
        ))}

        <h2>{outro.heading}</h2>
        <p>{outro.body}</p>
        <a className="tdng-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Want the whole flow in one place? The <a href={embedPlaceholder.embedHref}>tattoo design generator</a> renders
            your exact wording with ink and background controls and exports a print-ready file.
          </li>
          {internalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.anchorText}</a> — {link.context}
            </li>
          ))}
        </ul>
      </article>

      <footer className="tdng-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>

      <script dangerouslySetInnerHTML={{ __html: toolJs }} />
    </main>
  );
}
