// r25.js — R25a meaning-cluster content source of truth (t_933178ec, 墨杰).
// 真源: moyin-r25-meaning-outlines-v1.md (结构/锚点/内链合同 §5) +
// mobi-r25-meaning-copy-v1.md (R25b 冻结全文文案 §1–§4, 2026-10-23 逐字合并).
// 文案状态: ✅ R25b 冻结文案已逐字合入（墨杰合并，替换先前的占位稿）。
//
// 安全红线（大纲 §0.1 / mobi §0，R25b 自检已过、verify.mjs 构建后再验）:
//  - RUNE_PAGE.safety 为纯文字：零字形、零码位、零「形如」描述；变体仅文字名。
//  - ADL 指向统一为 https://www.adl.org/（冻结文案口径）。
//  - 口径 = need context / more reliable approach / safer，无 ban/never ink 断言。
//
// Sections/FAQ 为 authored HTML-safe strings（r162 先例）: 内链 + ADL 外链原样注入;
// 纯文本字段仍走 escProse（escProse 白名单已放行 ADL 单一外链）。

import { FAQ_FULL } from './content.js';
const SHARED_FREE = [FAQ_FULL[0].q, FAQ_FULL[0].a]; // site-wide wording (mobi §1.8/§2.6 共享题)
const ADL = 'https://www.adl.org/';

