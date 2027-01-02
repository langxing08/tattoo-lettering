// Name tattoo fonts generator — new zero-cost front-end tool page (task_aa030dc336ab4ee1b061).
// Structure mirrors app/tattoo-design-font-generator/page.tsx: every heading and paragraph
// comes from content/pages/name-tattoo-fonts-generator/content.ts (metadata title and
// description, canonical /name-tattoo-fonts-generator/, H1, guide sections, checklist, FAQ,
// internal links, outro), with the generator embedded at the #name-font-preview anchor the
// hero and outro CTAs target. The tool reuses the site font library — the same eight
// self-hosted woff2 families the shared TattooDesignFontPreview board loads, all existing
// src/fonts.js presets — and adds what that sample board lacks: a lettering-style selector
// plus per-font PNG export on a plain white background via canvas. Interactivity ships as
// one inline script (the app/tattoo-font-generator-copy-and-paste page's markup-plus-script
// pattern) so the route stays a single server component file with exported metadata: no new
// client component file, no backend calls, no analytics surface.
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
} from "../../content/pages/name-tattoo-fonts-generator/content";

export const metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: "/name-tattoo-fonts-generator/" },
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

const DEFAULT_NAME = "Maria"; // keep in sync with EXAMPLE_TEXT on the copy-and-paste page

const pageCss = `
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

// Stored guide paragraphs may contain blank-line separated blocks; render each
// block as its own <p> so the guide keeps its intended paragraph breaks. Same
// helper as the tattoo design font generator page.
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
// board's loader), live re-render of the stage and every card on input, and a
// canvas PNG export per font. Plain string concatenation only — no template
// literals — so the source survives being embedded verbatim below.
const toolJs = `
(function () {
  "use strict";
  var DEFAULT_TEXT = "${DEFAULT_NAME}";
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

export default function Page() {
  return (
    <main className="ntfg-page">
      <style>{pageCss}</style>

      <header className="ntfg-hero">
        <h1>{hero.heading}</h1>
        <p>{hero.subheading}</p>
        <a className="ntfg-cta" href={hero.cta.href}>
          {hero.cta.label}
        </a>
      </header>

      <article className="ntfg-article">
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
          Type any name below and the generator re-renders it across eight real lettering styles
          from the site font library as you type. Pick a style, scale it to your placement, and
          download a clean PNG of the exact spelling and lettercase — the reference your artist
          traces. For ink color, background and SVG export on top of this, the{" "}
          <a href={embedPlaceholder.embedHref}>tattoo design generator</a> is the full-page tool.
        </p>
        <div className="ntfg-tool" id="name-font-preview" role="region" aria-label="Name tattoo fonts generator">
          <div className="ntfg-controls">
            <div className="ntfg-field">
              <label htmlFor="ntfg-text">Type your name</label>
              <input
                id="ntfg-text"
                className="ntfg-input"
                type="text"
                defaultValue={DEFAULT_NAME}
                maxLength={30}
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. Mia, Alexander, Rose"
              />
            </div>
            <div className="ntfg-field">
              <label htmlFor="ntfg-size">
                Preview size (<span id="ntfg-size-val">48</span>px)
              </label>
              <input
                id="ntfg-size"
                className="ntfg-range"
                type="range"
                min={24}
                max={72}
                step={2}
                defaultValue={48}
              />
            </div>
            <div className="ntfg-field">
              <label htmlFor="ntfg-font">Lettering style</label>
              <select id="ntfg-font" className="ntfg-input" defaultValue={TOOL_FONTS[0].id}>
                {TOOL_FONTS.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label} — {font.category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="ntfg-status" id="ntfg-status" aria-live="polite">
            Loading tattoo fonts… (0/{TOOL_FONTS.length} settled)
          </p>

          <div className="ntfg-stage">
            <span className="ntfg-stage-meta" id="ntfg-stage-font">
              {TOOL_FONTS[0].label} — {TOOL_FONTS[0].category}
            </span>
            <div
              className="ntfg-preview"
              id="ntfg-preview"
              style={{
                fontFamily: `"${TOOL_FONTS[0].id}", cursive`,
                fontWeight: TOOL_FONTS[0].weight,
                fontSize: "48px",
              }}
            >
              {DEFAULT_NAME}
            </div>
            <button type="button" id="ntfg-download" className="ntfg-download">
              Download PNG
            </button>
          </div>

          <ul className="ntfg-grid">
            {TOOL_FONTS.map((font, index) => (
              <li
                key={font.id}
                className={index === 0 ? "ntfg-card active" : "ntfg-card"}
                data-font={font.id}
                data-weight={font.weight}
                data-file={font.file}
              >
                <span className="ntfg-card-meta">
                  <strong>{font.label}</strong>
                  <em>{font.category}</em>
                </span>
                <span
                  className="ntfg-sample"
                  style={{
                    fontFamily: `"${font.id}", cursive`,
                    fontWeight: font.weight,
                    fontSize: "34px",
                  }}
                >
                  {DEFAULT_NAME}
                </span>
                <span className="ntfg-note">Loading…</span>
                <button type="button" className="ntfg-card-dl">
                  Download PNG
                </button>
              </li>
            ))}
          </ul>

          <p className="ntfg-hint">
            Everything runs in your browser — nothing you type is uploaded or stored. Downloads
            export a high-resolution PNG of the wording exactly as shown, on a plain white
            background; hand that file to your artist as the wording, lettercase and style
            reference.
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
        <a className="ntfg-cta" href={outro.ctaHref}>
          {outro.ctaLabel}
        </a>

        <h2>Keep exploring tattoo lettering</h2>
        <ul>
          <li>
            Open the <a href={embedPlaceholder.embedHref}>tattoo design generator</a> to render
            your exact wording and export a print-ready file.
          </li>
          <li>
            Want the whole name-tattoo flow in one tool? The{" "}
            <a href="/name-tattoo-generator">name tattoo generator</a> takes
            your name from font and style selection to a live preview you can
            copy or export.
          </li>
          {internalLinks.map((link) => (
            <li key={link.href}>
              Comparing styles before you commit? The{" "}
              <a href={link.href}>{link.anchorText}</a> — {link.context}
            </li>
          ))}
          <li>
            Short on wording ideas? The{" "}
            <a href="/tattoo-designs-name-generator/">tattoo designs name generator</a>{" "}
            suggests name designs by style you can preview here.
          </li>
        </ul>
      </article>

      <footer className="ntfg-footer">
        Part of tattooletter.site — free tattoo lettering tools and references. <a href="/">Back to home</a>.
      </footer>

      <script dangerouslySetInnerHTML={{ __html: toolJs }} />
    </main>
  );
}
