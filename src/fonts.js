// fonts.js — showcase font catalog (20+ styles) + license metadata.
// Google Fonts, SIL OFL 1.1 by default (白名单 C2, PRD §7.2); exceptions carry a
// per-entry `license` field — R23a adds Special Elite & Homemade Apple (Apache-2.0).
// Duplicate-family entries are intentional presets (mockup card names Aurora/Duchess both render Great Vibes).

export const FONTS = [
  { id: 'aurora',        name: 'Aurora',      family: "'Great Vibes',cursive",           stack: 'Great Vibes',           cat: 'cursive' },
  { id: 'sunrise',       name: 'Sunrise',     family: "'Dancing Script',cursive",        stack: 'Dancing Script',        cat: 'cursive' },
  { id: 'westside',      name: 'Westside',    family: "'Yellowtail',cursive",            stack: 'Yellowtail',            cat: 'chicano' },
  { id: 'bloom',         name: 'Bloom',       family: "'Allura',cursive",                stack: 'Allura',                cat: 'cursive' },
  { id: 'noir',          name: 'Noir',        family: "'Parisienne',cursive",            stack: 'Parisienne',            cat: 'cursive' },  // R15: script→cursive merge (moying §1.1 n4)
  { id: 'feather',       name: 'Feather',     family: "'Sacramento',cursive",            stack: 'Sacramento',            cat: 'fine line' },
  { id: 'bombora',       name: 'Bombora',     family: "'Kaushan Script',cursive",        stack: 'Kaushan Script',        cat: 'chicano' },
  { id: 'regency',       name: 'Regency',     family: "'Pinyon Script',cursive",         stack: 'Pinyon Script',         cat: 'calligraphy' },
  { id: 'wildstem',      name: 'Wildstem',    family: "'Tangerine',serif",               stack: 'Tangerine',             cat: 'calligraphy' },
  { id: 'solstice',      name: 'Solstice',    family: "'Italianno',cursive",             stack: 'Italianno',             cat: 'calligraphy' },
  { id: 'marabou',       name: 'Marabou',     family: "'Alex Brush',cursive",            stack: 'Alex Brush',            cat: 'cursive' },  // R15: script→cursive merge
  { id: 'ledger',        name: 'Ledger',      family: "'Meddon',cursive",                stack: 'Meddon',                cat: 'old english' },
  { id: 'ironbark',      name: 'Ironbark',    family: "'UnifrakturMaguntia',serif",     stack: 'UnifrakturMaguntia',    cat: 'old english' },
  { id: 'hellfire',      name: 'Hellfire',    family: "'UnifrakturCook',serif",          stack: 'UnifrakturCook',        cat: 'old english' },  // R15: gothic→old english merge (moying §1.1 n4)
  { id: 'ravenscourt',   name: 'Ravenscourt', family: "'Pirata One',serif",              stack: 'Pirata One',            cat: 'old english' },  // R15: gothic→old english merge
  { id: 'cathedral',     name: 'Cathedral',   family: "'Grenze Gotisch',serif",           stack: 'Grenze Gotisch',        cat: 'old english' },  // R15: gothic→old english merge
  { id: 'quillnib',      name: 'Quillnib',    family: "'Cormorant Garamond',serif",     stack: 'Cormorant Garamond',    cat: 'fine line' },
  { id: 'vellum',        name: 'Vellum',      family: "'EB Garamond',serif",             stack: 'EB Garamond',           cat: 'fine line' },
  { id: 'rustbelt',      name: 'Rustbelt',    family: "'New Rocker',cursive",            stack: 'New Rocker',            cat: 'chicano' },
  { id: 'slagpile',      name: 'Slagpile',    family: "'Metal Mania',cursive",           stack: 'Metal Mania',           cat: 'old english' },  // R15: gothic→old english merge
  { id: 'duchess',       name: 'Duchess',     family: "'Great Vibes',cursive",           stack: 'Great Vibes',           cat: 'cursive' },
  { id: 'kingscross',    name: 'Kingscross',  family: "'Grenze Gotisch',serif",          stack: 'Grenze Gotisch',        cat: 'old english' },
  { id: 'playa',         name: 'Playa',       family: "'Kaushan Script',cursive",        stack: 'Kaushan Script',        cat: 'chicano' },
  { id: 'santos',        name: 'Santos',      family: "'Yellowtail',cursive",            stack: 'Yellowtail',            cat: 'chicano' },
  { id: 'caslon',        name: 'Caslon Fine', family: "'Libre Caslon Text',serif",      stack: 'Libre Caslon Text',     cat: 'fine line' },
  // enrichment — per-style presets ≥6 (PRD §4.2); all Google Fonts OFL-1.1
  { id: 'isadora',       name: 'Isadora',     family: "'Mea Culpa',cursive",             stack: 'Mea Culpa',             cat: 'cursive' },
  { id: 'anchor',        name: 'Anchor',      family: "'Lobster Two',cursive",           stack: 'Lobster Two',           cat: 'cursive' },
  { id: 'pennant',       name: 'Pennant',     family: "'Playball',cursive",              stack: 'Playball',              cat: 'calligraphy' },
  { id: 'scarlet',       name: 'Scarlet',     family: "'Rouge Script',cursive",          stack: 'Rouge Script',          cat: 'calligraphy' },
  { id: 'debutante',     name: 'Debutante',   family: "'Petit Formal Script',cursive",   stack: 'Petit Formal Script',   cat: 'calligraphy' },
  { id: 'whisper',       name: 'Whisper',     family: "'Mrs Saint Delafield',cursive",   stack: 'Mrs Saint Delafield',   cat: 'fine line' },
  { id: 'vesper',        name: 'Vesper',      family: "'Gilda Display',serif",           stack: 'Gilda Display',         cat: 'fine line' },
  { id: 'califa',        name: 'Califa',      family: "'Norican',cursive",               stack: 'Norican',               cat: 'chicano' },
  { id: 'mural',         name: 'Mural',       family: "'Sedgwick Ave Display',cursive",  stack: 'Sedgwick Ave Display',  cat: 'chicano' },
  { id: 'imperial',      name: 'Imperial',    family: "'Cinzel Decorative',serif",       stack: 'Cinzel Decorative',     cat: 'old english' },
  { id: 'scriptorium',   name: 'Scriptorium', family: "'MedievalSharp',cursive",        stack: 'MedievalSharp',         cat: 'old english' },
  { id: 'bastion',     name: 'Bastion',     family: "'Grenze',serif",                  stack: 'Grenze',                cat: 'old english' },
  // R13.6 M1 — celtic preset (7 cards): 墨帅约束「站内已有 OFL 字体内选，勿引入新字体」。
  // 31 款清单内无真 uncial/insular 家族；以下取 manuscript/medieval 气质最接近的既有家族
  // （blackletter 之外的 rounded/gothic/manuscript 谱系），选型理由见 mojie-r136 交付报告。
  { id: 'kells',         name: 'Kells',         family: "'MedievalSharp',cursive",        stack: 'MedievalSharp',         cat: 'celtic' },
  { id: 'dunmore',       name: 'Dunmore',       family: "'Grenze Gotisch',serif",         stack: 'Grenze Gotisch',        cat: 'celtic' },
  { id: 'moher',         name: 'Moher',         family: "'Pirata One',serif",             stack: 'Pirata One',            cat: 'celtic' },
  { id: 'odriscoll',     name: "O'Driscoll",    family: "'UnifrakturMaguntia',serif",    stack: 'UnifrakturMaguntia',    cat: 'celtic' },
  { id: 'brighid',       name: 'Brighid',       family: "'Meddon',cursive",               stack: 'Meddon',                cat: 'celtic' },
  { id: 'clonmacnoise',  name: 'Clonmacnoise',  family: "'Cinzel Decorative',serif",      stack: 'Cinzel Decorative',     cat: 'celtic' },
  { id: 'ara',           name: 'Aran',          family: "'Grenze',serif",                 stack: 'Grenze',                cat: 'celtic' },
  // R13.6 M1 — numbers preset (6 cards): 数字字体三分 blackletter/script/roman (moyin §1.2 H2 覆盖)。
  // 31 款内无独立 roman-inscription 家族 → roman 组用 Cinzel Decorative（engraved 气质）；
  // 全部卡片经浏览器实测 0-9 字形齐全（r136-digit-check）。
  { id: 'birthyear',     name: 'Birth Year',    family: "'UnifrakturMaguntia',serif",    stack: 'UnifrakturMaguntia',    cat: 'numbers' },
  { id: 'memorial',      name: 'Memorial',      family: "'Grenze Gotisch',serif",         stack: 'Grenze Gotisch',        cat: 'numbers' },
  { id: 'jersey',        name: 'Jersey',        family: "'Lobster Two',cursive",          stack: 'Lobster Two',           cat: 'numbers' },
  { id: 'luckycharm',    name: 'Lucky',         family: "'Kaushan Script',cursive",       stack: 'Kaushan Script',        cat: 'numbers' },
  { id: 'romanyear',     name: 'Roman',         family: "'Cinzel Decorative',serif",      stack: 'Cinzel Decorative',     cat: 'numbers' },
  { id: 'anniversary',   name: 'Anniversary',   family: "'MedievalSharp',cursive",        stack: 'MedievalSharp',        cat: 'numbers' },
  // R15 culture cluster (moying §1.2: 字体集合扩容归本卡) — same cards as the culture
  // grid filter). Script→cursive / Gothic→old english merge per moying §1.1 note 4.
  // Chinese preset (6): Songti/Kaishu/Lishu/Yin/Xingshu/Wansong
  { id: 'ch-songti',  name: 'Songti',  family: "'Noto Serif SC',serif",         stack: 'Noto Serif SC',    cat: 'chinese', sampleClass: 'big', weight: 600 },
  { id: 'ch-kaishu',  name: 'Kaishu',  family: "'Ma Shan Zheng',cursive",       stack: 'Ma Shan Zheng',    cat: 'chinese', sampleClass: 'big' },
  { id: 'ch-lishu',   name: 'Lishu',   family: "'ZCOOL XiaoWei',serif",         stack: 'ZCOOL XiaoWei',    cat: 'chinese', sampleClass: 'big' },
  { id: 'ch-yin',     name: 'Yin',     family: "'Zhi Mang Xing',cursive",       stack: 'Zhi Mang Xing',    cat: 'chinese', sampleClass: 'big' },
  { id: 'ch-xingshu', name: 'Xingshu', family: "'Liu Jian Mao Cao',cursive",    stack: 'Liu Jian Mao Cao', cat: 'chinese', sampleClass: 'big' },
  { id: 'ch-wansong', name: 'Wansong', family: "'Noto Serif SC',serif",         stack: 'Noto Serif SC',    cat: 'chinese', sampleClass: 'big', weight: 600 },
  // Kanji preset (6)
  { id: 'kj-mincho', name: 'Mincho',     family: "'Noto Serif SC',serif",   stack: 'Noto Serif SC',  cat: 'kanji', sampleClass: 'big', weight: 600 },
  { id: 'kj-mai',    name: 'Yuji Mai',   family: "'Yuji Mai',serif",         stack: 'Yuji Mai',       cat: 'kanji', sampleClass: 'big' },
  { id: 'kj-syuku',  name: 'Yuji Syuku', family: "'Yuji Syuku',serif",       stack: 'Yuji Syuku',     cat: 'kanji', sampleClass: 'big' },
  { id: 'kj-hina',   name: 'Hina',       family: "'Hina Mincho',serif",      stack: 'Hina Mincho',    cat: 'kanji', sampleClass: 'big' },
  { id: 'kj-kuro',   name: 'Kuroshiro',  family: "'ZCOOL XiaoWei',serif",    stack: 'ZCOOL XiaoWei',  cat: 'kanji', sampleClass: 'big' },
  { id: 'kj-song',   name: 'Songyu',     family: "'Ma Shan Zheng',cursive",  stack: 'Ma Shan Zheng',  cat: 'kanji', sampleClass: 'big' },
  // Arabic preset (6) — RTL shaping
  { id: 'ar-naskh', name: 'Naskh',       family: "'Noto Naskh Arabic',serif", stack: 'Noto Naskh Arabic', cat: 'arabic', sampleClass: 'rtl' },
  { id: 'ar-naskhb', name: 'Naskh Bold', family: "'Noto Naskh Arabic',serif", stack: 'Noto Naskh Arabic', cat: 'arabic', sampleClass: 'rtl', weight: 700 },
  { id: 'ar-kufi', name: 'Kufi',         family: "'Noto Kufi Arabic',serif",  stack: 'Noto Kufi Arabic',  cat: 'arabic', sampleClass: 'rtl' },
  { id: 'ar-kufib', name: 'Kufi Bold',   family: "'Noto Kufi Arabic',serif",  stack: 'Noto Kufi Arabic',  cat: 'arabic', sampleClass: 'rtl', weight: 700 },
  { id: 'ar-ruqa', name: 'Ruq’a',        family: "'Noto Sans Arabic',serif",  stack: 'Noto Sans Arabic',  cat: 'arabic', sampleClass: 'rtl' },
  { id: 'ar-modern', name: 'Modern',     family: "'Noto Sans Arabic',serif",  stack: 'Noto Sans Arabic',  cat: 'arabic', sampleClass: 'rtl', weight: 700 },
  // Viking preset (7) — rune transliteration via runes.js
  { id: 'vk-elder', name: 'Elder',     family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'elder-futhark' },
  { id: 'vk-younger', name: 'Younger', family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'younger-futhark' },
  { id: 'vk-stave', name: 'Stave',     family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'stave' },
  { id: 'vk-long', name: 'Longbranch', family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'longbranch' },
  { id: 'vk-short', name: 'Shorttwig', family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'shorttwig' },
  { id: 'vk-dotted', name: 'Dotted',   family: "'Noto Sans Runic',serif", stack: 'Noto Sans Runic', cat: 'viking', sampleClass: 'rune', runeMap: 'dotted' },
  { id: 'vk-latin', name: 'Latin',     family: "'MedievalSharp',cursive", stack: 'MedievalSharp',  cat: 'viking' },
  // Ambigram preset (6) — symmetric-friendly families
  { id: 'am-mirror', name: 'Mirror', family: "'Space Grotesk',sans-serif", stack: 'Space Grotesk',  cat: 'ambigram' },
  { id: 'am-twin', name: 'Twin',    family: "'Cinzel',serif",              stack: 'Cinzel',         cat: 'ambigram' },
  { id: 'am-swirl', name: 'Swirl',  family: "'Great Vibes',cursive",       stack: 'Great Vibes',    cat: 'ambigram' },
  { id: 'am-loop', name: 'Loop',    family: "'Yellowtail',cursive",        stack: 'Yellowtail',     cat: 'ambigram' },
  { id: 'am-stack', name: 'Stack',  family: "'Grenze',serif",              stack: 'Grenze',         cat: 'ambigram' },
  { id: 'am-frac', name: 'Frac',    family: "'UnifrakturCook',serif",      stack: 'UnifrakturCook', cat: 'ambigram', weight: 700 },
  // Tribal preset (6) — bold black letterforms
  { id: 'tr-anchor', name: 'Wavecrest', family: "'New Rocker',cursive",        stack: 'New Rocker',      cat: 'tribal' },
  { id: 'tr-bombora', name: 'Bombora',  family: "'Metal Mania',cursive",       stack: 'Metal Mania',     cat: 'tribal' },
  { id: 'tr-ironbark', name: 'Ironbark', family: "'UnifrakturMaguntia',serif", stack: 'UnifrakturMaguntia', cat: 'tribal' },
  { id: 'tr-ravens', name: 'Ravenscourt', family: "'Pirata One',serif",        stack: 'Pirata One',      cat: 'tribal' },
  { id: 'tr-kingscross', name: 'Tiki',  family: "'Grenze Gotisch',serif",      stack: 'Grenze Gotisch',  cat: 'tribal', weight: 800 },
  { id: 'tr-califa', name: 'Califa',    family: "'Norican',cursive",           stack: 'Norican',         cat: 'tribal' },
  // R23a batch (moyin-r22-outlines §1/§2/§4) — typewriter / graffiti / handwriting presets.
  // woff2 + fonts.css via scripts/fetch-fonts.mjs; per-family license evidence in
  // moyin-r22-outlines-v1.md §7. Special Elite & Homemade Apple are Apache-2.0 (NOT OFL).
  { id: 'tw-typescript', name: 'Typescript', family: "'Courier Prime',monospace", stack: 'Courier Prime', cat: 'typewriter' },
  { id: 'tw-carbon',     name: 'Carbon',     family: "'Courier Prime',monospace", stack: 'Courier Prime', cat: 'typewriter', weight: 700 },
  { id: 'tw-elite',      name: 'Worn Keys',  family: "'Special Elite',monospace", stack: 'Special Elite', cat: 'typewriter', license: 'Apache-2.0' },
  { id: 'gf-tag',     name: 'Tag',         family: "'Sedgwick Ave',cursive",   stack: 'Sedgwick Ave',   cat: 'graffiti' },
  { id: 'gf-block',   name: 'Blockletter', family: "'Bungee',sans-serif",     stack: 'Bungee',         cat: 'graffiti' },
  { id: 'gf-outline', name: 'Outline',     family: "'Bungee Inline',sans-serif", stack: 'Bungee Inline', cat: 'graffiti' },
  { id: 'hw-quillsign', name: 'Quillsign', family: "'Caveat',cursive",        stack: 'Caveat',         cat: 'handwriting' },
  { id: 'hw-boldnote',  name: 'Boldnote',  family: "'Caveat',cursive",        stack: 'Caveat',         cat: 'handwriting', weight: 600 },
  { id: 'hw-neatprint', name: 'Neatprint', family: "'Kalam',cursive",         stack: 'Kalam',          cat: 'handwriting' },
  { id: 'hw-appleseed', name: 'Appleseed', family: "'Homemade Apple',cursive", stack: 'Homemade Apple', cat: 'handwriting', license: 'Apache-2.0' },
  // R27 (t_74caf335): korean Hangul preset (10) + greek preset (8) — moyin-r27
  // §5 license table, all OFL-1.1. Hangul ships as unicode-range numbered slices
  // (fetch-fonts.mjs 方案 B, same as CJK); greek ships named .greek subsets.
  { id: 'kr-blackhan',  name: 'Black Han',    family: "'Black Han Sans',sans-serif",    stack: 'Black Han Sans',      cat: 'korean' },
  { id: 'kr-bagel',     name: 'Bagel Fat',    family: "'Bagel Fat One',sans-serif",     stack: 'Bagel Fat One',       cat: 'korean' },
  { id: 'kr-gugi',      name: 'Gugi',         family: "'Gugi',sans-serif",              stack: 'Gugi',                cat: 'korean' },
  { id: 'kr-songmyung', name: 'Song Myung',   family: "'Song Myung',serif",             stack: 'Song Myung',          cat: 'korean' },
  { id: 'kr-notoserif', name: 'Noto Serif',   family: "'Noto Serif KR',serif",          stack: 'Noto Serif KR',       cat: 'korean' },
  { id: 'kr-gaegu',     name: 'Gaegu',        family: "'Gaegu',cursive",                stack: 'Gaegu',               cat: 'korean' },
  { id: 'kr-brush',     name: 'Brush Script', family: "'Nanum Brush Script',cursive",   stack: 'Nanum Brush Script',  cat: 'korean' },
  { id: 'kr-pen',       name: 'Pen Script',   family: "'Nanum Pen Script',cursive",     stack: 'Nanum Pen Script',    cat: 'korean' },
  { id: 'kr-dokdo',     name: 'East Sea',     family: "'East Sea Dokdo',cursive",       stack: 'East Sea Dokdo',      cat: 'korean' },
  { id: 'kr-dohyeon',   name: 'Do Hyeon',     family: "'Do Hyeon',sans-serif",          stack: 'Do Hyeon',            cat: 'korean' },
  { id: 'gr-didot',     name: 'Didot',        family: "'GFS Didot',serif",              stack: 'GFS Didot',           cat: 'greek' },
  { id: 'gr-garamond',  name: 'Garamond',     family: "'EB Garamond',serif",            stack: 'EB Garamond',         cat: 'greek' },
  { id: 'gr-gentium',   name: 'Gentium',      family: "'Gentium Plus',serif",           stack: 'Gentium Plus',        cat: 'greek' },
  { id: 'gr-caudex',    name: 'Caudex',       family: "'Caudex',serif",                 stack: 'Caudex',              cat: 'greek' },
  { id: 'gr-bona',      name: 'Bona Nova',    family: "'Bona Nova',serif",              stack: 'Bona Nova',           cat: 'greek' },
  { id: 'gr-neohell',   name: 'Neohellenic',  family: "'GFS Neohellenic',serif",        stack: 'GFS Neohellenic',     cat: 'greek' },
  { id: 'gr-oi',        name: 'Oi',           family: "'Oi',display",                   stack: 'Oi',                  cat: 'greek' },
  { id: 'gr-libertinus', name: 'Libertinus Display', family: "'Libertinus Serif Display',serif", stack: 'Libertinus Serif Display', cat: 'greek' },
];