// The 24 Elder Futhark runes in futhark order (mobi §1.3).
// `glyph` 必须与 src/runic-map.js ELDER_TABLE 一一对应（build 时断言）。
// `ctx: true` → 带 context note 小标链接 #rune-context（Sowilo/Tiwaz/Othala，
// Algiz 不带——大纲 §1.3 行 15）。`ctxText` 缺省用通用文案；Sowilo 用冻结专属句。
export const RUNES = [
  { name: 'Fehu',     latin: 'F',     glyph: 'ᚠ', anchor: 'fehu',     poem: 'Cattle — movable wealth; wealth as the wellspring.', modern: 'Abundance, prosperity, a new beginning.' },
  { name: 'Uruz',     latin: 'U',     glyph: 'ᚢ', anchor: 'uruz',     poem: 'The aurochs; the power of will.', modern: 'Strength, vitality, raw life-force.' },
  { name: 'Thurisaz', latin: 'Th',    glyph: 'ᚦ', anchor: 'thurisaz', poem: 'Giant or thorn; danger and hardship.', modern: 'Conflict, defense, a warning thorn.' },
  { name: 'Ansuz',    latin: 'A',     glyph: 'ᚨ', anchor: 'ansuz',    poem: 'The Æsir gods; prosperity and life-force, often linked to Odin.', modern: 'Communication, wisdom, messages.' },
  { name: 'Raidho',   latin: 'R',     glyph: 'ᚱ', anchor: 'raidho',   poem: 'Riding; motion, work, growth.', modern: 'Travel, journeys, life’s course.' },
  { name: 'Kaunan',   latin: 'K',     glyph: 'ᚲ', anchor: 'kaunan',   poem: 'The poems disagree — the Norwegian poem gives an ulcer (the pain of dying), the Anglo-Saxon poem a torch.', modern: 'Illumination, insight won through hardship.' },
  { name: 'Gebo',     latin: 'G',     glyph: 'ᚷ', anchor: 'gebo',     poem: 'The gift; generosity.', modern: 'Gifts, reciprocity, partnership.' },
  { name: 'Wunjo',    latin: 'W',     glyph: 'ᚹ', anchor: 'wunjo',    poem: 'Joy.', modern: 'Joy, harmony, wishes fulfilled.' },
  { name: 'Hagalaz',  latin: 'H',     glyph: 'ᚺ', anchor: 'hagalaz',  poem: 'Hail; destruction and chaos — yet hail melts into water that nourishes.', modern: 'Forces beyond control, upheaval, transformation.' },
  { name: 'Naudhiz',  latin: 'N',     glyph: 'ᚾ', anchor: 'naudhiz',  poem: 'Need; want and unmet wishes.', modern: 'Lack, survival, endurance and delay.' },
  { name: 'Isa',      latin: 'I',     glyph: 'ᛁ', anchor: 'isa',      poem: 'The poems are contradictory and obscure — academically, the meaning is unclear.', modern: 'Stillness, pause, ice.' },
  { name: 'Jera',     latin: 'J / Y', glyph: 'ᛃ', anchor: 'jera',     poem: 'The year; harvest and reward.', modern: 'Harvest, cycles, reward arriving in its season.' },
  { name: 'Eihwaz',   latin: 'Ï',     glyph: 'ᛇ', anchor: 'eihwaz',   poem: 'The yew tree; strength and stability.', modern: 'Resilience, protection, the link between life and death — yews were traditionally planted in graveyards.' },
  { name: 'Perthro',  latin: 'P',     glyph: 'ᛈ', anchor: 'perthro',  poem: 'Name and meaning both unknown; the “dice cup” reading is one hypothesis.', modern: 'Fate, chance, the unknown — purely a modern assignment.' },
  { name: 'Algiz',    latin: 'Z',     glyph: 'ᛉ', anchor: 'algiz',    poem: 'The poems disagree — elk and sedge are the two main readings.', modern: 'Protection, defense, the higher self.' },
  { name: 'Sowilo',   latin: 'S',     glyph: 'ᛊ', anchor: 'sowilo',   poem: 'The sun; success and comfort.', modern: 'Victory, energy, success.', ctx: true,
    ctxText: 'this letter has also been used as a standalone symbol in some modern contexts — see <a href="#rune-context">which runes need context</a>' },
  { name: 'Tiwaz',    latin: 'T',     glyph: 'ᛏ', anchor: 'tiwaz',    poem: 'Týr, the war god; victory and honor — the god who placed his hand in Fenrir’s mouth as the price of binding him.', modern: 'Victory, justice, sacrifice.', ctx: true },
  { name: 'Berkanan', latin: 'B',     glyph: 'ᛒ', anchor: 'berkanan', poem: 'The birch; fertility, growth, nourishment.', modern: 'Fertility, new life, family.' },
  { name: 'Ehwaz',    latin: 'E',     glyph: 'ᛖ', anchor: 'ehwaz',    poem: 'The horse; trust and partnership.', modern: 'Trust, loyalty, companionship.' },
  { name: 'Mannaz',   latin: 'M',     glyph: 'ᛗ', anchor: 'mannaz',   poem: 'Humankind; people who help each other.', modern: 'Relationships, community, the self among others.' },
  { name: 'Laguz',    latin: 'L',     glyph: 'ᛚ', anchor: 'laguz',    poem: 'Water; the formless, chaos, potential.', modern: 'Intuition, flow, the subconscious.' },
  { name: 'Ingwaz',   latin: 'Ng',    glyph: 'ᛜ', anchor: 'ingwaz',   poem: 'Ing, a god often linked to Freyr; gestation and potential realized.', modern: 'Gestation, potential made real, a new phase.' },
  { name: 'Othala',   latin: 'O',     glyph: 'ᛟ', anchor: 'othala',   poem: 'Hereditary property; inheritance, tradition, standing.', modern: 'Home, bloodline, ancestors, heritage.', ctx: true },
  { name: 'Dagaz',    latin: 'D',     glyph: 'ᛞ', anchor: 'dagaz',    poem: 'Day; hope and happiness.', modern: 'Dawn, breakthrough, transformation.' },
];

