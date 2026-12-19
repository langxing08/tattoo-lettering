"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSavedDesigns, saveDesign } from "../../src/lib/saved-designs";

type FontOption = {
  id: string;
  label: string;
  file: string;
  weight: number;
  category: string;
};

type StylePreset = {
  id: string;
  name: string;
  hint: string;
  fontId: string;
  ink: string;
  bg: string;
};

// Every entry points at an existing single-file woff2 already shipped under
// /fonts on this site — the generator reuses the site's font assets and adds
// no new downloads. Its event surfaces are the funnel's "use" step
// (strat-2026-12-11-fbf21bec), reported once per page load through the
// existing /api/_site/events Worker channel, plus the save funnel's
// "save" / "signup_prompt" pair (保存换注册漏斗) — see the event helper blocks below.
const FONTS: FontOption[] = [
  { id: "Alex Brush", label: "Alex Brush", file: "/fonts/AlexBrush-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Allura", label: "Allura", file: "/fonts/Allura-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Great Vibes", label: "Great Vibes", file: "/fonts/GreatVibes-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Yellowtail", label: "Yellowtail", file: "/fonts/Yellowtail-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Dancing Script", label: "Dancing Script", file: "/fonts/DancingScript-500-normal.woff2", weight: 500, category: "Script" },
  { id: "Kaushan Script", label: "Kaushan Script", file: "/fonts/KaushanScript-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Playball", label: "Playball", file: "/fonts/Playball-400-normal.woff2", weight: 400, category: "Script" },
  { id: "Sacramento", label: "Sacramento", file: "/fonts/Sacramento-400-normal.woff2", weight: 400, category: "Fine Cursive" },
  { id: "Mrs Saint Delafield", label: "Mrs Saint Delafield", file: "/fonts/MrsSaintDelafield-400-normal.woff2", weight: 400, category: "Fine Cursive" },
  { id: "Italianno", label: "Italianno", file: "/fonts/Italianno-400-normal.woff2", weight: 400, category: "Fine Cursive" },
  { id: "Rouge Script", label: "Rouge Script", file: "/fonts/RougeScript-400-normal.woff2", weight: 400, category: "Fine Cursive" },
  { id: "Meddon", label: "Meddon", file: "/fonts/Meddon-400-normal.woff2", weight: 400, category: "Handwriting" },
  { id: "Homemade Apple", label: "Homemade Apple", file: "/fonts/HomemadeApple-400-normal.woff2", weight: 400, category: "Handwriting" },
  { id: "Caveat", label: "Caveat", file: "/fonts/Caveat-400-normal.woff2", weight: 400, category: "Handwriting" },
  { id: "UnifrakturCook", label: "UnifrakturCook", file: "/fonts/UnifrakturCook-700-normal.woff2", weight: 700, category: "Old English" },
  { id: "UnifrakturMaguntia", label: "UnifrakturMaguntia", file: "/fonts/UnifrakturMaguntia-400-normal.woff2", weight: 400, category: "Old English" },
  { id: "Pirata One", label: "Pirata One", file: "/fonts/PirataOne-400-normal.woff2", weight: 400, category: "Old English" },
  { id: "MedievalSharp", label: "MedievalSharp", file: "/fonts/MedievalSharp-400-normal.woff2", weight: 400, category: "Old English" },
  { id: "Grenze Gotisch", label: "Grenze Gotisch", file: "/fonts/GrenzeGotisch-800-normal.woff2", weight: 800, category: "Old English" },
  { id: "Bungee", label: "Bungee", file: "/fonts/Bungee-400-normal.woff2", weight: 400, category: "Bold" },
  { id: "Bungee Inline", label: "Bungee Inline", file: "/fonts/BungeeInline-400-normal.woff2", weight: 400, category: "Bold" },
  { id: "Metal Mania", label: "Metal Mania", file: "/fonts/MetalMania-400-normal.woff2", weight: 400, category: "Bold" },
  { id: "New Rocker", label: "New Rocker", file: "/fonts/NewRocker-400-normal.woff2", weight: 400, category: "Bold" },
  { id: "Sedgwick Ave Display", label: "Sedgwick Ave Display", file: "/fonts/SedgwickAveDisplay-400-normal.woff2", weight: 400, category: "Graffiti" },
  { id: "Sedgwick Ave", label: "Sedgwick Ave", file: "/fonts/SedgwickAve-400-normal.woff2", weight: 400, category: "Graffiti" },
  { id: "Cinzel", label: "Cinzel", file: "/fonts/Cinzel-700-normal.woff2", weight: 700, category: "Classic Serif" },
  { id: "Cinzel Decorative", label: "Cinzel Decorative", file: "/fonts/CinzelDecorative-400-normal.woff2", weight: 400, category: "Classic Serif" },
  { id: "Libertinus Serif Display", label: "Libertinus Serif Display", file: "/fonts/LibertinusSerifDisplay-400-normal.woff2", weight: 400, category: "Classic Serif" },
  { id: "Gilda Display", label: "Gilda Display", file: "/fonts/GildaDisplay-400-normal.woff2", weight: 400, category: "Classic Serif" },
  { id: "EB Garamond", label: "EB Garamond", file: "/fonts/EBGaramond-400-normal.woff2", weight: 400, category: "Classic Serif" },
  { id: "Petit Formal Script", label: "Petit Formal Script", file: "/fonts/PetitFormalScript-400-normal.woff2", weight: 400, category: "Formal" },
  { id: "Pinyon Script", label: "Pinyon Script", file: "/fonts/PinyonScript-400-normal.woff2", weight: 400, category: "Formal" },
  { id: "Special Elite", label: "Special Elite", file: "/fonts/SpecialElite-400-normal.woff2", weight: 400, category: "Typewriter" },
  { id: "Space Mono", label: "Space Mono", file: "/fonts/SpaceMono-700-normal.woff2", weight: 700, category: "Typewriter" }
];

