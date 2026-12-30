"use client";

// app/aesthetic-bio-maker/page.tsx — Change 增长·12-31, task: /aesthetic-bio-maker.
// Pure-frontend aesthetic bio maker: bio template library (Instagram / Discord /
// TikTok / Roblox) + Unicode font styles + divider & flourish symbols + live
// preview + one-click copy. Zero API calls, zero keys, zero storage — every
// mapping runs in the browser, using the same verified Mathematical Alphanumeric
// block anchors as src/unicode-map.js (tables declared inline so this page is
// standalone). A client component cannot export the Next.js metadata object, so
// the canonical URL ships as the self-referencing <link> rendered first below
// (React hoists it into <head>). Fonts: system stack only — no
// fonts.googleapis.com request, matching the site-wide runtime-request ban.

import { useMemo, useState } from "react";

const CANONICAL_URL = "https://tattooletter.site/aesthetic-bio-maker";

// Newline joiner for multi-line bios (avoids escape literals in this source file).
const NL = String.fromCharCode(10);

// ---------- ② Unicode font styles ----------
// Block styles map A..Z / a..z as contiguous offsets from a verified anchor;
// reserved holes are filled with their canonical Letterlike equivalents and
// digits ship only where the Unicode block actually has them (same evidence
// base as src/unicode-map.js).
type FontStyle = {
  id: string;
  label: string;
  upper?: number;
  lower?: number;
  digits?: number;
  fills?: Record<string, number>;
  small?: Record<string, string>;
  spaced?: boolean;
};

const SMALL_CAPS: Record<string, string> = {
  a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ꜰ", g: "ɢ", h: "ʜ", i: "ɪ",
  j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ꞯ", r: "ʀ",
  s: "ꜱ", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ",
};

const FONT_STYLES: FontStyle[] = [
  { id: "boldScript", label: "Bold script", upper: 0x1D4D0, lower: 0x1D4EA },
  { id: "script", label: "Script", upper: 0x1D49C, lower: 0x1D4B6, fills: { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134 } },
  { id: "fraktur", label: "Fraktur", upper: 0x1D504, lower: 0x1D51E, fills: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 } },
  { id: "boldFraktur", label: "Bold fraktur", upper: 0x1D56C, lower: 0x1D586 },
  { id: "bold", label: "Bold serif", upper: 0x1D400, lower: 0x1D41A, digits: 0x1D7CE },
  { id: "italic", label: "Italic", upper: 0x1D434, lower: 0x1D44E, fills: { h: 0x210E } },
  { id: "boldItalic", label: "Bold italic", upper: 0x1D468, lower: 0x1D482 },
  { id: "sansBold", label: "Bold sans", upper: 0x1D5D4, lower: 0x1D5EE, digits: 0x1D7EC },
  { id: "sansBoldItalic", label: "Bold italic sans", upper: 0x1D63C, lower: 0x1D656, digits: 0x1D7EC },
  { id: "monospace", label: "Monospace", upper: 0x1D670, lower: 0x1D68A, digits: 0x1D7F6 },
  { id: "doubleStruck", label: "Outline", upper: 0x1D538, lower: 0x1D552, digits: 0x1D7D8, fills: { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A, R: 0x211D, Z: 0x2124 } },
  { id: "fullwidth", label: "Vaporwave fullwidth", upper: 0xFF21, lower: 0xFF41, digits: 0xFF10 },
  { id: "smallCaps", label: "Small caps", small: SMALL_CAPS },
  { id: "spaced", label: "A e s t h e t i c (spaced)", spaced: true },
];

function mapChar(style: FontStyle, ch: string): string {
  if (style.small && style.small[ch]) return style.small[ch];
  if (style.fills && style.fills[ch] !== undefined) return String.fromCodePoint(style.fills[ch]);
  if (style.upper !== undefined && ch >= "A" && ch <= "Z") return String.fromCodePoint(style.upper + ch.charCodeAt(0) - 65);
  if (style.lower !== undefined && ch >= "a" && ch <= "z") return String.fromCodePoint(style.lower + ch.charCodeAt(0) - 97);
  if (style.digits !== undefined && ch >= "0" && ch <= "9") return String.fromCodePoint(style.digits + ch.charCodeAt(0) - 48);
  if (ch === "'" || ch === "`") return "’";
  if (ch === '"') return "”";
  if (ch === "-") return "–";
  return ch;
}

