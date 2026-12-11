"use client";

import { useEffect, useState } from "react";

type PreviewFont = {
  id: string;
  label: string;
  category: string;
  file: string;
  weight: number;
};

// A lightweight sample board for the guide page: a handful of fonts drawn from
// the same /fonts library the full generator on /tattoo-design-generator uses
// — no new downloads, no canvas, and no analytics or event surface touched.
const PREVIEW_FONTS: PreviewFont[] = [
  { id: "Alex Brush", label: "Alex Brush", category: "Script", file: "/fonts/AlexBrush-400-normal.woff2", weight: 400 },
  { id: "Sacramento", label: "Sacramento", category: "Fine Cursive", file: "/fonts/Sacramento-400-normal.woff2", weight: 400 },
  { id: "UnifrakturCook", label: "UnifrakturCook", category: "Old English", file: "/fonts/UnifrakturCook-700-normal.woff2", weight: 700 },
  { id: "Pirata One", label: "Pirata One", category: "Old English", file: "/fonts/PirataOne-400-normal.woff2", weight: 400 },
  { id: "Cinzel", label: "Cinzel", category: "Classic Serif", file: "/fonts/Cinzel-700-normal.woff2", weight: 700 },
  { id: "Bungee", label: "Bungee", category: "Bold", file: "/fonts/Bungee-400-normal.woff2", weight: 400 },
  { id: "Special Elite", label: "Special Elite", category: "Typewriter", file: "/fonts/SpecialElite-400-normal.woff2", weight: 400 },
  { id: "Caveat", label: "Caveat", category: "Handwriting", file: "/fonts/Caveat-400-normal.woff2", weight: 400 },
];

// Families already added to the document in this session, so re-mounts never
// re-fetch the same woff2 twice.
const settled = new Set<string>();

const componentCss = `
.tdfp-root{display:grid;gap:16px;border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px}
.tdfp-controls{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:760px){.tdfp-controls{grid-template-columns:2fr 1fr}}
.tdfp-field{display:grid;gap:6px;align-content:start}
.tdfp-field>label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.tdfp-input{width:100%;padding:10px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:16px;color:#1c1a16;background:#fff}
.tdfp-range{width:100%}
.tdfp-status{font-size:13px;color:#6b6455;margin:0}
.tdfp-grid{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:1fr}
@media(min-width:640px){.tdfp-grid{grid-template-columns:1fr 1fr}}
.tdfp-card{border:1px solid #e2dbc8;border-radius:10px;background:#f6efdd;padding:14px;display:grid;gap:8px;align-content:start}
.tdfp-card-meta{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6b6455}
.tdfp-card-meta em{font-style:normal;color:#8a8271}
.tdfp-sample{color:#141414;overflow-wrap:anywhere;line-height:1.25}
.tdfp-card-note{font-size:11px;color:#8a8271}
.tdfp-cta{display:block;text-align:center;padding:14px 18px;border-radius:10px;background:#1c1a16;color:#f7f3e8;font-weight:700;font-size:17px;text-decoration:none}
.tdfp-cta:hover{opacity:.9}
.tdfp-hint{font-size:13px;color:#6b6455;margin:0}
`;

export default function TattooDesignFontPreview() {
  const [text, setText] = useState("Your Name");
  const [size, setSize] = useState(40);
  const [ready, setReady] = useState<string[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  // Load every sample font once on mount via the FontFace API, mirroring the
  // generator's on-demand loader so both pages share the same behavior.
  useEffect(() => {
    let cancelled = false;
    PREVIEW_FONTS.forEach((font) => {
      if (settled.has(font.id)) {
        setReady((prev) => (prev.includes(font.id) ? prev : [...prev, font.id]));
        return;
      }
      const face = new FontFace(font.id, `url(${font.file})`, { weight: String(font.weight) });
      face
        .load()
        .then((loaded) => {
          if (cancelled) return;
          document.fonts.add(loaded);
          settled.add(font.id);
          setReady((prev) => (prev.includes(font.id) ? prev : [...prev, font.id]));
        })
        .catch(() => {
          if (!cancelled) setFailed((prev) => (prev.includes(font.id) ? prev : [...prev, font.id]));
        });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const displayText = text.trim().length > 0 ? text.trim() : "Your Name";

  return (
    <div className="tdfp-root">
      <style>{componentCss}</style>

      <div className="tdfp-controls">
        <div className="tdfp-field">
          <label htmlFor="tdfp-text">Type your name, word or date</label>
          <input
            id="tdfp-text"
            className="tdfp-input"
            type="text"
            value={text}
            maxLength={30}
            placeholder="e.g. Wanderer, 1987, Strength"
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <div className="tdfp-field">
          <label htmlFor="tdfp-size">Preview size ({size}px)</label>
          <input
            id="tdfp-size"
            className="tdfp-range"
            type="range"
            min={24}
            max={72}
            step={2}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
          />
        </div>
      </div>

      <p className="tdfp-status" aria-live="polite">
        {ready.length === PREVIEW_FONTS.length
          ? `All ${PREVIEW_FONTS.length} sample fonts loaded from the site library.`
          : `Loading sample fonts… (${ready.length + failed.length}/${PREVIEW_FONTS.length} settled)`}
      </p>

      <ul className="tdfp-grid">
        {PREVIEW_FONTS.map((font) => (
          <li key={font.id} className="tdfp-card">
            <span className="tdfp-card-meta">
              <strong>{font.label}</strong>
              <em>{font.category}</em>
            </span>
            <span
              className="tdfp-sample"
              style={{
                fontFamily: `"${font.id}", cursive`,
                fontWeight: font.weight,
                fontSize: `${size}px`,
              }}
            >
              {displayText}
            </span>
            <span className="tdfp-card-note">
              {ready.includes(font.id)
                ? "Loaded from the site font library"
                : failed.includes(font.id)
                  ? "Using fallback font — sample unavailable"
                  : "Loading…"}
            </span>
          </li>
        ))}
      </ul>

      <a className="tdfp-cta" href="/tattoo-design-generator">
        Open the free tattoo design generator — pick a style, preview live, export PNG/SVG
      </a>
      <p className="tdfp-hint">
        This board is a quick first look. The full generator adds ink and background controls,
        auto-sizing for long words, copy-to-clipboard and print-ready exports.
      </p>
    </div>
  );
}