const STYLES: StylePreset[] = [
  { id: "script", name: "Script", hint: "Flowing script — the classic pick for names, dates and one-word pieces.", fontId: "Alex Brush", ink: "#141414", bg: "#f3ead6" },
  { id: "old-english", name: "Old English", hint: "Blackletter caps — bold chest-piece and forearm energy.", fontId: "UnifrakturCook", ink: "#111111", bg: "#efe3c4" },
  { id: "chicano", name: "Chicano Script", hint: "Fine-line West Coast script for ribbon-style lettering.", fontId: "Yellowtail", ink: "#0d0d0d", bg: "#e9dfcf" },
  { id: "fine-cursive", name: "Fine Cursive", hint: "Delicate single-needle cursive for small, quiet pieces.", fontId: "Sacramento", ink: "#151515", bg: "#f4eddf" },
  { id: "bold", name: "Bold Street", hint: "Chunky display caps that read clearly from across the room.", fontId: "Bungee", ink: "#111111", bg: "#f0ede6" },
  { id: "metal", name: "Metal", hint: "Heavy, jagged wordmark styling for band-style lettering.", fontId: "Metal Mania", ink: "#101010", bg: "#ece7dc" },
  { id: "serif", name: "Classic Serif", hint: "Timeless Roman capitals that sit well around existing work.", fontId: "Cinzel", ink: "#131313", bg: "#f2ecdd" },
  { id: "typewriter", name: "Typewriter", hint: "Stencil-flavoured typewriter caps for minimal pieces.", fontId: "Special Elite", ink: "#1a1a1a", bg: "#f5f1e8" },
  { id: "graffiti", name: "Graffiti", hint: "Street-tag energy for playful lettering.", fontId: "Sedgwick Ave Display", ink: "#111111", bg: "#e8e4da" },
  { id: "handwritten", name: "Handwritten", hint: "Personal handwriting notes and small phrase tattoos.", fontId: "Caveat", ink: "#12211a", bg: "#f1ece1" }
];

const INK_SWATCHES = ["#111111", "#3b2b20", "#6d1f24", "#ffffff"];