function styleText(styleId: string, text: string): string {
  const style = FONT_STYLES.find((f) => f.id === styleId) ?? FONT_STYLES[0];
  const src = String(text);
  if (style.spaced) {
    return src.split("").map((ch) => (ch === " " ? " " : mapChar(style, ch))).join(" ");
  }
  return src.split("").map((ch) => mapChar(style, ch)).join("");
}

// ---------- ① bio template library ----------
type Platform = "Instagram" | "Discord" | "TikTok" | "Roblox";

const PLATFORMS: Platform[] = ["Instagram", "Discord", "TikTok", "Roblox"];

// Public per-platform bio character caps (Instagram 150, Discord About Me 190,
// TikTok 80, Roblox About ~1000) — shown as an honest counter in the preview.
const PLATFORM_LIMITS: Record<Platform, number> = {
  Instagram: 150,
  Discord: 190,
  TikTok: 80,
  Roblox: 1000,
};

type BioTemplate = { id: string; platform: Platform; label: string; lines: string[] };

// {name} is the placeholder replaced with the styled name at preview time.
const TEMPLATES: BioTemplate[] = [
  { id: "ig-dreamy", platform: "Instagram", label: "Dreamy core", lines: ["✨ {name} ✨", "aesthetic vibes only", "📍 somewhere between dreams & playlists", "☾ now playing: lo-fi nights"] },
  { id: "ig-moon", platform: "Instagram", label: "Moon child", lines: ["꒰ {name} ꒱", "☾ moon child · soft grunge ⋆", "archive of moods", "💌 dm = open"] },
  { id: "ig-film", platform: "Instagram", label: "Film & slow living", lines: ["{name}", "⋆｡°✩ film photos · slow mornings ✩°｡⋆", "↓ everything i love, linked ↓"] },
  { id: "dc-night", platform: "Discord", label: "Night-owl gamer", lines: ["⌈ {name} ⌋", "┆ gaming till 3am ┆", "♪ lo-fi · synthwave · chillhop", "✦ ask me about my servers ✦"] },
  { id: "dc-collector", platform: "Discord", label: "Aesthetic collector", lines: ["『 {name} 』", "▸ night owl ▸ she/they", "⌁ aesthetic collector ⌁", "☁️ dreaming in 1080p"] },
  { id: "dc-cozy", platform: "Discord", label: "Cozy corner", lines: ["{name} · cozy corner", "🎧 music + games + ramen", "✧ vibes: immaculate ✧"] },
  { id: "tt-fyp", platform: "TikTok", label: "For the fyp", lines: ["💫 {name} 💫", "⤿ posting for the fyp ⤾", "♪ sound on, brain off"] },
  { id: "tt-archive", platform: "TikTok", label: "Aesthetic archive", lines: ["{name} ᵎᵎ", "✦ aesthetic archive ✦", "↳ outfits · rooms · playlists"] },
  { id: "tt-soft", platform: "TikTok", label: "Soft vibes", lines: ["˚₊· {name} ·₊˚", "✨ just vibes ✨", "🫶 new posts every friday"] },
  { id: "rb-builder", platform: "Roblox", label: "Builder", lines: ["⭐ {name} ⭐", "builder · obby speedrunner", "✦ friend requests: open ✦"] },
  { id: "rb-night", platform: "Roblox", label: "Night player", lines: ["『 {name} 』", "☾ playing every night", "🎮 building a tycoon rn"] },
  { id: "rb-trades", platform: "Roblox", label: "Fair player", lines: ["{name} ᐧ no scams ᐧ", "✧ trades: closed ✧", "🌸 add me, let's race"] },
];

