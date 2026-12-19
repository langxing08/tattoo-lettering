"use client";

import { useEffect, useState } from "react";
import { getSavedDesigns, saveDesign } from "../../src/lib/saved-designs";

type PreviewFont = {
  id: string;
  label: string;
  category: string;
  file: string;
  weight: number;
};

// A lightweight sample board for the guide page: a handful of fonts drawn from
// the same /fonts library the full generator on /tattoo-design-generator uses
// — no new downloads, no canvas. Its only event surface is the save funnel's
// "save" / "signup_prompt" pair (保存换注册漏斗), reported silently through the
// site's existing events channel.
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

// --- 保存换注册漏斗 events "save" / "signup_prompt" (change 第 2 步) — through
// the site's existing channel: window.siteEvents (src/lib/site-events.ts
// bootstraps it on every page) first, with a direct POST to the same
// /api/_site/events endpoint (that file's body contract) as a fallback. All
// failures stay silent — the board's free behavior is never touched, and
// event bodies keep short scalars only (never the visitor's typed text or
// email).
type SiteEventsApi = {
  track: (type: "save" | "signup_prompt", detail?: { style?: string; where?: string }) => void;
};

function trackFunnelEvent(
  type: "save" | "signup_prompt",
  detail: { style?: string; where: string }
): void {
  if (typeof window === "undefined") return;
  const api = (window as unknown as { siteEvents?: SiteEventsApi }).siteEvents;
  if (api && typeof api.track === "function") {
    try {
      api.track(type, { style: detail.style, where: detail.where });
      return;
    } catch {
      // fall through to the direct post below
    }
  }
  if (typeof fetch !== "function") return;
  try {
    const body: Record<string, unknown> = {
      type,
      path: window.location.pathname,
      ts: new Date().toISOString(),
      where: detail.where,
    };
    if (detail.style) body.style = detail.style;
    // change「正式站 Clarity 事件上报」: besides the events POST below, fire the
    // Clarity funnel annotation first — clarity("event", name), then
    // clarity("set", "funnel_step", name). Optional chaining + try/catch make it
    // a silent no-op when Clarity is absent (preview hosts); the report below is
    // untouched. The window.siteEvents.track branch already forwards through
    // src/lib/site-events.ts, so the same event is never sent to Clarity twice.
    try {
      window.clarity?.("event", type);
      window.clarity?.("set", "funnel_step", type);
    } catch {
      // 静默 — Clarity 缺失或抛错绝不影响事件上报
    }
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: "omit",
    }).catch(() => {
      // 上报失败完全静默
    });
  } catch {
    // ignore
  }
}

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
.tdfp-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.tdfp-save{padding:10px 18px;border-radius:8px;border:1px solid #2c5a2e;background:#2c5a2e;color:#f7f3e8;font-size:15px;font-weight:600;cursor:pointer}
.tdfp-save:hover{opacity:.9}
.tdfp-saved-count{font-size:13px;color:#6b6455}
.tdfp-signup{border:1px solid #d9d2c0;border-radius:10px;background:#f6efdd;padding:14px;display:grid;gap:10px}
.tdfp-signup-title{margin:0;font-size:14px;font-weight:600;color:#1c1a16}
.tdfp-signup-form{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tdfp-signup-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.tdfp-signup-input{flex:1 1 220px;min-width:0;padding:9px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:15px;color:#1c1a16;background:#fff}
.tdfp-signup-note{margin:0;font-size:12px;color:#8a8271}
.tdfp-signup-close{border:none;background:none;color:#6b6455;font-size:13px;cursor:pointer;text-decoration:underline;padding:4px}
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

  // --- 保存换注册漏斗 (change 第 2 步): the board's save button snapshots the
  // current text + size into the same localStorage shelf the generator uses
  // (7 days, no account) and opens the same one-time closable email prompt.
  // Free board behavior is untouched; storage failures degrade to a status
  // line and every analytics post is silent (trackFunnelEvent).
  const [savedCount, setSavedCount] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "error">("idle");
  const [signupStatus, setSignupStatus] = useState<"idle" | "open" | "done" | "dismissed">("idle");
  const [signupEmail, setSignupEmail] = useState("");

  // 已保存态反馈: shelf count read on mount and refreshed after each save.
  useEffect(() => {
    setSavedCount(getSavedDesigns().length);
  }, []);

  // Editing the board invalidates the "Saved" label.
  useEffect(() => {
    setSaveState("idle");
  }, [text, size]);

  function handleSaveBoard() {
    const saved = saveDesign({ text: displayText, style: "font-preview", params: { size } });
    if (!saved) {
      setSaveState("error");
      return;
    }
    setSaveState("saved");
    setSavedCount(getSavedDesigns().length);
    trackFunnelEvent("save", { style: "font-preview", where: "tool" });
    // Same one-time prompt policy as the generator: opens once per page
    // load, and “Not now”/submit stops the nag for the session.
    if (signupStatus === "idle") {
      setSignupStatus("open");
      trackFunnelEvent("signup_prompt", { where: "tool" });
    }
  }

  function handleSignupSubmit() {
    // No account backend exists in this snapshot yet: submit completes
    // locally, keeping the address on this device only (never posted, never
    // tracked), until the registration task wires a real endpoint.
    try {
      window.localStorage.setItem("tlg:signup-email", signupEmail.trim());
    } catch {
      // storage blocked — the prompt still completes
    }
    setSignupStatus("done");
  }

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

      <div className="tdfp-actions">
        <button type="button" className="tdfp-save" onClick={handleSaveBoard}>
          {saveState === "saved" ? "Saved ✓ 7 days" : "Save preview"}
        </button>
        <span className="tdfp-saved-count" aria-live="polite">
          {saveState === "error"
            ? "Could not save in this browser (storage blocked) — browsing the fonts still works."
            : savedCount > 0
              ? `${savedCount} design${savedCount === 1 ? "" : "s"} saved in this browser for 7 days.`
              : "Nothing saved yet — “Save preview” keeps this board for 7 days, no account needed."}
        </span>
      </div>
      {signupStatus === "open" && (
        <section className="tdfp-signup" aria-label="Keep saved designs forever">
          <p className="tdfp-signup-title">
            Saved for 7 days in this browser — no account needed. Register with just an email to
            keep your designs permanently, free.
          </p>
          <form
            className="tdfp-signup-form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSignupSubmit();
            }}
          >
            <label className="tdfp-signup-label" htmlFor="tdfp-signup-email">Email</label>
            <input
              id="tdfp-signup-email"
              className="tdfp-signup-input"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={signupEmail}
              onChange={(event) => setSignupEmail(event.target.value)}
            />
            <button type="submit" className="tdfp-save">Keep my designs forever</button>
            <button type="button" className="tdfp-signup-close" onClick={() => setSignupStatus("dismissed")}>
              Not now
            </button>
          </form>
          <p className="tdfp-signup-note">
            Registration never blocks copying or downloads — those stay free for everyone.
          </p>
        </section>
      )}
      {signupStatus === "done" && (
        <p className="tdfp-saved-count" aria-live="polite">
          Thanks — your email is kept on this device only. Until free accounts open, this board
          stays saved in this browser for 7 days.
        </p>
      )}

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