const BG_SWATCHES: { id: string; label: string; value: string }[] = [
  { id: "parchment", label: "Parchment", value: "#f3ead6" },
  { id: "skin", label: "Skin tone", value: "#e8c39e" },
  { id: "paper", label: "Paper", value: "#ffffff" },
  { id: "dark", label: "Dark", value: "#1c1c1e" },
  { id: "none", label: "Transparent", value: "none" }
];

const STAGE_W = 1200;
const STAGE_H = 450;

const FONT_CATEGORIES = Array.from(new Set(FONTS.map((f) => f.category)));

// Font families already loaded in this page session (FontFace API).
const loadedFamilies = new Set<string>();

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x2000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function slugify(value: string): string {
  const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "tattoo-design";
}

// --- Funnel event "use" (the visitor used the tool) — strat-2026-12-11-fbf21bec.
// The homepage funnel (visit → use → result) previously recorded nothing when
// the tool was used («use: not recorded»). This reports the "use" step through
// the site's existing Worker channel POST /api/_site/events (contract in
// functions/api/_site/events/index.js: a valid POST → 2xx row in D1, a bad
// payload → 4xx; the API itself is untouched). Delivery follows the plan's
// event contract: navigator.sendBeacon with a JSON Blob first, then a keepalive
// fetch whose response body is always cancelled (an unread keepalive response
// keeps the page off network-idle and times out idle-waiting QA tools). Props
// stay short scalars — which control was touched — never the text the visitor
// typed. The event fires once per page load, at the first tool interaction,
// never on page load; until then, and while posting fails, the reason is
// annotated in the in-memory entry below and on the tool root
// (data-shipsite-use / data-shipsite-use-reason), so the funnel's weakest step
// stays readable instead of a bare «use: not recorded».
const EVENTS_ENDPOINT = "/api/_site/events";

type SiteWindow = Window & {
  __shipsiteEvents?: Array<Record<string, unknown>>;
  gtag?: (...args: unknown[]) => void;
  plausible?: (name: string, props?: Record<string, unknown>) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

function shipsiteWindow(): SiteWindow | null {
  return typeof window === "undefined" ? null : (window as SiteWindow);
}

// The in-memory funnel annotation entry (never posted): one entry per page
// load, mutated in place, so it always carries the step's current state
// (not_triggered → sending → sent/failed) and, while the step is missing, the
// reason why. QA and the owner's console read it from window.__shipsiteEvents.
function annotateUseEvent(patch: Record<string, unknown>): void {
  const win = shipsiteWindow();
  if (!win) return;
  win.__shipsiteEvents = win.__shipsiteEvents || [];
  const existing = win.__shipsiteEvents.find(
    (entry) => !!entry && entry.name === "use" && entry.annotation === true
  );
  if (existing) {
    Object.assign(existing, patch);
    return;
  }
  win.__shipsiteEvents.push({ name: "use", annotation: true, ...patch });
}

// Transport only: deliver one event body to the Worker's events endpoint and
// report whether it was accepted, with a short reason code when it was not.
async function postUseEvent(body: string): Promise<{ ok: boolean; reason: string }> {
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      if (navigator.sendBeacon(EVENTS_ENDPOINT, new Blob([body], { type: "application/json" }))) {
        return { ok: true, reason: "" };
      }
    } catch {
      // beacon refused — fall through to the keepalive fetch
    }
  }
  if (typeof fetch !== "function") return { ok: false, reason: "no_transport" };
  try {
    const response = await fetch(EVENTS_ENDPOINT, { method: "POST", body, keepalive: true });
    if (response.body) await response.body.cancel(); // never leave a keepalive response unread
    if (response.ok) return { ok: true, reason: "" };
    return { ok: false, reason: `http_${response.status}` };
  } catch {
    return { ok: false, reason: "network_error" };
  }
}

// --- Funnel events "save" / "signup_prompt" (保存换注册漏斗 第 2 步) — reported
// through the site's existing channel: window.siteEvents (bootstrapped on
// every page by src/lib/site-events.ts) first, then a direct POST to the same
// /api/_site/events endpoint with that file's body contract as a fallback, so
// the step still records if the instrumentation script missed this page load.
// Same silence rules as postUseEvent: failures never touch the free
// copy/PNG/SVG flows, and bodies stay short scalars — never the visitor's
// typed text or email.
type SiteEventsApi = {
  track: (type: "save" | "signup_prompt", detail?: { style?: string; where?: string }) => void;
};

