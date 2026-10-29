// runic-map.js — Latin → rune letter mapping tables (R15 viking page).
// 墨引 moyin-culture-cluster-seo-v1 §4.1 判据: rune↔拉丁是确定性字符映射（转写），
// 非语义翻译。边界：字母换字母可以做，语言换语言不做。
// All codepoints verified present in Noto Sans Runic cmap (build-evidence/r15-runic-maps.json).

export const ELDER_FUTHARK = {
  a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ',
  i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', o: 'ᛟ', p: 'ᛈ',
  q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚠ', w: 'ᚹ', x: 'ᛪ',
  y: 'ᛃ', z: 'ᛉ',
  th: 'ᚦ', ng: 'ᛜ', ae: 'ᚨ', oe: 'ᛟ', ei: 'ᛁ',
};

export const YOUNGER_LONGBRANCH = {
  a: 'ᚬ', b: 'ᛒ', c: 'ᚴ', d: 'ᛑ', e: 'ᛁ', f: 'ᚠ', g: 'ᚴ', h: 'ᚼ',
  i: 'ᛁ', j: 'ᛁ', k: 'ᚴ', l: 'ᛚ', m: 'ᛘ', n: 'ᚾ', o: 'ᚢ', p: 'ᛒ',
  q: 'ᚴ', r: 'ᚱ', s: 'ᛋ', t: 'ᛏ', u: 'ᚢ', v: 'ᚠ', w: 'ᚹ', x: 'ᛪ',
  y: 'ᛁ', z: 'ᛋ',
  th: 'ᚦ', ng: 'ᛝ', ae: 'ᚬ', oe: 'ᚢ', ei: 'ᛁ',
};

export const YOUNGER_SHORTTWIG = {
  a: 'ᛆ', b: 'ᛓ', c: 'ᚴ', d: 'ᛑ', e: 'ᛁ', f: 'ᚠ', g: 'ᚴ', h: 'ᚽ',
  i: 'ᛁ', j: 'ᛁ', k: 'ᚴ', l: 'ᛧ', m: 'ᛙ', n: 'ᚿ', o: 'ᚢ', p: 'ᛓ',
  q: 'ᚴ', r: 'ᚱ', s: 'ᛌ', t: 'ᛐ', u: 'ᚢ', v: 'ᚠ', w: 'ᚹ', x: 'ᛪ',
  y: 'ᛁ', z: 'ᛋ',
  th: 'ᚦ', ng: 'ᛝ', ae: 'ᛆ', oe: 'ᚢ', ei: 'ᛁ',
};

export const DOTTED = {
  a: 'ᚬ', b: 'ᛓ', c: 'ᚴ', d: 'ᛑ', e: 'ᛁ', f: 'ᚠ', g: 'ᚵ', h: 'ᚼ',
  i: 'ᛁ', j: 'ᛁ', k: 'ᚴ', l: 'ᛚ', m: 'ᛘ', n: 'ᚿ', o: 'ᚢ', p: 'ᛔ',
  q: 'ᚴ', r: 'ᚱ', s: 'ᛋ', t: 'ᛐ', u: 'ᚢ', v: 'ᚠ', w: 'ᚹ', x: 'ᛪ',
  y: 'ᛁ', z: 'ᛋ',
  th: 'ᚦ', ng: 'ᛝ', ae: 'ᚬ', oe: 'ᚢ', ei: 'ᛁ',
};

// mapName per viking card cat (cards declare data-cat; tool.js picks the map)
export const RUNE_MAPS = {
  'elder-futhark': ELDER_FUTHARK,
  'younger-futhark': YOUNGER_LONGBRANCH,
  'longbranch': YOUNGER_LONGBRANCH,
  'shorttwig': YOUNGER_SHORTTWIG,
  'dotted': DOTTED,
  'stave': YOUNGER_LONGBRANCH,   // stave-style: long-branch base forms (display variant)
};

// Elder Futhark mapping table rows for the public HTML table (GEO 表格, moyin §4.2 大纲 3)
export const ELDER_TABLE = [
  ['F', 'ᚠ', 'fehu'], ['U', 'ᚢ', 'uruz'], ['TH', 'ᚦ', 'thurisaz'], ['A', 'ᚨ', 'ansuz'],
  ['R', 'ᚱ', 'raido'], ['K/C', 'ᚲ', 'kaunan'], ['G', 'ᚷ', 'gebo'], ['W', 'ᚹ', 'wunjo'],
  ['H', 'ᚺ', 'hagalaz'], ['N', 'ᚾ', 'naudiz'], ['I', 'ᛁ', 'isaz'], ['J', 'ᛃ', 'jera'],
  ['EI', 'ᛇ', 'eihwaz'], ['P', 'ᛈ', 'perthro'], ['Z', 'ᛉ', 'algiz'], ['S', 'ᛊ', 'sowilo'],
  ['T', 'ᛏ', 'tiwaz'], ['B', 'ᛒ', 'berkanan'], ['E', 'ᛖ', 'ehwaz'], ['M', 'ᛗ', 'mannaz'],
  ['L', 'ᛚ', 'laukaz'], ['NG', 'ᛜ', 'ingwaz'], ['D', 'ᛞ', 'dagaz'], ['O', 'ᛟ', 'othala'],
];

// convert a Latin word to runes using a map (digraphs first). Uppercase-insensitive.
// Non-letters pass through unchanged (digits/punct stay Latin — runes have no digits).
export function toRunes(text, map) {
  const t = (text || '').toLowerCase();
  let out = '';
  let i = 0;
  outer: while (i < t.length) {
    // longest digraph match first (th/ng/ae/oe/ei)
    for (const d of ['th', 'ng', 'ae', 'oe', 'ei']) {
      if (t.startsWith(d, i) && map[d]) { out += map[d]; i += 2; continue outer; }
    }
    const ch = t[i];
    if (map[ch]) out += map[ch];
    else out += ch;
    i++;
  }
  return out;
}