// ---------- ③ decorative symbol library ----------
type SymbolGroup = { group: string; items: string[] };

const SYMBOL_GROUPS: SymbolGroup[] = [
  { group: "Dividers", items: ["────────────", "⋆⋅☆⋅⋆", "▄▀▄▀▄▀▄▀▄", "✦ ✦ ✦", "⸻⸻⸻", "彡 彡 彡"] },
  { group: "Flourish", items: ["✧･ﾟ: ✧･ﾟ:", "·͙⁺˚*•̩̩͙✩•̩̩͙*˚⁺‧͙", "¸,ø¤º°`°º¤ø,¸", "⋆｡˚ ☁︎ ˚｡⋆", "˖ ࣪ ⊹"] },
  { group: "Emoji", items: ["✨🌙", "🌸💖", "⭐☁️", "🦋💫", "🖤✨", "🌊🌕"] },
  { group: "Brackets", items: ["꒰  ꒱", "『 』", "⌈ ⌉", "❛ ❜", "⋆ ୨୧ ⋆"] },
];

// ---------- multi-platform examples (static content for crawlers) ----------
const PLATFORM_EXAMPLES: { platform: Platform; lines: string[]; tip: string }[] = [
  { platform: "Instagram", lines: ["✨ luna ✨", "☾ moon child · soft grunge", "📍 somewhere between dreams & playlists", "↓ new playlist every friday ↓"], tip: "Instagram caps bios at 150 characters — keep the divider line, drop a line if you go over." },
  { platform: "Discord", lines: ["⌈ luna ⌋", "┆ gaming till 3am ┆", "♪ lo-fi · synthwave · chillhop", "✦ ask me about my servers ✦"], tip: "Discord's About Me fits about 190 characters and shows next to your status." },
  { platform: "TikTok", lines: ["💫 luna 💫", "⤿ posting for the fyp ⤾", "♪ sound on, brain off"], tip: "TikTok bios stop at 80 characters — two short lines beat four long ones." },
  { platform: "Roblox", lines: ["⭐ luna ⭐", "builder · obby speedrunner", "✦ friend requests open ✦"], tip: "Roblox filters many styled letters — keep the styled name short and test it; symbols and emoji survive best." },
];

// ---------- FAQ (visible <details> block and FAQPage schema share one source) ----------
const FAQ_ITEMS: { q: string; a: string }[] = [
  { q: "Is it free?", a: "Yes — the aesthetic bio maker runs entirely in your browser. There is no sign-up, no watermark and nothing to pay; the copy button uses your device clipboard." },
  { q: "Do these fonts work on Instagram, Discord and TikTok?", a: "Instagram, Discord and TikTok accept these Unicode letters in bios and usernames. Roblox filters many styled letters, so test a short styled name there first — symbols and emoji usually survive." },
  { q: "Why do some letters show as empty boxes on my phone?", a: "Empty boxes mean the device viewing your bio is missing a glyph for that character. Every style here maps to real Unicode letters, but older system fonts may not draw all of them — switch styles until everything renders." },
  { q: "Do you store the name or bio I type?", a: "No. There is no account, no server call and no saved text — the preview is rendered locally and copying never touches a server." },
  { q: "How do the divider symbols work?", a: "Click any symbol once to add it as its own line at the end of the bio, click again to remove it. Dividers and flourishes sit best between lines; brackets look right around your name." },
  { q: "Can I use these fonts for a tattoo?", a: "These styles are tuned for bios and usernames, not ink. For tattoo ideas, preview real lettering fonts on the tattoo font generator page or study the cursive and handwriting style guides linked above." },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const BREADCRUMB_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://tattooletter.site/" },
    { "@type": "ListItem", position: 2, name: "Aesthetic Bio Maker", item: CANONICAL_URL },
  ],
};