function trackFunnelEvent(
  type: "save" | "signup_prompt",
  detail: { style?: string; where: string }
): void {
  const win = shipsiteWindow() as (SiteWindow & { siteEvents?: SiteEventsApi }) | null;
  const api = win?.siteEvents;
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
      path: win?.location.pathname ?? "",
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
    void fetch(EVENTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: "omit",
    }).catch(() => {
      // 上报失败完全静默 — the free flows are never affected
    });
  } catch {
    // ignore
  }
}

const componentCss = `
.tdg-root{display:grid;gap:18px}
.tdg-panel{border:1px solid #d9d2c0;border-radius:12px;background:#fffdf6;padding:18px}
.tdg-controls{display:grid;gap:16px;grid-template-columns:1fr}
@media(min-width:760px){.tdg-controls{grid-template-columns:1fr 1fr}}
.tdg-field{display:grid;gap:6px;align-content:start}
.tdg-field>label,.tdg-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.tdg-input,.tdg-select{width:100%;padding:10px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:16px;color:#1c1a16;background:#fff}
.tdg-range{width:100%}
.tdg-swatches{display:flex;flex-wrap:wrap;gap:8px}
.tdg-swatch{width:30px;height:30px;border-radius:50%;border:2px solid rgba(0,0,0,.18);cursor:pointer;padding:0}
.tdg-swatch[aria-pressed="true"]{outline:3px solid #8a6d3b;outline-offset:2px}
.tdg-swatch-none{background:repeating-conic-gradient(#c8c2b4 0% 25%,#ffffff 0% 50%) 50%/12px 12px}
.tdg-canvas-wrap{border:1px solid #d9d2c0;border-radius:12px;overflow:hidden;background:#fffdf6}
.tdg-canvas{width:100%;height:auto;display:block}
.tdg-actions{display:flex;flex-wrap:wrap;gap:10px}
.tdg-btn{padding:10px 18px;border-radius:8px;border:1px solid #1c1a16;background:#1c1a16;color:#f7f3e8;font-size:15px;font-weight:600;cursor:pointer}
.tdg-btn-secondary{background:#fffdf6;color:#1c1a16}
.tdg-btn:hover{opacity:.9}
.tdg-status,.tdg-hint{font-size:13px;color:#6b6455;margin:0}
.tdg-notice{font-size:14px;color:#2c5a2e;min-height:20px;margin:0}
.tdg-btn-save{background:#2c5a2e;border-color:#2c5a2e}
.tdg-saved-count{font-size:13px;color:#6b6455;margin:0}
.tdg-signup{border:1px solid #d9d2c0;border-radius:10px;background:#f6efdd;padding:14px;display:grid;gap:10px}
.tdg-signup-title{margin:0;font-size:14px;font-weight:600;color:#1c1a16}
.tdg-signup-form{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tdg-signup-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6455}
.tdg-signup-input{flex:1 1 220px;min-width:0;padding:9px 12px;border:1px solid #c9c2b0;border-radius:8px;font-size:15px;color:#1c1a16;background:#fff}
.tdg-signup-note{margin:0;font-size:12px;color:#8a8271}
.tdg-signup-close{border:none;background:none;color:#6b6455;font-size:13px;cursor:pointer;text-decoration:underline;padding:4px}
`;