export const CATEGORIES = ['All', 'Cursive', 'Calligraphy', 'Old English', 'Fine Line', 'Chicano', 'Celtic', 'Numbers', 'Typewriter', 'Graffiti', 'Handwriting', 'Chinese', 'Kanji', 'Korean', 'Greek', 'Arabic', 'Viking', 'Ambigram', 'Tribal'];
// R15 (moying §1.1 note 4): Script merged into Cursive, Gothic into Old English —
// cat sets below are rewritten at export time so no card keeps a ghost cat.

// license manifest source of truth (rendered into fonts/license-manifest.md at build)
export const LICENSE_MANIFEST = [
  { family: 'Crimson Pro',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Space Grotesk',      source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Space Mono',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Great Vibes',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Dancing Script',     source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Yellowtail',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Allura',             source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Parisienne',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Sacramento',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Kaushan Script',     source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Pinyon Script',      source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Tangerine',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Italianno',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Alex Brush',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Meddon',             source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'UnifrakturMaguntia', source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'UnifrakturCook',     source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Pirata One',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Grenze Gotisch',     source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Cormorant Garamond', source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'EB Garamond',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Libre Caslon Text',  source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'New Rocker',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Metal Mania',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Lobster Two',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Mea Culpa',           source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Playball',            source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Rouge Script',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Petit Formal Script', source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Mrs Saint Delafield', source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Gilda Display',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Norican',             source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Sedgwick Ave Display',source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Cinzel Decorative',   source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'MedievalSharp',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Grenze',              source: 'Google Fonts', license: 'OFL-1.1' },
  // R11.3: math-glyph fallback for the copy-and-paste page (subset ~40KB, OFL-1.1)
  { family: 'Noto Sans Math',      source: 'Google Fonts', license: 'OFL-1.1' },
  // R15 culture cluster (self-hosted via scripts/fetch-fonts.mjs, all OFL-1.1)
  { family: 'Noto Serif SC',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Ma Shan Zheng',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Zhi Mang Xing',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Liu Jian Mao Cao',    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'ZCOOL XiaoWei',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Yuji Mai',            source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Yuji Syuku',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Hina Mincho',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Noto Naskh Arabic',   source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Noto Kufi Arabic',    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Noto Sans Arabic',    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Noto Sans Runic',     source: 'Google Fonts', license: 'OFL-1.1' },
  // R23a: typewriter / graffiti / handwriting families (license evidence:
  // moyin-r22-outlines-v1.md §7. Special Elite & Homemade Apple are Apache-2.0 —
  // never labeled OFL; license text ships alongside the self-hosted woff2.)
  { family: 'Courier Prime',   source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Special Elite',   source: 'Google Fonts', license: 'Apache-2.0' },
  { family: 'Sedgwick Ave',    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Bungee',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Bungee Inline',   source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Caveat',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Kalam',           source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Homemade Apple',  source: 'Google Fonts', license: 'Apache-2.0' },
  // R27 (moyin-r27-writing-outlines §5): korean + greek batch, all OFL-1.1
  { family: 'Black Han Sans',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Bagel Fat One',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Gugi',                  source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Song Myung',            source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Noto Serif KR',         source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Gaegu',                 source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Nanum Brush Script',    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Nanum Pen Script',      source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'East Sea Dokdo',        source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Do Hyeon',              source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'GFS Didot',             source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'EB Garamond',           source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Gentium Plus',          source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Caudex',                source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Bona Nova',             source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'GFS Neohellenic',       source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Oi',                    source: 'Google Fonts', license: 'OFL-1.1' },
  { family: 'Libertinus Serif Display', source: 'Google Fonts', license: 'OFL-1.1' },
];