// Scoped abm- prefixed styles so this page never collides with the shared site CSS.
const PAGE_CSS = `
.abm-wrap{max-width:900px;margin:0 auto;padding:20px 16px 72px;color:#171410;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.55}
.abm-crumb{font-size:13px;margin:0 0 14px;color:#5c554b}
.abm-crumb a{color:#8a2b2b}
.abm-h1{font-size:30px;line-height:1.15;margin:0 0 10px}
.abm-sub{margin:0 0 24px;color:#4c453c;font-size:15px}
.abm-sec{margin:0 0 32px}
.abm-sec h2{font-size:19px;margin:0 0 10px}
.abm-note{font-size:13.5px;color:#5c554b;margin:10px 0 0}
.abm-input{width:100%;max-width:420px;padding:10px 12px;font-size:16px;border:1.5px solid #b9ad9c;border-radius:8px;background:#fffdf8;color:#171410;box-sizing:border-box}
.abm-input:focus{outline:2px solid #8a2b2b;outline-offset:1px}
.abm-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.abm-tab{padding:8px 14px;border:1.5px solid #b9ad9c;background:#fffdf8;border-radius:999px;font-size:14px;cursor:pointer;color:#171410}
.abm-tab.on{background:#171410;color:#f6f1e7;border-color:#171410}
.abm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.abm-tpl{text-align:left;border:1.5px solid #b9ad9c;background:#fffdf8;border-radius:10px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:6px;color:#171410;font:inherit}
.abm-tpl.on{border-color:#8a2b2b;box-shadow:0 0 0 2px rgba(138,43,43,0.25)}
.abm-tpl.static{cursor:default}
.abm-tpl-label{font-size:11.5px;letter-spacing:0.05em;text-transform:uppercase;color:#8a2b2b}
.abm-tpl-body{white-space:pre-wrap;font-size:14px;overflow-wrap:anywhere}
.abm-tip{font-size:12.5px;color:#5c554b}
.abm-styles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.abm-style{border:1.5px solid #b9ad9c;background:#fffdf8;border-radius:10px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:4px;color:#171410;font:inherit;text-align:left}
.abm-style.on{border-color:#8a2b2b;box-shadow:0 0 0 2px rgba(138,43,43,0.25)}
.abm-style-sample{font-size:18px;overflow-wrap:anywhere;min-height:24px}
.abm-style-label{font-size:12px;color:#5c554b}
.abm-symrow{display:flex;gap:10px;align-items:flex-start;margin:0 0 8px;flex-wrap:wrap}
.abm-symgroup{font-size:11.5px;letter-spacing:0.05em;text-transform:uppercase;color:#8a2b2b;min-width:80px;padding-top:8px}
.abm-syms{display:flex;gap:6px;flex-wrap:wrap}
.abm-sym{border:1.5px solid #b9ad9c;background:#fffdf8;border-radius:8px;padding:7px 10px;font-size:14px;cursor:pointer;color:#171410}
.abm-sym.on{background:#171410;color:#f6f1e7;border-color:#171410}
.abm-preview-meta{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:#5c554b;margin:0 0 8px}
.abm-over{color:#a02c2c;font-weight:600}
.abm-preview{white-space:pre-wrap;border:1.5px dashed #b9ad9c;background:#fffdf8;border-radius:12px;padding:16px;min-height:120px;font-size:16px;overflow-wrap:anywhere}
.abm-actions{display:flex;gap:10px;margin:12px 0 0;flex-wrap:wrap}
.abm-copy{padding:11px 22px;border-radius:999px;border:none;background:#8a2b2b;color:#fff8ee;font-size:15px;cursor:pointer}
.abm-copy.secondary{background:transparent;color:#171410;border:1.5px solid #b9ad9c}
.abm-copy.copied{background:#2e6b3f}
.abm-faq details{border:1.5px solid #d8cdbd;border-radius:10px;background:#fffdf8;margin:0 0 8px;padding:10px 14px}
.abm-faq summary{cursor:pointer;font-weight:600;font-size:15px}
.abm-q{color:#8a2b2b;margin-right:8px}
.abm-a{margin:8px 0 0;font-size:14px;color:#4c453c}
@media (max-width:640px){.abm-h1{font-size:24px}.abm-symgroup{min-width:100%;padding-top:0}}
`;