// ---- /rune-tattoo-meanings/ ----
// Title/Meta 来自大纲 §1（mobi 未重定义）；正文/CTA/FAQ = mobi §1 逐字。
export const RUNE_PAGE = {
  slug: 'rune-tattoo-meanings',
  title: 'Rune Tattoo Meanings – All 24 Elder Futhark Runes Explained',
  h1: 'Rune Tattoo Meanings',
  meta: 'Every Elder Futhark rune explained for tattoos — the rune-poem source, the modern meaning, and which runes need context before you ink them.',
  sub: 'Every rune with its poem source and its modern meaning — kept honestly apart.',
  intro: 'Rune tattoos use the Elder Futhark, the oldest runic alphabet: 24 letters, each with its own name and a meaning recorded in the medieval rune poems. On this page every rune gets two columns — the poem source and the modern meaning — because “Norse rune meanings” usually mixes the two. There is a short section on the few runes that need context today, and a guide to choosing yours.',
  // CTA 卡 ×2（mobi §1.1 引言后 + §1.9 页尾，同文案）
  cta: { h: 'Type your word in runes →', p: 'Spell your name or phrase in Elder Futhark and preview it at full size —', href: '/viking-tattoo-generator/', label: 'viking tattoo generator' },
  geo: 'Rune tattoos use letters of the Elder Futhark alphabet. Each rune is first a letter — and each also carries its own name and a meaning recorded in the medieval rune poems. Many popular rune meanings trace to nineteenth- and twentieth-century esoteric revivals, not Viking-age belief. Both readings are fine to tattoo; this page keeps them clearly separated.',
  disclosure: 'No single rune poem covers the full Elder Futhark. The three surviving poems — Norwegian, Icelandic, and Anglo-Saxon, all preserved in medieval manuscripts — record the Younger Futhark and the Anglo-Saxon futhorc traditions, not one Viking-age master text. The “poem source” column below is a scholarly reconstruction. We show it anyway, because knowing where a meaning comes from is what lets you choose one honestly.',
  safety: {
    h: 'Which runes need context before you tattoo them',
    frame: 'A rune’s historical meaning hasn’t changed. What changed is the twentieth century: several rune-like symbols were adopted by extremist movements, and that adoption changed how some bystanders read them. The letter itself is not the problem — the lone symbol, stripped of context, is what gets misread. The more reliable approach is a complete short inscription: a name, a word, a date, spelled out in full.',
    groupsLead: 'Two groups to know about before you choose a design:',
    classes: [
      '<strong>1. Variant forms listed in the ADL Hate Symbols Database.</strong> These are not standard Elder Futhark letters — they are altered or composite symbols, including the winged variant of Odal, the Sig rune, the Sonnenrad (also called the Black Sun), and the Wolfsangel. We deliberately do not show any of them on this page. Before settling on any single-symbol design, search its name in the <a href="' + ADL + '" rel="noopener">ADL Hate Symbols Database</a> — that database, not social media, is the reference. Germany also legally restricts public display of several of these symbols (published legal summaries say so; verify locally if it applies to you).',
      '<strong>2. Standard letterforms that need context.</strong> The ordinary alphabet forms of Othala, Sowilo, and Tiwaz appear in the table above and in countless ordinary tattoos. But each has also circulated as a standalone, enlarged symbol in extremist contexts — so in a full inscription the letter reads as a letter, while a lone enlarged form may be read as a statement. Two neighbors often mentioned in the same conversations, the Valknut and the triskele, are not runes at all — just Norse-adjacent motifs — and deserve the same context check.',
    ],
    close: 'The short version: the overwhelming majority of rune tattoos — names, dates, short inscriptions — involve none of this. Back to <a href="#futhark-meanings">the 24 runes</a>, or <a href="/viking-tattoo-generator/">preview your inscription</a>.',
  },
  bind: {
    h: 'Bind-runes: combining runes safely',
    p: 'A bind-rune stitches several runes into one design that shares strokes. Two very different things get called by that name:',
    items: [
      ['A compact monogram', 'your initials (say F and R) drawn sharing a stroke. The letters stay readable and each keeps its own meaning. This is the well-documented historical use.'],
      ['An invented sigil', 'runes chosen for their meanings and fused into a shape nobody can read. That practice is largely a modern esoteric tradition, not a Viking-age one; treat confident claims about what such a design “does” accordingly.'],
    ],
    close: 'One practical trap: fused strokes can accidentally spell a real word. Before you commit, read the two columns for every rune going in (above), then read the combination as a whole. For stave styles to start from, see the <a href="/viking-tattoo-generator/#bind-runes">bind-runes section of the viking generator</a>.',
  },
  versions: {
    h: 'Elder Futhark vs. Younger Futhark',
    p: 'The Elder Futhark is the early, 24-letter form of the runic alphabet. By the Viking Age itself, Old Norse speakers had simplified it into the 16-letter Younger Futhark — that is what was actually carved in Viking-age Scandinavia. So a strictly period “Viking” inscription would use 16 runes, while most modern rune tattoos, reference charts, this page, and our generator use the 24-letter Elder Futhark. Neither choice is wrong — just know which alphabet you are wearing, and say so if anyone asks.',
  },
  choosing: {
    h: 'How to choose runes for a tattoo',
    steps: [
      ['Pick the word, not the rune.', 'A name, a value, a date — full inscriptions read as lettering, which is also the more reliable register (see <a href="#rune-context">the context section</a>).'],
      ['Spell it letter by letter.', 'Use the letter mapping on the <a href="/viking-tattoo-generator/">viking tattoo generator</a> page — the same 24 runes documented above.'],
      ['Read both columns for every rune you will wear.', 'For strength, Uruz (raw vitality) and Tiwaz (victory, resolve) come up most; for family, Berkanan (growth, new life) and Othala (heritage, home) — examples, not rankings. The same 24 runes work for everyone; the for-him / for-her difference is really about scale and placement, not a different letter set. Whatever you pick, be able to explain both columns in your own words.'],
      ['Render at final size and bring it to your artist.', '<a href="/viking-tattoo-generator/">Preview your word in runes</a>, then check the minimum readable size for single runes on the <a href="/tattoo-size-chart/">tattoo size chart</a> before your appointment. If you want a gothic counterpart to your rune piece, the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> guide covers the blackletter styles that pair with runic work.'],
    ],
  },
  faq: [
    SHARED_FREE,
    ['Do rune tattoos have real meanings?',
      'Yes — in two layers. The rune poems are real medieval sources, and each rune’s letter and name go back to them. Many of the popular meanings — “protection”, “new beginnings” and so on — trace to nineteenth- and twentieth-century esoteric revivals rather than Viking-age belief. The table above keeps the two layers in separate columns, so you can choose which one you are wearing.'],
    ['Which runes need context before you tattoo them?',
      'Two groups: altered or composite symbols that hate-group databases list (the ADL Hate Symbols Database is the reference to search), and a few standard letters that read differently when worn as lone, enlarged symbols rather than as part of an inscription. The names and details are in the rune context section on this page — check there, and check ADL, before inking any single symbol.'],
    ['Which runes are popular for strength or family tattoos?',
      'For strength, Uruz (the aurochs — raw vitality) and Tiwaz (victory and resolve) come up most. For family, Berkanan (growth and new life) and Othala (heritage and home). Read both columns for each — poem source and modern meaning — and pick the one you can explain in a sentence.'],
    ['What’s the difference between Elder Futhark and Younger Futhark?',
      'Elder Futhark is the early 24-letter alphabet; Younger Futhark is the 16-letter form actually used during the Viking Age. Most modern rune tattoos and charts, this page and our generator included, use Elder Futhark. The full comparison is in the section above.'],
    ['Are rune tattoos disrespectful to Norse culture?',
      'We do not arbitrate that — but knowledge is where respect usually starts. The rune poems are medieval sources, and Norse paganism is a living path for some people today. This page separates the recorded sources from the modern additions precisely so you can wear a rune and explain what it means and where that meaning comes from. If a first-person view matters to you, ask people who practice. The same question travels across traditions: see our <a href="/celtic-tattoo-meanings/">Celtic tattoo meanings</a> page for its side of the respect question.'],
    ['How do I get my name written in runes?',
      'Type it into the <a href="/viking-tattoo-generator/">viking tattoo generator</a> — it maps your letters to the Elder Futhark set, then you preview, adjust, and download the rendering for your artist.'],
  ],
};

