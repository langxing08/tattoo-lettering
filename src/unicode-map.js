// unicode-map.js — Unicode style maps for the copy-and-paste page (single source).
// Used by BOTH the SSG build (server-rendered .cprow text) and the browser (cp.js),
// so the SSR markup and the live-typing output can never drift.
//
// Each style is a Mathematical Alphanumeric Symbol block: A..Z / a..z (0..9 where the
// block has digits) are contiguous offsets from a verified anchor. Reserved holes in
// Script/Fraktur/Italic are filled with their canonical Letterlike Symbols equivalents.
// Anchots/hole fills verified against Python unicodedata (Unicode 15) — evidence:
// build-evidence/r96-unicode-anchors.txt. No font/网络 dependency: output is plain text.
export const CP_STYLES = {
  boldScript:     { upper: 0x1D4D0, lower: 0x1D4EA },                       // 𝓜𝓪𝓻𝓲𝓪
  boldFraktur:    { upper: 0x1D56C, lower: 0x1D586 },                       // 𝕸𝖆𝖗𝖎𝖆
  fraktur:        { upper: 0x1D504, lower: 0x1D51E, fills: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 } }, // 𝔐𝔞𝔯𝔦𝔞
  script:         { upper: 0x1D49C, lower: 0x1D4B6, fills: { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134, h: 0x210E } }, // ℳ𝒶𝓇𝒾𝒶
  boldItalic:     { upper: 0x1D468, lower: 0x1D482 },                       // 𝑴𝒂𝒓𝒊𝒂
  italic:         { upper: 0x1D434, lower: 0x1D44E, fills: { h: 0x210E } }, // 𝑀𝑎𝑟𝑖𝑎
  bold:           { upper: 0x1D400, lower: 0x1D41A, digits: 0x1D7CE },      // 𝐌𝐚𝐫𝐢𝐚
  sansBoldItalic: { upper: 0x1D63C, lower: 0x1D656, digits: 0x1D7EC },      // 𝘽𝙖𝙧𝙞𝙖
};

export function mapChar(style, ch) {
  const s = CP_STYLES[style];
  if (!s) return ch;
  if (s.fills && Object.prototype.hasOwnProperty.call(s.fills, ch)) return String.fromCodePoint(s.fills[ch]);
  if (ch >= 'A' && ch <= 'Z') return String.fromCodePoint(s.upper + ch.charCodeAt(0) - 65);
  if (ch >= 'a' && ch <= 'z') return String.fromCodePoint(s.lower + ch.charCodeAt(0) - 97);
  if (s.digits && ch >= '0' && ch <= '9') return String.fromCodePoint(s.digits + ch.charCodeAt(0) - 48);
  if (ch === "'" || ch === '`') return '\u2019';   // typographic apostrophe
  if (ch === '"') return '\u201D';
  if (ch === '-') return '\u2013';
  return ch; // spaces, punctuation, and any other character pass through unchanged
}

export function unicodeStyle(style, text) {
  return String(text == null ? '' : text).split('').map(ch => mapChar(style, ch)).join('');
}