export default function AestheticBioMakerPage() {
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("Instagram");
  const [templateId, setTemplateId] = useState("ig-dreamy");
  const [styleId, setStyleId] = useState("boldScript");
  const [picked, setPicked] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const rawName = name.trim();
  const displayName = rawName.length > 0 ? rawName : "your name";
  const sampleSource = rawName.length > 0 ? rawName : "Aesthetic";
  const sampleShort = sampleSource.length > 14 ? sampleSource.slice(0, 14) + "…" : sampleSource;

  const styledName = useMemo(() => styleText(styleId, displayName), [styleId, displayName]);

  const composedBio = useMemo(() => {
    const tpl = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];
    const lines = tpl.lines.map((line) => line.split("{name}").join(styledName));
    return picked.length > 0 ? lines.concat(picked).join(NL) : lines.join(NL);
  }, [templateId, styledName, picked]);

  const charCount = useMemo(() => [...composedBio].length, [composedBio]);
  const limit = PLATFORM_LIMITS[platform];
  const overLimit = charCount > limit;

  function pickPlatform(p: Platform) {
    setPlatform(p);
    const first = TEMPLATES.find((t) => t.platform === p);
    if (first) setTemplateId(first.id);
  }

  function toggleSymbol(sym: string) {
    setPicked((cur) => (cur.includes(sym) ? cur.filter((x) => x !== sym) : cur.concat([sym])));
  }

  function resetAll() {
    setName("");
    setPicked([]);
    setCopied(false);
  }

  async function copyBio() {
    try {
      await navigator.clipboard.writeText(composedBio);
      setCopied(true);
    } catch {
      // Clipboard API unavailable (older browser / non-secure context): fall back
      // to a hidden textarea + execCommand, the same plain-text approach as cp.js.
      const ta = document.createElement("textarea");
      ta.value = composedBio;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } catch {
        setCopied(false);
      }
      document.body.removeChild(ta);
    }
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <title>Aesthetic Bio Maker — Free Bio Templates, Fancy Fonts &amp; Symbols</title>
      <meta name="description" content="Build an aesthetic bio for Instagram, Discord, TikTok or Roblox: templates, fancy Unicode fonts and divider symbols with a live preview and one-click copy. Runs fully in your browser." />
      <link rel="canonical" href={CANONICAL_URL} />
      <style>{PAGE_CSS}</style>
      <main className="abm-wrap">
        <p className="abm-crumb"><a href="/">Home</a> → Aesthetic Bio Maker</p>
        <h1 className="abm-h1">Aesthetic Bio Maker</h1>
        <p className="abm-sub">
          Free aesthetic bio templates, fancy Unicode fonts and divider symbols for
          Instagram, Discord, TikTok and Roblox. Type a name, pick a template and a
          font style, add symbols, then copy the finished bio — everything renders
          in your browser and nothing is stored or sent anywhere.
        </p>

        <section className="abm-sec" id="abm-name">
          <h2>Your name or nickname</h2>
          <input
            className="abm-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Luna"
            maxLength={40}
            aria-label="Your name or nickname"
          />
        </section>

        <section className="abm-sec" id="abm-templates">
          <h2>1 · Pick a bio template</h2>
          <div className="abm-tabs" role="group" aria-label="Choose a platform">
            {PLATFORMS.map((p) => (
              <button key={p} type="button" className={p === platform ? "abm-tab on" : "abm-tab"} aria-pressed={p === platform} onClick={() => pickPlatform(p)}>
                {p}
              </button>
            ))}
          </div>
          <div className="abm-grid">
            {TEMPLATES.filter((t) => t.platform === platform).map((t) => (
              <button key={t.id} type="button" className={t.id === templateId ? "abm-tpl on" : "abm-tpl"} aria-pressed={t.id === templateId} onClick={() => setTemplateId(t.id)}>
                <span className="abm-tpl-label">{t.platform} · {t.label}</span>
                <span className="abm-tpl-body">{t.lines.map((line) => line.split("{name}").join(displayName)).join(NL)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="abm-sec" id="abm-fonts">
          <h2>2 · Pick a font style for your name</h2>
          <div className="abm-styles">
            {FONT_STYLES.map((s) => (
              <button key={s.id} type="button" className={s.id === styleId ? "abm-style on" : "abm-style"} aria-pressed={s.id === styleId} onClick={() => setStyleId(s.id)}>
                <span className="abm-style-sample">{styleText(s.id, sampleShort)}</span>
                <span className="abm-style-label">{s.label}</span>
              </button>
            ))}
          </div>
          <p className="abm-note">The style applies to your name inside the template — template symbols and emoji stay readable on purpose, so the bio survives the font filters of every platform.</p>
        </section>

        <section className="abm-sec" id="abm-symbols">
          <h2>3 · Add divider &amp; flourish symbols</h2>
          {SYMBOL_GROUPS.map((g) => (
            <div key={g.group} className="abm-symrow">
              <span className="abm-symgroup">{g.group}</span>
              <div className="abm-syms">
                {g.items.map((sym) => (
                  <button key={sym} type="button" className={picked.includes(sym) ? "abm-sym on" : "abm-sym"} aria-pressed={picked.includes(sym)} onClick={() => toggleSymbol(sym)}>
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="abm-note">Click a symbol to add it as its own line at the end of the bio; click again to remove it.</p>
        </section>

        <section className="abm-sec" id="abm-preview">
          <h2>4 · Preview &amp; copy your bio</h2>
          <p className="abm-preview-meta">
            <span>{platform} bio · {charCount}/{limit} characters</span>
            {overLimit ? <span className="abm-over">over the {platform} limit — cut a line or a symbol</span> : null}
          </p>
          <div className="abm-preview" aria-live="polite">{composedBio}</div>
          <div className="abm-actions">
            <button type="button" className={copied ? "abm-copy copied" : "abm-copy"} onClick={copyBio}>{copied ? "Copied ✓" : "Copy bio"}</button>
            <button type="button" className="abm-copy secondary" onClick={resetAll}>Reset</button>
          </div>
          <p className="abm-note">Copy grabs the preview text exactly as shown — paste it straight into your {platform} profile. The whole tool is pure frontend: zero external API calls.</p>
        </section>

        <section className="abm-sec" id="abm-examples">
          <h2>Aesthetic bio examples for every platform</h2>
          <div className="abm-grid">
            {PLATFORM_EXAMPLES.map((ex) => (
              <div key={ex.platform} className="abm-tpl static">
                <span className="abm-tpl-label">{ex.platform} example · limit {PLATFORM_LIMITS[ex.platform]} characters</span>
                <span className="abm-tpl-body">{ex.lines.join(NL)}</span>
                <span className="abm-tip">{ex.tip}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="abm-sec" id="abm-related">
          <h2>More aesthetic fonts &amp; tattoo lettering styles</h2>
          <p className="abm-note">
            Turn the same fancy letters into ink ideas: preview real lettering fonts on the{" "}
            <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>, then study real
            styles in the <a href="/cursive-tattoo-lettering/">cursive tattoo lettering</a> and{" "}
            <a href="/handwriting-tattoo-lettering/">handwriting tattoo lettering</a> guides,
            or compare every family on the{" "}
            <a href="/lettering-styles/">tattoo lettering styles</a> and{" "}
            <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a> pages.
          </p>
        </section>

        <section className="abm-sec abm-faq" id="abm-faq">
          <h2>Frequently asked questions</h2>
          {FAQ_ITEMS.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary><span className="abm-q">Q{i + 1}</span>{f.q}</summary>
              <div className="abm-a">{f.a}</div>
            </details>
          ))}
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_SCHEMA) }} />
    </>
  );
}