// ---- /celtic-tattoo-meanings/ ----
// Title/Meta 来自大纲 §2；正文/条目/FAQ = mobi §2 逐字。
export const CELTIC_PAGE = {
  slug: 'celtic-tattoo-meanings',
  title: 'Celtic Tattoo Meanings: Knots, Trinity, Tree of Life & More',
  h1: 'Celtic Tattoo Meanings',
  meta: 'What Celtic tattoo symbols mean — Celtic knot, trinity knot, tree of life, Claddagh and Dara knot, plus a respectful-wearing guide before you ink.',
  sub: 'Every Celtic tattoo symbol explained — tradition and modern revival kept honestly apart.',
  intro: 'Celtic tattoo symbolism clusters around two ideas: what endures and what connects. The endless knot, the triple spiral, the tree with roots mirroring branches — each design carries a traditional meaning, and most have gathered modern layers on top. Below, entry by entry, we keep the two apart, and close with a short guide to wearing these symbols respectfully.',
  // CTA 卡 ×2（mobi §2.1 引言尾 + §2.5 From meaning to ink 段，同文案）
  cta: { h: 'Meaning decided? Set it in Celtic lettering →', p: 'Put your chosen word or phrase in uncial and insular Celtic fonts —', href: '/celtic-tattoo-lettering/', label: 'Celtic tattoo lettering' },
  geo: 'A Celtic tattoo usually means permanence or connection: the endless knot stands for eternity and interconnection, the trinity knot for things that come in threes, the tree of life for growth and family roots, the Claddagh for love, loyalty, and friendship. Many of today’s meanings were added by modern revivals — each entry below separates tradition from later additions.',
  symbolsH2: 'Celtic tattoo symbols, one by one',
  symbols: [
    { h: 'Celtic knot', anchor: 'celtic-knot', p: 'A loop with no start and no end. That single structural fact carries the whole meaning: eternity, and the interconnection of things that hold together. Common variants — the quartered knot, linked circles within circles — keep the same core reading. Pairing note: the knot reads quietly, so it suits placement where the geometry can breathe (forearm, upper back) rather than tiny-scale spots.' },
    { h: 'Trinity knot / triquetra', anchor: 'trinity-knot', p: 'Three arcs interlocked, no breaks. The triple symbolism predates Christianity in Celtic art; the Christian Trinity association came later with the church, and today’s triple readings — past/present/future, mind/body/spirit, and others — are modern assignments layered on top (we mark them as such). Pairing note: the three-way reading makes it a natural choice for pieces about three people or three promises.' },
    { h: 'Tree of life / Crann Bethadh', anchor: 'tree-of-life', p: 'Roots and branches mirroring each other. In Celtic tradition the tree joins the worlds above and below; in tattoo use it most often means family lineage across generations, balanced growth, and deep roots. Pairing note: a strong family-tattoo anchor — names or birthdates can sit in the branches while the roots carry the surname.' },
    { h: 'Claddagh', anchor: 'claddagh', p: 'Hands, crown, heart: friendship, loyalty, love — in that visual order. The design comes from the Claddagh fishing village in Galway; the Richard Joyce origin story is a legend told about it, and we present it as one. On rings, which way the heart points traditionally signals relationship status — a detail some people fold into the tattoo’s placement, and others skip.' },
    { h: 'Dara knot', anchor: 'dara-knot', p: 'A knot styled on the oak’s root system. The oak carries the weight here: strength and wisdom in druidic tradition, roots that hold. One honest disclosure: the Dara knot is a modern stylized design — there is no single ancient fixed pattern for it, whatever a listing claims. Pairing note: a frequent strength-tattoo pick; choose a version whose root lines stay distinct at your planned size.' },
  ],
  secondaryH3: 'Three more symbols worth knowing',
  secondary: [
    { h: 'Shield knot', anchor: 'shield-knot', p: 'A protective lattice of interlinked loops, one of the older warding patterns in the tradition. Read as a shield against harm; suits protective pieces and dedication tattoos.' },
    { h: 'Triskele / triskelion', anchor: 'triskele', p: 'Three spirals in rotation: motion, cycles, progress. Its Neolithic source at Newgrange predates the Celts by millennia — an older symbol the tradition adopted, which is worth knowing before you call it “ancient Celtic”.' },
    { h: 'Celtic cross', anchor: 'celtic-cross', p: 'The ringed cross is a Christian-era Irish stone form and a heritage symbol of Ireland. Some continental variants have been adopted by far-right movements (see the <a href="' + ADL + '" rel="noopener">ADL Hate Symbols Database</a>); the traditional Irish form remains a cultural landmark.' },
  ],
  respectful: {
    h: 'How to wear Celtic symbols respectfully',
    lead: 'Three questions before you commit:',
    qs: [
      ['Can you explain the meaning in your own words?', 'If the explanation is “it looked good”, sit with it a little longer — a symbol you can’t narrate is a symbol you may end up explaining awkwardly.'],
      ['Do you know the source tradition?', 'Celtic culture is a living tradition, not a museum piece — Ireland, Scotland, and Brittany still use these symbols in daily and ceremonial life. Knowing whether your knot is a heritage form or a modern design (see the Dara knot disclosure above) is part of wearing it well.'],
      ['Are you clear on the variants with baggage?', 'A small number of forms have been appropriated by movements they don’t belong to — the Celtic cross note above is the one case on this page. When in doubt, check the <a href="' + ADL + '" rel="noopener">ADL Hate Symbols Database</a>.'],
    ],
    close: 'None of this is a prohibition — it is context, and context is what makes a symbol yours. The same logic applies across traditions: see our <a href="/rune-tattoo-meanings/">rune tattoo meanings</a> page for the Norse side of it.',
  },
  toInk: {
    h: 'From meaning to ink',
    p: 'Meaning settled? The last step is the words around it. Put your chosen word or phrase in uncial or insular Celtic lettering and preview it at full size — <a href="/celtic-tattoo-lettering/">Celtic tattoo lettering</a>. For small symbols, check the minimum readable size on the <a href="/tattoo-size-chart/">tattoo size chart</a> before your appointment.',
  },
  faq: [
    SHARED_FREE,
    ['What does a Celtic knot tattoo mean?',
      'A loop with no start and no end, read as eternity and interconnection — things that continue and things that hold together. Quartered and circle-link variants keep the same core. The entry above separates the traditional reading from the layers added since.'],
    ['What does a Claddagh tattoo mean?',
      'Hands, crown, heart: friendship, loyalty, love. The design is from the Claddagh fishing village in Galway — the Richard Joyce story is a legend told about its origin. On rings, the heart’s direction traditionally signals your status; as a tattoo, most people simply take the three promises.'],
    ['What does a Celtic tree of life tattoo symbolize?',
      'Roots and branches mirroring each other: connection between worlds, family lineage across generations, balanced growth. The Irish name is Crann Bethadh; variants and pairing ideas are in the entry above.'],
    ['How do I wear Celtic symbols respectfully?',
      'Three checks: explain the meaning in your own words; know the source tradition (it is a living one, in Ireland, Scotland, and Brittany); and be clear on the few variants with modern baggage — the Celtic cross note on this page is the case in point, and the ADL database is the reference. Full guide in the respectful-wearing section above.'],
    ['Which Celtic symbol is popular for a family tattoo?',
      'The tree of life is the frequent pick — roots as lineage, room for names in the branches. The Dara knot (oak, strength and deep roots) also carries family weight. Both entries above note what is traditional and what is modern in each.'],
    ['Celtic symbols or Celtic lettering — which page do I need?',
      'For what the symbols mean, this page. For your word or phrase set in Celtic-style fonts — uncial, insular — the <a href="/celtic-tattoo-lettering/">Celtic tattoo lettering</a> generator. Meaning first, then lettering; lettering alone is fine too.'],
  ],
};