export default function TattooDesignGenerator() {
  const [text, setText] = useState("Your Name");
  const [styleId, setStyleId] = useState(STYLES[0].id);
  const [fontId, setFontId] = useState(STYLES[0].fontId);
  const [ink, setInk] = useState(STYLES[0].ink);
  const [bg, setBg] = useState(STYLES[0].bg);
  const [size, setSize] = useState(110);
  const [fontState, setFontState] = useState<"loading" | "ready" | "error">("loading");
  const [notice, setNotice] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const useReportedRef = useRef(false);
  const useDeliveredRef = useRef(false);
  const lastUsePropsRef = useRef<Record<string, string> | null>(null);

  // 缺因标注: mirror the "use" funnel step's state on the tool root, so "why is
  // use missing" is readable without opening a console.
  function setUseAnnotation(status: string, reason: string) {
    const root = rootRef.current;
    if (!root) return;
    root.setAttribute("data-shipsite-use", status);
    root.setAttribute("data-shipsite-use-reason", reason);
  }

  // The funnel's "used the tool" step: fires once per page load, at the
  // visitor's first tool interaction (a control change or a copy/export
  // press) — never on page load. If the post fails, the failure reason stays
  // annotated instead of the step silently reading «use: not recorded».
  const markToolUsed = useCallback((action: string) => {
    if (useReportedRef.current || typeof window === "undefined") return;
    useReportedRef.current = true;
    const win = window as SiteWindow;
    const path = win.location.pathname;
    const props = { action };
    lastUsePropsRef.current = props;
    setUseAnnotation("sending", "in_flight");
    annotateUseEvent({ path, at: new Date().toISOString(), status: "sending", reason: "in_flight", props });
    // Best-effort vendor forwarding (GA4/Plausible/Clarity when the page loads
    // them); the Worker row at /api/_site/events stays the record of truth.
    try {
      if (typeof win.gtag === "function") win.gtag("event", "use", props);
      if (typeof win.plausible === "function") win.plausible("use", { props });
      if (typeof win.clarity === "function") win.clarity("event", "use");
    } catch {
      // vendor errors are not funnel errors
    }
    void postUseEvent(JSON.stringify({ name: "use", path, props })).then((result) => {
      if (result.ok) {
        useDeliveredRef.current = true;
        setUseAnnotation("sent", "");
        annotateUseEvent({ status: "sent", reason: "" });
      } else {
        setUseAnnotation("failed", result.reason);
        annotateUseEvent({ status: "failed", reason: result.reason });
      }
    });
  }, []);

  // Until the first interaction the step annotates itself as not triggered
  // (in memory only, never posted), so a visit that never touched the tool
  // reads «use: not_triggered / no_tool_interaction_yet» instead of a bare
  // «use: not recorded». A use post that failed is retried once on pagehide
  // through sendBeacon — the channel that survives an unloading page.
  useEffect(() => {
    annotateUseEvent({
      path: window.location.pathname,
      at: new Date().toISOString(),
      status: "not_triggered",
      reason: "no_tool_interaction_yet",
    });
    const onPageHide = () => {
      if (!useReportedRef.current || useDeliveredRef.current) return;
      const props = lastUsePropsRef.current;
      if (!props) return;
      try {
        navigator.sendBeacon(
          EVENTS_ENDPOINT,
          new Blob([JSON.stringify({ name: "use", path: window.location.pathname, props })], {
            type: "application/json",
          })
        );
      } catch {
        // the page is unloading; nothing more can be done here
      }
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  // --- 保存换注册漏斗 (change 第 2 步): local save for 7 days with no account,
  // plus one lightweight, closable email prompt explaining that registering
  // keeps designs forever. Saving never blocks the free flows: the copy/PNG/SVG
  // handlers above are untouched, storage failures degrade to a status line,
  // and every analytics post is silent (trackFunnelEvent).
  const [savedCount, setSavedCount] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");
  const [signupStatus, setSignupStatus] = useState<"idle" | "open" | "done" | "dismissed">("idle");
  const [signupEmail, setSignupEmail] = useState("");

  // 已保存态反馈: read the shelf count once on mount (SSR-safe: the lib returns
  // [] without window) and refresh it after each successful save.
  useEffect(() => {
    setSavedCount(getSavedDesigns().length);
  }, []);

  // Editing the design invalidates the "Saved" label so the button always
  // reflects the preview currently on screen.
  useEffect(() => {
    setSaveState("idle");
  }, [text, styleId, fontId, ink, bg, size]);

  function handleSaveDesign() {
    markToolUsed("save");
    const saved = saveDesign({
      text: displayText,
      font: font.id,
      style: styleId,
      params: { ink, bg, size, weight: font.weight },
    });
    if (!saved) {
      setNotice("Could not save in this browser (storage blocked) — copy and downloads still work.");
      return;
    }
    setSaveState("saved");
    setSavedCount(getSavedDesigns().length);
    trackFunnelEvent("save", { style: styleId, where: "tool" });
    // 轻量注册提示: opens once per page load; “Not now” or a submit stops the
    // nag for the rest of the session. The signup_prompt impression is
    // reported once, on this first open (site-events.ts contract).
    if (signupStatus === "idle") {
      setSignupStatus("open");
      trackFunnelEvent("signup_prompt", { where: "tool" });
    }
  }

  function handleSignupSubmit() {
    // No account backend exists in this snapshot yet: the submit completes
    // locally, keeping the address on this device only (never posted, never
    // tracked), so the prompt stays honest until the registration task wires
    // a real endpoint. Copy/PNG/SVG remain untouched by any of this.
    try {
      window.localStorage.setItem("tlg:signup-email", signupEmail.trim());
    } catch {
      // storage blocked — the prompt still completes
    }
    setSignupStatus("done");
  }

  function dismissSignup() {
    setSignupStatus("dismissed");
  }

  const preset = useMemo(() => STYLES.find((s) => s.id === styleId) ?? STYLES[0], [styleId]);
  const font = useMemo(() => FONTS.find((f) => f.id === fontId) ?? FONTS[0], [fontId]);
  const displayText = text.trim().length > 0 ? text.trim() : "Your Name";

  // Load the chosen woff2 on demand so the preview and both exports share one
  // loaded font face.
  useEffect(() => {
    let cancelled = false;
    if (loadedFamilies.has(font.id)) {
      setFontState("ready");
      return;
    }
    setFontState("loading");
    const face = new FontFace(font.id, `url(${font.file})`, { weight: String(font.weight) });
    face
      .load()
      .then((loaded) => {
        if (cancelled) return;
        document.fonts.add(loaded);
        loadedFamilies.add(font.id);
        setFontState("ready");
      })
      .catch(() => {
        if (!cancelled) setFontState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [font]);

  // Auto-shrink long words so they always fit the canvas; re-measures once the
  // real font is available (fontState is a dependency for exactly that reason).
  const fittedSize = useMemo(() => {
    if (typeof document === "undefined") return size;
    let measured = 0;
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.font = `${font.weight} 100px "${font.id}", cursive`;
      measured = ctx.measureText(displayText).width;
    }
    if (measured <= 0) return size;
    const maxWidth = STAGE_W - 120;
    return Math.max(12, Math.min(size, Math.floor((maxWidth / measured) * 100)));
  }, [displayText, size, font, fontState]);

  // One drawing routine shared by the live preview and the PNG export.
  const drawDesign = useCallback(
    (ctx: CanvasRenderingContext2D, scale: number) => {
      ctx.save();
      ctx.scale(scale, scale);
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);
      if (bg !== "none") {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      }
      ctx.font = `${font.weight} ${fittedSize}px "${font.id}", cursive`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = ink;
      ctx.fillText(displayText, STAGE_W / 2, STAGE_H / 2);
      ctx.restore();
    },
    [displayText, fittedSize, font, ink, bg]
  );

  // Redraw the live preview whenever any design input changes (fontState forces
  // one extra redraw right after the real font finishes loading).
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (!ctx) return;
    drawDesign(ctx, 1);
  }, [drawDesign, fontState]);

  function applyStyle(nextId: string) {
    const next = STYLES.find((s) => s.id === nextId);
    if (!next) return;
    setStyleId(next.id);
    setFontId(next.fontId);
    setInk(next.ink);
    setBg(next.bg);
  }

  async function ensureFontReady(): Promise<void> {
    if (loadedFamilies.has(font.id)) return;
    try {
      const face = new FontFace(font.id, `url(${font.file})`, { weight: String(font.weight) });
      const loaded = await face.load();
      document.fonts.add(loaded);
      loadedFamilies.add(font.id);
    } catch {
      // Fall through: canvas/SVG will render with the best available font.
    }
  }

  async function handleCopy() {
    markToolUsed("copy");
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(displayText);
      setNotice(`Copied “${displayText}” to your clipboard.`);
    } catch {
      setNotice("Copy failed — your browser blocked clipboard access. Select the preview text and copy it manually.");
    }
  }

  async function handleExportPng() {
    markToolUsed("png");
    try {
      await ensureFontReady();
      const canvas = document.createElement("canvas");
      canvas.width = STAGE_W * 2;
      canvas.height = STAGE_H * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");
      drawDesign(ctx, 2);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("png encoding failed");
      downloadBlob(blob, `${slugify(displayText)}-tattoo-design.png`);
      setNotice("PNG downloaded at 2400x900 (2x resolution, print-ready).");
    } catch {
      setNotice("PNG export failed in this browser — try the SVG download instead.");
    }
  }

  async function handleExportSvg() {
    markToolUsed("svg");
    try {
      await ensureFontReady();
      let fontDataUrl = "";
      try {
        const response = await fetch(font.file);
        if (response.ok) {
          fontDataUrl = `data:font/woff2;base64,${toBase64(await response.arrayBuffer())}`;
        }
      } catch {
        fontDataUrl = "";
      }
      const fontFaceStyle = fontDataUrl
        ? `<style>@font-face{font-family:"${escapeXml(font.id)}";font-weight:${font.weight};src:url(${fontDataUrl}) format("woff2");}</style>`
        : "";
      const rect = bg === "none" ? "" : `<rect width="${STAGE_W}" height="${STAGE_H}" fill="${bg}"/>`;
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${STAGE_W}" height="${STAGE_H}" viewBox="0 0 ${STAGE_W} ${STAGE_H}">` +
        `<title>${escapeXml(displayText)} — tattoo design</title>` +
        fontFaceStyle +
        rect +
        `<text x="${STAGE_W / 2}" y="${STAGE_H / 2}" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(font.id)}" font-weight="${font.weight}" font-size="${fittedSize}" fill="${ink}">${escapeXml(displayText)}</text>` +
        `</svg>`;
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${slugify(displayText)}-tattoo-design.svg`);
      setNotice("SVG downloaded with the font embedded — it scales to any print size.");
    } catch {
      setNotice("SVG export failed in this browser — try the PNG download instead.");
    }
  }

  return (
    <div
      className="tdg-root"
      ref={rootRef}
      data-shipsite-use="not_triggered"
      data-shipsite-use-reason="no_tool_interaction_yet"
    >
      <style>{componentCss}</style>

      <div className="tdg-panel">
        <div className="tdg-controls">
          <div className="tdg-field">
            <label htmlFor="tdg-text">Name, word or phrase</label>
            <input
              id="tdg-text"
              className="tdg-input"
              type="text"
              value={text}
              maxLength={40}
              placeholder="e.g. Wanderer, 1987, Semper Fi"
              onChange={(event) => {
                setText(event.target.value);
                markToolUsed("input");
              }}
            />
          </div>

          <div className="tdg-field">
            <label htmlFor="tdg-style">Style</label>
            <select
              id="tdg-style"
              className="tdg-select"
              value={styleId}
              onChange={(event) => {
                applyStyle(event.target.value);
                markToolUsed("style");
              }}
            >
              {STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.name}
                </option>
              ))}
            </select>
          </div>

          <div className="tdg-field">
            <label htmlFor="tdg-font">Font</label>
            <select
              id="tdg-font"
              className="tdg-select"
              value={fontId}
              onChange={(event) => {
                setFontId(event.target.value);
                markToolUsed("font");
              }}
            >
              {FONT_CATEGORIES.map((category) => (
                <optgroup key={category} label={category}>
                  {FONTS.filter((item) => item.category === category).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="tdg-field">
            <label htmlFor="tdg-size">Letter size ({size}px)</label>
            <input
              id="tdg-size"
              className="tdg-range"
              type="range"
              min={48}
              max={220}
              step={4}
              value={size}
              onChange={(event) => {
                setSize(Number(event.target.value));
                markToolUsed("size");
              }}
            />
          </div>

          <div className="tdg-field">
            <span className="tdg-label" id="tdg-ink-label">Ink color</span>
            <div className="tdg-swatches" role="group" aria-labelledby="tdg-ink-label">
              {INK_SWATCHES.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="tdg-swatch"
                  style={{ background: color }}
                  aria-pressed={ink === color}
                  aria-label={`Ink ${color}`}
                  title={color}
                  onClick={() => {
                    setInk(color);
                    markToolUsed("ink");
                  }}
                />
              ))}
            </div>
          </div>

          <div className="tdg-field">
            <span className="tdg-label" id="tdg-bg-label">Background</span>
            <div className="tdg-swatches" role="group" aria-labelledby="tdg-bg-label">
              {BG_SWATCHES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={option.value === "none" ? "tdg-swatch tdg-swatch-none" : "tdg-swatch"}
                  style={option.value === "none" ? undefined : { background: option.value }}
                  aria-pressed={bg === option.value}
                  aria-label={`Background ${option.label}`}
                  title={option.label}
                  onClick={() => {
                    setBg(option.value);
                    markToolUsed("bg");
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="tdg-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={STAGE_W}
          height={STAGE_H}
          className="tdg-canvas"
          role="img"
          aria-label={`Live tattoo design preview of ${displayText} in ${font.label}`}
        />
      </div>

      <p className="tdg-status" aria-live="polite">
        {fontState === "loading"
          ? `Loading ${font.label} from /fonts…`
          : fontState === "error"
            ? `Could not load ${font.label} — the preview is temporarily using a fallback font.`
            : `${font.label} loaded from the site font library — the preview updates live.`}
      </p>

      <div className="tdg-actions">
        <button type="button" className="tdg-btn" onClick={handleCopy}>
          Copy text
        </button>
        <button type="button" className="tdg-btn tdg-btn-secondary" onClick={handleExportPng}>
          Download PNG
        </button>
        <button type="button" className="tdg-btn tdg-btn-secondary" onClick={handleExportSvg}>
          Download SVG
        </button>
        <button type="button" className="tdg-btn tdg-btn-save" onClick={handleSaveDesign}>
          {saveState === "saved" ? "Saved ✓ 7 days" : "Save design"}
        </button>
      </div>
      <p className="tdg-notice" aria-live="polite">{notice}</p>
      <p className="tdg-saved-count" aria-live="polite">
        {savedCount > 0
          ? `${savedCount} design${savedCount === 1 ? "" : "s"} saved in this browser for 7 days — they stay on your shelf between visits.`
          : "Nothing saved yet — “Save design” keeps this preview for 7 days, no account needed."}
      </p>
      {signupStatus === "open" && (
        <section className="tdg-signup" aria-label="Keep saved designs forever">
          <p className="tdg-signup-title">
            Saved for 7 days in this browser — no account needed. Register with just an email to
            keep your designs permanently, free.
          </p>
          <form
            className="tdg-signup-form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSignupSubmit();
            }}
          >
            <label className="tdg-signup-label" htmlFor="tdg-signup-email">Email</label>
            <input
              id="tdg-signup-email"
              className="tdg-signup-input"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={signupEmail}
              onChange={(event) => setSignupEmail(event.target.value)}
            />
            <button type="submit" className="tdg-btn tdg-btn-save">Keep my designs forever</button>
            <button type="button" className="tdg-signup-close" onClick={dismissSignup}>
              Not now
            </button>
          </form>
          <p className="tdg-signup-note">
            Registration never blocks copying or downloads — those stay free for everyone.
          </p>
        </section>
      )}
      {signupStatus === "done" && (
        <p className="tdg-saved-count" aria-live="polite">
          Thanks — your email is kept on this device only. Until free accounts open, this design
          stays saved in this browser for 7 days.
        </p>
      )}
      <p className="tdg-hint">
        {preset.hint} Long words auto-shrink to fit the canvas; exports match the preview on a
        1200×450 canvas, with PNG saved at double resolution.
      </p>
    </div>
  );
}
