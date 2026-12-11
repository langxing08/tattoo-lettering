// content.js — frozen copy (mobi-copy-v0.1.md §6) + style-page content (§4 四段提纲) + copy-paste page (§5).
// 披露三处文案 = 墨笔原文，不得改写。

export const FAQ_FULL = [
  { q: 'Is it free?', a: 'Yes — typing, previewing, copying the text, and downloading a transparent PNG or screen-size SVG are free, with no sign-up. Print-ready exports (true-size SVG, stencil outline) use prepaid credits — one credit per file.' },
  { q: 'Can I tattoo this directly?', a: 'No. The preview is a font rendering, not a stencil file. Your artist will redraw or stencil the lettering at real size. That\'s why we offer true-size and stencil exports.' },
  { q: 'What\'s the difference between the copied text and the image?', a: 'The copied text is Unicode characters — perfect for bios and messages. The PNG/SVG is an image of the styled lettering — that\'s what you bring to your artist.' },
  { q: 'What should I bring my tattoo artist?', a: 'A transparent PNG or true-size SVG of your chosen style, plus a screenshot of 2-3 styles you like. Your artist handles the final stencil.' },
  { q: 'Will the tattoo look exactly like the preview?', a: 'Close, but not identical. Skin, size, and placement change how lettering reads. Fine lines spread slightly over time — ask your artist what holds up.' },
  { q: 'Can I use the styles commercially?', a: 'The exports are for personal use. Some displayed fonts allow commercial use and some don\'t — check the license noted on each style before commercial use.' },
  { q: 'Do I need an account?', a: 'Free features need no account. A free account (email only) unlocks one free print-ready export and credit packs.' },
  { q: 'Which styles are popular for names?', a: 'Cursive and Chicano script are the most common picks for names; Old English is the classic for bold single words.' },
];
// 风格页 FAQ = R11.8 专属化：每页 5 问 = 1 个最高价值通用问（Is it free）+ 4 个该风格专属问。
// 选题依据 motan-keyword-demand-v0.md 长尾词（§2 autocomplete 尾巴 + §4 分级）。
// FAQ_STYLE（首页子集）已废弃 —— 风格页不再复用首页通用问题。
const FAQ_COMMON_FREE = FAQ_FULL[0]; // Is it free?

export const FAQ_CURSIVE = [
  FAQ_COMMON_FREE,
  { q: 'Will a cursive tattoo blur as I get older?', a: 'Fine, joined lines spread slightly over the years — that\'s true of every script tattoo. Larger sizes and a bit more spacing between letters hold up much better. Ask your artist what still reads cleanly at the size you want.' },
  { q: 'What\'s the difference between cursive and calligraphy tattoo lettering?', a: 'Cursive is light, rounded, and casual — a flowing everyday script. Calligraphy adds formal weighted strokes with thick-and-thin contrast and flourishes. Short version: cursive for names and personal phrases, calligraphy for quotes and memorial pieces.' },
  { q: 'Is cursive lettering clear enough for a name tattoo?', a: 'Yes — names and short phrases are exactly where cursive reads best, because the connected strokes stay legible at arm\'s length. Very small placements like fingers or behind the ear call for simplified scripts with fewer joins.' },
  { q: 'How do I try my name in cursive tattoo fonts?', a: 'Type it into the generator above — the preview updates as you type, with no sign-up. Copy the text free, or download a transparent PNG of the styles you like to bring to your artist.' },
  { q: 'What\'s the difference between script and cursive tattoo fonts?', a: 'Mostly the label. "Script" is the umbrella term for flowing connected lettering; "cursive" is its most common subset in tattoo searches; "handwriting" usually means a looser, more casual version. The previews above cover all three looks.' },
  // R24a FAQ absorption (mobi-r24-faq-absorption-v1.md §2) — C-A/C-B, inserted after Q6
  { q: 'Can I copy and paste script tattoo text from here?', a: 'Yes. Pick a script preset above and the copy button gives you the styled text as Unicode characters — free, no sign-up. It pastes into most apps, though how the glyphs look can shift with each app\'s fonts. That copy is for bios and messages; for the tattoo itself, bring your artist the transparent PNG (free) or a print-ready file (one credit per file).' },
  { q: 'Is italic lettering the same as script?', a: 'Not quite. Italic slants letters without joining them; script letters connect and flow into each other. Searches for "italic tattoo fonts" usually mean light, slanted lettering — a look that sits between the two. The lightest presets here, Allura (Bloom) and Mea Culpa (Isadora), lean elegant rather than slanted, so if you want a true italic, say so when you bring the file to your artist.' },
];

export const FAQ_CALLIGRAPHY = [
  FAQ_COMMON_FREE,
  { q: 'Calligraphy vs. cursive — which one should I choose?', a: 'Calligraphy is formal and dramatic — weighted strokes, thick-and-thin contrast, flourishes. Cursive stays light, rounded, and casual. Pick calligraphy for quotes and memorials; pick cursive for names and everyday phrases.' },
  { q: 'Does calligraphy lettering stay readable on longer quotes?', a: 'Yes, with room — the weighted strokes hold up across chest and upper-arm placements. Very long pieces may need simplified swashes so the flourishes don\'t blur into each other; your artist can trim them at true size.' },
  { q: 'What phrases work best in calligraphy tattoo lettering?', a: 'Quotes, memorial phrases, and short passages that need presence — the formal strokes carry the weight without any illustration. Single names also work, though cursive and Chicano script are the more common picks there.' },
  { q: 'Can I download a calligraphy preview for my artist?', a: 'Yes — download a free transparent PNG of the style you like, plus a screenshot of 2–3 favorites. Your artist redraws the lettering at real size; the preview is a design reference, not a stencil.' },
];

export const FAQ_OLD_ENGLISH = [
  FAQ_COMMON_FREE,
  { q: 'Is Old English lettering too dense for a small forearm tattoo?', a: 'Blackletter is dense by design, so very small sizes lose legibility fast. A single word on the forearm works if you keep it a few inches wide; for smaller spots, ask your artist for simplified letterforms or consider a lighter style.' },
  { q: 'What words look best in Old English tattoo lettering?', a: 'Bold single words and short names — the heavy letterforms need room to breathe, which is why neck, stomach, chest, and back placements suit them. Long phrases turn into a wall of strokes; cursive or calligraphy fits those better.' },
  { q: 'Are gothic and Old English tattoo fonts the same thing?', a: 'Yes — "gothic tattoo fonts," blackletter, and Old English lettering all name the same heavy, angular family. Artists use the terms interchangeably; whatever you call it, the presets above preview it.' },
  // R24a FAQ absorption (mobi-r24-faq-absorption-v1.md §1) — OE-A/OE-B, inserted after Q4
  { q: 'Is there a gothic tattoo generator that shows my own word?', a: 'Yes — this page is one. Type any word into the generator above and the Old English presets render it live, no sign-up. If you searched for a gothic tattoo maker, gothic lettering generator, or free gothic font generator, the tool here is the same thing: blackletter presets, live preview, a free transparent PNG, and print-ready exports at one credit per file.' },
  { q: 'Is gothic calligraphy lettering a different style?', a: 'In tattoo searches, "gothic calligraphy," "gothic script," and "gothic writing" are loose labels that all point back to the blackletter family — the same heavy letterforms this page previews. The nuance: searches that lean "calligraphy" usually want fraktur with more flourish, which reads closest in UnifrakturCook (Hellfire); UnifrakturMaguntia (Ironbark) is the stricter, classic look. Both are in the presets above.' },
  { q: 'Does Old English lettering hold up over time?', a: 'The thick strokes age well — bold weight survives decades of fading better than thin lines. What softens first is the dense inner detail, so larger sizes keep the letterforms crisp for longer.' },
];

export const FAQ_FINE_LINE = [
  FAQ_COMMON_FREE,
  { q: 'How long do fine line tattoos last?', a: 'Fine lines are delicate: they can spread and soften faster than bold work, especially on high-friction placements, and many people touch them up after a few years. Your artist can advise on the minimum stroke width for the size you want.' },
  { q: 'Do fine line tattoos work on fingers?', a: 'Fingers are high-wear — constant rubbing and washing fade thin lines fastest there. Wrist, behind the ear, and the forearm are kinder placements for fine line lettering.' },
  { q: 'What\'s the difference between fine line and cursive lettering?', a: 'Fine line is thin, minimal, and often unconnected — single-needle restraint. Cursive is a flowing, joined script with rounder weight. Fine line suits quiet, small pieces; cursive suits flow and movement.' },
  { q: 'What sizes suit fine line lettering?', a: 'Small names, dates, and short words at wrist-to-forearm scale. The thinner the stroke, the more it needs a calm placement and a realistic size — ask your artist what holds up at the size you have in mind.' },
];

export const FAQ_CHICANO = [
  FAQ_COMMON_FREE,
  { q: 'Where did Chicano tattoo lettering come from?', a: 'It grew out of 1960s–70s Chicano art and pachuco culture in the American West, originally inked single-needle in black and grey in a hand-lettered tradition. That history is why it remains a classic for names and homage pieces.' },
  { q: 'What does Chicano script look like?', a: 'A bold, flowing script with heavy downstrokes, tall capitals, and dramatic shadows or angles — more weight and shading than everyday cursive. It reads as hand-lettered rather than typeset.' },
  { q: 'Chicano or Old English — which fits my word?', a: 'Chicano script keeps a flowing line with strong shading, built for names and phrases. Old English is dense, rigid blackletter, built for bold single words. Both carry weight; the difference is flow versus density.' },
  // R24a FAQ absorption (mobi-r24-faq-absorption-v1.md §3) — CH-A/CH-B/CH-C, inserted after Q4
  { q: 'Are gangster and Chicano lettering the same style?', a: 'In search terms, mostly. "Gangster tattoo fonts" is the label font sites use for the bold, shaded script that Chicano lettering made classic — and often for Old English blackletter alongside it. Search one or the other and you\'ll see the same letterforms; the presets on this page are them. "Cursive gangster fonts" usually means the script side of that look — the flowing presets here. The honest difference is naming: "Chicano" points to the tradition the style grew from, while "gangster" only describes the look.' },
  { q: 'Which presets give the gangster lettering look?', a: 'Califa (Norican) and Santos (Yellowtail) carry the bold script — heavy downstrokes, tall capitals. Rustbelt (New Rocker) adds a harder, lettered-poster weight, and Mural (Sedgwick Ave Display) reads like a broad marker. Type your word and compare them live; whichever reads closest, grab the free PNG and bring it to your artist.' },
  { q: 'How do I try my word in gangster lettering?', a: 'Type it into the generator above — the Chicano script presets preview it live as you type, no sign-up. Copy the styled text free for mockups, or download a transparent PNG to bring to your artist; print-ready true-size and stencil files use prepaid credits.' },
  { q: 'Is Chicano lettering a good choice for a name tattoo?', a: 'It\'s one of the most common picks for names — the bold downstrokes keep a name legible at arm\'s length. Chest and upper-arm placements suit the wide swashes; smaller spots call for simplified versions.' },
];

// R13.6 M1 — celtic page FAQ (moyin-new-urls-seo-v0 §1.1; irish/gaelic 语义吸收进正文与FAQ，不建独立页)
export const FAQ_CELTIC = [
  FAQ_COMMON_FREE,
  { q: 'What does Celtic tattoo lettering look like?', a: 'Rounded uncial and insular letterforms — open bows, looping ascenders, and a manuscript feel from Ireland’s tradition of illuminated books like the Book of Kells. It reads softer and rounder than the dense angles of Old English blackletter. For what the Celtic symbols mean — knots, trinity, Claddagh — see the <a href="/celtic-tattoo-meanings/">Celtic tattoo meanings</a> guide.' },
  { q: 'Is Celtic lettering the same as Irish or Gaelic lettering?', a: 'For tattoo purposes, yes — the terms point at the same manuscript tradition of uncial and insular scripts. Search Irish or Gaelic tattoo fonts and you\'ll see the same rounded, looping letterforms shown here.' },
  { q: 'Celtic or Old English — which fits my word?', a: 'Celtic styles are rounder and more open, suiting names, heritage words, and tributes. Old English is denser and heavier, built for bold single words. If the word is long, Celtic\'s open letterforms stay readable where blackletter turns into a wall of strokes.' },
  { q: 'Does Celtic lettering hold up in small tattoos?', a: 'The rounded strokes age well, but the loops and bows need size to stay distinct — wrist-scale single words work, while long phrases read better larger. Ask your artist which details to simplify at the size you want.' },
];

// R13.6 M1 — numbers page FAQ (moyin-new-urls-seo-v0 §1.2; roman numeral 只承接展示意图，转换器 FAQ 明示不做)
export const FAQ_NUMBERS = [
  FAQ_COMMON_FREE,
  { q: 'What numbers work best as tattoos?', a: 'Birth years and memorial dates in heavy blackletter numerals, single lucky numbers or jersey digits in bold script, and Roman numerals for dates you want to feel timeless. Short numbers hold up better than long strings — a little spacing between digits keeps them crisp.' },
  { q: 'Can this tool convert my date to Roman numerals?', a: 'Yes — enter your date in the converter above and you get the Roman numerals in six layouts, each with a letter count to judge length. Copy the result and preview it in any lettering style on this page.' },
  { q: 'What\'s the difference between copy-and-paste numbers and these fonts?', a: 'The copy-and-paste page turns text into Unicode characters like ①②③ for bios and messages — they paste anywhere as plain text. The previews here are images of styled number lettering, and that\'s what you bring to your artist.' },
  { q: 'Do number tattoos blur over time?', a: 'Thin lines spread slightly with age — that\'s true of every tattoo. Heavy blackletter numerals and bold script digits hold their shape for decades, which is why birth years are usually set in dense styles rather than delicate ones.' },
  // R23a — mobi-r23-batch-copy §5.3（with meaning autocomplete 变体承接；FAQ 收录优先于正文）
  { q: 'What do Roman numeral date tattoos mean?', a: 'The meaning is the date you choose — a birth year, an anniversary, a day worth keeping. Roman numerals add a monumental, carved-in-stone tradition to that date; the numerals themselves don\'t add a second, hidden meaning.' },
];

// R23a — typewriter/graffiti/handwriting/alphabet/morse FAQs (mobi-r23-batch-copy §1–§6；
// 共享题沿用站内惯例 = FAQ 1「Is it free?」原文，专属条与首页/既有页零重复——§8 已核对）
export const FAQ_TYPEWRITER = [
  FAQ_COMMON_FREE,
  { q: 'What\'s the best typewriter font for a tattoo?', a: 'Two routes work well: Courier Prime is a clean, even monospace that stays crisp at small sizes, while Special Elite has the worn, inked-key character of an actual old machine. Preview both with your own text — the right pick depends on whether you want tidy or weathered, and neither is right for everyone.' },
  { q: 'Do typewriter tattoos age well?', a: 'Typewriter faces run even, medium-weight strokes — closer to plain block print than to delicate scripts, with no thin hairlines to blur and no dense fills to muddy. How any tattoo holds up depends mostly on size and placement, so ask your artist what stroke weight holds at the size you have in mind.' },
  { q: 'Should a typewriter tattoo be all caps?', a: 'All caps reads cleanly and keeps the machine-page look — many quotes and dates are set that way. Lowercase is closer to how a real typed page looked and feels quieter on the skin. Type your text both ways in the preview above and compare before you decide.' },
  { q: 'How big should a typewriter tattoo be?', a: 'Monospaced letters sit wider than condensed scripts, so the same words need a bit more room — especially dates and longer quotes. Check the minimum readable letter size for your placement on the <a href="/tattoo-size-chart/">tattoo size chart</a>, then preview your full text before your appointment.' },
];

export const FAQ_GRAFFITI = [
  FAQ_COMMON_FREE,
  { q: 'What\'s the difference between graffiti and Chicano lettering?', a: 'Graffiti lettering comes from street writing — tags, bubble letters, wildstyle — with thick strokes, hard contrast, and letters that lean into each other. Chicano script comes from West Coast pen-and-ink lettering: fine lines and bold rounded script that flows like handwriting. Graffiti reads like a wall; Chicano reads like a signature.' },
  { q: 'What are good graffiti fonts for tattoos?', a: 'This page previews Sedgwick Ave — a loose, marker-tag look — and Bungee, a solid architectural block face. Both suit big words and names; neither suits tiny text. Compare them with your own words in the preview before choosing — honest picks, not a ranked list.' },
  { q: 'Do graffiti tattoos work for small words?', a: 'Rarely. Graffiti styles are dense by design — thick strokes and interlocking shapes need width to stay readable, and at wrist scale they close into a smudge. For a small word, fine line or typewriter lettering holds up better; give graffiti a forearm-or-larger placement (see the <a href="/tattoo-size-chart/">size chart</a>).' },
  { q: 'Are graffiti fonts free to use?', a: 'For personal tattoo previews, yes — previewing, copying, and downloading on this page is free for personal use with your artist. For anything commercial, licensing varies by font: check the license noted on each style before you use it outside a tattoo.' },
];

export const FAQ_HANDWRITING = [
  FAQ_COMMON_FREE,
  { q: 'Can I use my own handwriting for a tattoo?', a: 'Yes — the process is the same as for a loved one\'s: write your word or signature a few times on plain paper, photograph the cleanest one flat and evenly lit, and take it to your artist. They trace your actual strokes into a stencil; no font is involved.' },
  { q: 'How do I turn a loved one\'s handwriting into a tattoo?', a: 'Photograph or scan the handwriting in flat, even light. Take that image to a tattoo artist, who traces the strokes and builds a stencil from them. Agree on size and placement — script needs room to stay readable — then bring the original sample to your appointment. The artist inks the traced strokes, not a font.' },
  { q: 'Which font looks most like real handwriting?', a: 'Caveat is quick and pen-like; Kalam is slower and more even, like neat print handwriting. Neither is a copy of anyone\'s hand — they\'re fonts that read as personal writing. Preview your text in both; for an exact hand, bring a photo of the real thing to your artist instead.' },
  { q: 'How small can a handwriting tattoo be?', a: 'Smaller than block print, but with a real floor: handwriting fonts have thin, irregular strokes that blur if you shrink them too far. Wrist-scale words work when the letters stay open; below that, ask your artist. The <a href="/tattoo-size-chart/">size chart</a> shows minimum letter heights by placement before you decide.' },
];

export const FAQ_ALPHABET = [
  FAQ_COMMON_FREE,
  { q: 'Which tattoo style has the clearest letters A–Z?', a: 'Block, typewriter, and plain script styles keep the most uniform alphabet — every letter from the same shape family at the same weight. Blackletter has the most decorative caps but needs more size to stay readable. Switch styles in the specimen above and compare the full A–Z yourself; clarity depends on size as much as style.' },
  { q: 'How do I see my own name in every alphabet?', a: 'Type your text in the preview bar and switch styles — your words re-render in every alphabet on this page. When one fits, open that style\'s full generator page to download a transparent PNG for your artist.' },
  { q: 'What\'s the most readable lettering for a small tattoo?', a: 'Simple, open, medium-weight letters: fine line at an honest size, plain script, or monospaced typewriter. Dense styles like Old English need more room per letter than a small placement gives. The <a href="/tattoo-size-chart/">size chart</a> lists minimum letter sizes by placement — readable starts there.' },
  { q: 'Do tattoo fonts include numbers and punctuation?', a: 'Most do, but coverage varies: some fonts ship a full A–Z, 0–9, and punctuation set, while others include capitals and basic punctuation only. Each specimen group above shows the digits 0–9 when the font has them — check before you commit to a date or a quote with commas.' },
];

export const FAQ_MORSE = [
  FAQ_COMMON_FREE,
  { q: 'How does the Morse code tattoo generator work?', a: 'Type a name, date, or word, and the page encodes each letter into standard Morse code — A becomes •–, B becomes –•••, and so on — then lays the dots and dashes out in three tattoo layouts sized for wrist, spine, and collarbone. Preview and PNG download are free, no sign-up.' },
  { q: 'How do I check my Morse code tattoo is correct?', a: 'Use the letter-by-letter mapping table on this page: find each letter of your text and match its dots and dashes against your layout, one row at a time. The mapping is standard international Morse code, so any decoder you trust outside this site will read it back the same way.' },
  { q: 'Where\'s the best placement for a Morse code tattoo?', a: 'Long, narrow placements: a single row around the wrist, a column down the spine, or a split line along the collarbone. Morse strings run longer than you expect — count your dots and dashes, then check the minimum sizes on the <a href="/tattoo-size-chart/">size chart</a> before you commit.' },
  { q: 'What do dot-and-dash tattoos mean?', a: 'Whatever you encoded. Morse code carries no meaning of its own — the message is your name, date, or word, and the dots and dashes are just how it\'s written down. People choose it for the quiet, private look: only someone who decodes it knows what it says.' },
];

// strat-2026-12-07-4bc23dc3 — gothic font generator 工具变体页专属 FAQ（brief §4：≥3 条；5 问沿用每风格页惯例）
export const FAQ_GOTHIC = [
  FAQ_COMMON_FREE,
  { q: 'Can I copy and paste the gothic letters?', a: 'Yes. The Copy button puts the styled lettering on your clipboard as Unicode characters — free, no sign-up — and it pastes into bios, messages, and design drafts like regular text. How the glyphs display depends on each app\'s fonts; for the tattoo itself, bring your artist the transparent PNG instead.' },
  { q: 'Is gothic the same as Old English lettering?', a: 'For tattoos, essentially yes — "gothic" is the type-world name for the blackletter family, and "Old English" is what tattoo culture calls the same heavy, angular letterforms. The nuance sits in the presets: fraktur faces add flourish where the strictest blackletter stays rigid. See the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> page for the same family under its tattoo name.' },
  { q: 'Can I use the preview for a real tattoo?', a: 'Use it as a direction reference, not a final design — every preview here is a font rendering, not a stencil file. Download the free PNG, agree on size and placement with your artist (the <a href="/tattoo-size-chart/">tattoo size chart</a> lists minimum readable letter sizes by placement), and let them draw the final line work.' },
  { q: 'Which gothic styles are in this generator?', a: 'The gothic presets render your text in UnifrakturMaguntia (Ironbark), UnifrakturCook (Hellfire), Pirata One (Ravenscourt), and Grenze Gotisch (Cathedral, Kingscross) — the same blackletter family the Old English page previews. Type your word once and compare all of them live before you pick one to bring to your artist.' },
];

// slug → 风格专属 FAQ（build.mjs 风格页使用）
// R23a: moved below the FAQ arrays it references (const TDZ — the mapped arrays
// must be initialized before this object literal evaluates).
export const FAQ_BY_STYLE = {
  'cursive-tattoo-lettering': FAQ_CURSIVE,
  'calligraphy-tattoo-lettering': FAQ_CALLIGRAPHY,
  'old-english-tattoo-lettering': FAQ_OLD_ENGLISH,
  'fine-line-tattoo-lettering': FAQ_FINE_LINE,
  'chicano-tattoo-lettering': FAQ_CHICANO,
  'celtic-tattoo-lettering': FAQ_CELTIC,
  'numbers-tattoo-lettering': FAQ_NUMBERS,
  'typewriter-tattoo-lettering': FAQ_TYPEWRITER,
  'graffiti-tattoo-lettering': FAQ_GRAFFITI,
  'handwriting-tattoo-lettering': FAQ_HANDWRITING,
  'gothic-font-generator': FAQ_GOTHIC,
};

// copy-and-paste 页 = 2 个工具通用问 + 1 个专属问（首屏分流句改写为问句）
//   + 3 个 'fancy text instagram' 类长尾问（R11.8：cp 页口径本就是 bios/captions 的
//   Unicode 文本，motan §3.3 记录该尾意图混有社交 bio 装饰 —— FAQ 承接，不改工具本身）。
export const FAQ_CP = [
  FAQ_FULL[1],
  FAQ_FULL[2],
  { q: 'Is the copied text the same as a tattoo font?', a: 'No — copied text is Unicode characters for profiles and messages. A tattoo font preview is an image of styled lettering; that\'s what you bring to your artist.' },
  { q: 'Can I paste this fancy text into my Instagram or TikTok bio?', a: 'Yes — the rows above are plain Unicode characters, so they paste into bios, captions, and comments like normal text. If a spot shows boxes, that device lacks the glyph; try a different row.' },
  { q: 'Why do some characters show up as boxes or question marks?', a: 'Those characters aren\'t in the font your device uses to display them — every phone ships a different set of Unicode glyphs. Try another row above; the plainer styles render on nearly every device.' },
  { q: 'Is this an Instagram font changer?', a: 'Instagram doesn\'t support custom fonts in text. Tools like this switch your letters to lookalike Unicode characters, which is why they paste anywhere — real font changes only happen inside images.' },
];

export const DISCLOSURE = 'What you see here is a font preview — not a tattoo stencil. See FAQ for what to bring your artist.';
export const FOOTNOTE = 'Font previews rendered with openly licensed fonts — sources & licenses listed on each style. Files are a design reference, not medical advice; your licensed tattoo artist makes the final call. <a href="https://www.saaslineup.com/" target="_blank" rel="noopener" style="display:inline-block;margin:10px 2px 0;padding:4px 10px;font-family:var(--font-mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;border:1px solid rgba(243,238,228,.45);border-radius:2px;color:var(--paper);text-decoration:none">SaaSLineup</a>';

export const WAITLIST_PITCH = 'Get print-ready files — join the waitlist.';
export const WAITLIST_SUB = 'Be first when it launches. Launch offer: one free export with a free account. Email only, no spam.';
export const WAITLIST_FINE = 'We store your email only to notify you at launch. Unsubscribe anytime — see Privacy Policy.';

export const TOAST_COPIED = 'Copied. Paste it anywhere.';
export const TOAST_RENDERING = 'Rendering your file… usually under a minute.';
export const TOAST_MISSING = 'Some characters not available in this font.';
export const FALLBACK_HINT = 'fallback: some characters not available in this font';

// 导出层定位句（PRD §7.1 导出层披露，落 modal 注脚）
export const EXPORT_NOTE = 'Exports are a design reference, not a stencil file — your artist draws the final line work.';

export const STYLES = [
  {
    slug: 'cursive-tattoo-lettering', label: 'Cursive',
    title: 'Cursive Tattoo Lettering Generator – Free Name Preview',
    h1: 'Cursive Tattoo Lettering Generator',
    meta: 'Preview your name in cursive tattoo lettering styles — flowing script fonts for names and quotes. Free to copy or download a transparent PNG.',
    sub: 'Type your text and preview it in cursive tattoo lettering styles. Free to copy and download.',
    answer: 'Cursive tattoo lettering is a flowing, connected script — rounded, personal, and the most-asked-for style for names and short phrases. It reads as one continuous line, which makes it feel handwritten rather than typeset. In tattoo searches it\'s also called script lettering — the terms overlap almost completely. If you came here looking for a script tattoo generator or a cursive text generator, the tool above is both — type and the script previews update live.',
    sections: [
      { h: 'Script vs cursive tattoo fonts — what\'s the difference?', p: 'Mostly the label. "Script" is the umbrella term for any flowing, connected lettering; "cursive" is its most common subset in tattoo searches; "handwriting" usually means a looser, more casual version with fewer perfect joins. For a tattoo they all point at the same counter — the script tattoo fonts on this page preview all three looks, from formal script (Alex Brush, Parisienne) to casual handwriting (Dancing Script).' },
      { h: 'Where cursive lettering works best', p: 'Names, dates, and short phrases read best — the connected strokes keep them legible at arm\'s length. Forearm and ribcage placements suit the long flowing lines; very small spots call for simplified scripts with fewer joins.' },
      { h: 'Cursive vs. neighboring styles', p: 'Compared with <a href="/calligraphy-tattoo-lettering/">calligraphy lettering</a>, cursive is lighter and more casual — calligraphy adds formal weighted strokes and flourishes. Against <a href="/fine-line-tattoo-lettering/">fine line lettering</a>, cursive keeps connected flow where fine line is thin, minimal, and unconnected. And at the heavy end of the spectrum, the <a href="/gothic-font-generator/">Gothic font generator</a> previews the blackletter family — dense, angular letterforms that read as the classic counterpart to a flowing script name. And when you want a full design mock — ink, background, a file for your artist — the <a href="/tattoo-design-generator/">tattoo design generator</a> previews your text on a canvas with PNG/SVG export.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'cursive',
  },
  {
    slug: 'calligraphy-tattoo-lettering', label: 'Calligraphy',
    title: 'Calligraphy Tattoo Lettering Generator – Free Preview',
    h1: 'Calligraphy Tattoo Lettering Generator',
    meta: 'Type a word or quote and see it in calligraphy tattoo lettering styles — formal strokes for quotes and memorials. Free preview, copy and download.',
    sub: 'Type your text and preview it in calligraphy tattoo lettering styles. Free to copy and download.',
    answer: 'Calligraphy tattoo lettering uses formal, weighted strokes with dramatic thick-and-thin contrast and flourishes — the lettering equivalent of a formal invitation. It suits quotes, memorials, and phrases that need presence.',
    sections: [
      { h: 'Where calligraphy lettering works best', p: 'Quotes, memorial phrases, and longer text read best — the weighted strokes hold up across the chest or upper arm. Very long pieces may need simplified swashes so the flourishes don\'t blur into each other.' },
      { h: 'Calligraphy vs. neighboring styles', p: 'Compared with <a href="/cursive-tattoo-lettering/">cursive lettering</a>, calligraphy is more formal and dramatic — cursive stays light, rounded, and personal. Both are scripts; the difference is stroke weight and occasion.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'calligraphy',
  },
  {
    slug: 'old-english-tattoo-lettering', label: 'Old English',
    title: 'Old English Tattoo Lettering Generator – Free Preview',
    h1: 'Old English Tattoo Lettering Generator',
    meta: 'Generate Old English tattoo lettering from your text — heavy blackletter styles for bold words and names. Free preview, copy and PNG download.',
    sub: 'Type your text and preview it in Old English tattoo lettering styles. Free to copy and download.',
    answer: 'Old English tattoo lettering is blackletter — dense, heavy letterforms with sharp angular strokes, the classic style for bold single words. Its roots go back to medieval European manuscripts, which is why it reads as timeless rather than trendy. It\'s the style most often searched for as gothic tattoo fonts or blackletter lettering — same family, different labels.',
    sections: [
      { h: 'Gothic tattoo fonts and Old English — same family?', p: 'Yes. "Gothic" is the type-world name for the blackletter family; "Old English" is what tattoo culture calls the same heavy, angular letterforms. If you searched gothic tattoo lettering, gothic tattoo fonts, or gothic tattoo alphabet, you\'re looking for the presets on this page — try your word in UnifrakturMaguntia (Ironbark), UnifrakturCook (Hellfire), Pirata One (Ravenscourt) and Grenze Gotisch (Cathedral, Kingscross) for the classic gothic look. For a page titled around the search term itself, the dedicated <a href="/gothic-font-generator/">gothic font generator</a> previews the same blackletter presets with one-click copy.' },
      { h: 'Where Old English lettering works best', p: 'Bold single words and short names read best — the density needs room, so neck, stomach, and back placements suit it. Long phrases in blackletter lose legibility fast; cursive or calligraphy fits those better.' },
      { h: 'Sizing an Old English tattoo', p: 'Blackletter needs width. The heavy strokes stay crisp for decades, but the dense inner detail is the first thing to soften when the design is too small — a single short word works at forearm scale, a few inches wide, and longer words need proportionally more room. Count your letters, check the <a href="/tattoo-size-chart/arm/">arm size chart</a> or the full <a href="/tattoo-size-chart/">tattoo size chart</a>, then preview the exact word above before you book. Torn between font families for it? The <a href="/tattoo-design-font-generator/">tattoo design font generator guide</a> compares them for readability, spacing, and placement fit.' },
      { h: 'The Old English alphabet — capitals, lowercase, and the letters to watch', p: 'Blackletter capitals carry the page: ornate, angular, and wider than the lowercase beneath them, so a name set in Old English reads best when the first letter gets room to breathe. Lowercase forms are denser and more uniform — good mid-word rhythm, easy to blur small.\n\nTwo letters trip people up in every blackletter face: capital I can shed the marks that separate it from J, and lowercase n and u rotate into each other in the densest presets. The <a href="/tattoo-lettering-alphabet/">lettering alphabet page</a> shows every A-to-Z glyph in the engines above, side by side, so you can check your own letters before committing.' },
      { h: 'A working history — manuscripts, print, and tattoo parlors', p: 'These letterforms were cut for medieval European manuscripts, where dense gothic script packed the most words onto costly parchment. Printers carried the style into early European books, and the name "Old English" comes from the type foundries that sold blackletter as the face of English printing. Tattoo culture picked it up in the early 1900s — bold, unmistakable words for sailors and sideshow letterers — and it has stayed the classic since.\n\nWhat the history gives you is durability of taste: blackletter reads as tradition rather than trend, which is why a bold single word set in it ages better culturally than most novelty styles.' },
      { h: 'Old English vs. neighboring styles', p: 'Compared with <a href="/chicano-tattoo-lettering/">Chicano lettering</a>, Old English is rigid and manuscript-like where Chicano script keeps flow and shading. Against <a href="/calligraphy-tattoo-lettering/">calligraphy</a>, blackletter is denser and heavier — no light strokes at all.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'old english',
  },
  {
    // strat-2026-12-07-4bc23dc3 — tool_variant：gothic font generator
    // （SEO 契约 docs/shipsite/changes/strat-2026-12-07-4bc23dc3-seo-brief.md §3–§6；
    // preset 沿用 gothic/blackletter 家族现有的 'old english' 分类 —— gothic 与 Old English
    // 同为 blackletter 家族，站内无独立 gothic data-cat，工具区渲染同一组 blackletter 预设）
    slug: 'gothic-font-generator', label: 'Gothic',
    title: 'Gothic Font Generator — Free Tattoo Lettering Preview',
    h1: 'Gothic Font Generator',
    meta: 'Type your text and preview it in gothic font styles for free. Copy the lettering instantly and explore more tattoo lettering styles on Tattoo Lettering.',
    sub: 'Type your text and preview it in gothic font styles. Free to copy and download.',
    answer: 'A gothic font generator turns your text into gothic lettering — the heavy, angular blackletter style also known as Old English — right in your browser. Type a name, a word, or a date and the <a href="/">Tattoo Lettering</a> preview updates as you type; copy the styled text with one click — no account, no sign-up.',
    sections: [
      { h: 'How to use the gothic font generator', p: 'Three steps: type your text into the input above, compare the gothic styles as they re-render live, then copy the lettering or download a transparent PNG for your artist. Everything renders inside your browser — your text never leaves your device — and no step needs an account or sign-up.' },
      { h: 'Gothic tattoo lettering styles', p: 'Gothic letterforms share one visual signature: sharp angular strokes, strong vertical stress, and densely packed verticals that read best at bold sizes. On this site the gothic family lives on the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> page — "gothic" is the type-world name for the same blackletter presets (UnifrakturMaguntia, UnifrakturCook, Pirata One, Grenze Gotisch), so both pages preview the same letterforms under different labels.' },
      { h: 'Copying your gothic letters', p: 'The Copy button gives you the styled text as Unicode characters — gothic letters copy and paste into bios, messages, and design drafts like normal text. The PNG download is an image of the lettering, and that is what you bring to a tattoo artist. Both are free for personal use; see the <a href="/terms/">terms</a> for what the exports are for.' },
      { h: 'What is a gothic font?', p: 'A gothic font is a blackletter face — the manuscript-derived style of medieval European script, with pointed, vertical, densely set letterforms. In type classification "gothic" names the family; tattoo culture usually calls the same letterforms "Old English." Neither label changes the glyphs: type your word above and the gothic presets render it in that classic heavy style.' },
      { h: 'Explore more styles', p: 'Gothic lettering is one voice among many — compare it against <a href="/cursive-tattoo-lettering/">cursive tattoo lettering</a> for a flowing script, grab fancy text from the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a> page, browse <a href="/lettering-styles/">all lettering styles</a> side by side, or see what <a href="/rune-tattoo-meanings/">rune tattoo meanings</a> bring to coded lettering. Ready to mock up the full design — ink color, background, a file you can print? The <a href="/tattoo-design-generator/">tattoo design generator</a> renders your word on a canvas with PNG/SVG export.' },
    ],
    preset: 'old english',
  },
  {
    slug: 'fine-line-tattoo-lettering', label: 'Fine Line',
    title: 'Fine Line Tattoo Lettering Generator – Free Preview',
    h1: 'Fine Line Tattoo Lettering Generator',
    meta: 'Preview your text in fine line tattoo lettering — thin, minimal single-needle styles for names and dates. Free to copy and download.',
    sub: 'Type your text and preview it in fine line tattoo lettering styles. Free to copy and download.',
    answer: 'Fine line tattoo lettering is thin, minimal, and precise — single-needle work with delicate strokes and no heavy shading. It suits small names, dates, and quiet placements where a bold script would overwhelm.',
    sections: [
      { h: 'Where fine line lettering works best', p: 'Small names and dates read best — wrist, finger, and behind-ear placements suit the thin strokes. Note that very fine lines can spread slightly over time; your artist can advise on what holds up at the size you want.' },
      { h: 'Fine line vs. neighboring styles', p: 'Compared with <a href="/cursive-tattoo-lettering/">cursive lettering</a>, fine line is thinner and often unconnected — cursive keeps a flowing joined script. Fine line prioritizes restraint; cursive prioritizes flow. And at the heavy end of the spectrum, the <a href="/gothic-font-generator/">Gothic font generator</a> is the same tool applied to blackletter lettering.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'fine line',
  },
  {
    slug: 'chicano-tattoo-lettering', label: 'Chicano',
    title: 'Chicano Tattoo Lettering Generator – Free Preview',
    h1: 'Chicano Tattoo Lettering Generator',
    meta: 'Type your name and preview it in Chicano tattoo lettering styles — bold script with West Coast roots. Free to copy and download.',
    sub: 'Type your text and preview it in Chicano tattoo lettering styles. Free to copy and download.',
    answer: 'Chicano tattoo lettering is a bold, flowing script style that grew out of 1960s–70s Chicano art and pachuco culture in the American West — heavy downstrokes, tall capitals and dramatic shadows, traditionally inked single-needle in black and grey. It remains the classic choice for names and homage phrases. On font sites the same look is often filed under gangster tattoo fonts or gangster lettering — a label for the look, not the tradition it came from.',
    sections: [
      { h: 'Where Chicano lettering works best', p: 'Names, dates, and short homage phrases read best — the bold downstrokes keep them legible at arm\'s length. Chest and upper-arm placements suit the wide swashes; smaller spots call for simplified versions.' },
      { h: 'Chicano vs. neighboring styles', p: 'Compared with <a href="/cursive-tattoo-lettering/">cursive lettering</a>, Chicano script is heavier and more angular, with stronger shading; cursive stays light and rounded. Against <a href="/old-english-tattoo-lettering/">Old English blackletter</a>, Chicano keeps a script\'s flow where blackletter is dense and rigid. Search "gangster tattoo fonts" and you\'ll meet both faces of that label — the flowing script above and the blackletter it shares a block with; "gangsta" is just the other spelling of the same search.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'chicano',
  },
  {
    // R13.6 M1 — moyin-new-urls-seo-v0 §1.1 定稿（Title/H1/Meta 逐字）
    slug: 'celtic-tattoo-lettering', label: 'Celtic',
    title: 'Celtic Tattoo Lettering Generator – Free Preview',
    h1: 'Celtic Tattoo Lettering Generator',
    meta: 'Type a name or phrase and preview it in Celtic tattoo lettering styles — uncial and insular fonts with Irish roots. Free to copy and download.',
    sub: 'Type your text and preview it in Celtic tattoo lettering styles. Free to copy and download.',
    answer: 'Celtic tattoo lettering draws on uncial and insular scripts — the rounded, looping letterforms of medieval Irish and Scottish manuscripts like the Book of Kells. Softer and more open than blackletter, it suits names, heritage words, and tributes with an Irish feel.',
    sections: [
      { h: 'Where Celtic lettering works best', p: 'Names, single words, and short tributes read best — the open, rounded letterforms stay legible where denser styles blur. Forearm and chest placements suit the looping ascenders; very small spots call for simplified versions with fewer bows. Celtic lettering is about the fonts — for what the symbols mean, see our <a href="/celtic-tattoo-meanings/">Celtic tattoo meanings</a> guide.' },
      { h: 'Celtic vs. neighboring styles', p: 'Compared with <a href="/old-english-tattoo-lettering/">Old English lettering</a>, Celtic is rounder and more open where blackletter is dense and angular — think manuscript curves against hard edges. The two share medieval roots but carry very different weight. For dates and memorial numbers, the <a href="/numbers-tattoo-lettering/#roman-numeral-dates">tattoo numbers page</a> renders dates and years in matching heavy styles, with a Roman numeral date converter for birthdays and anniversaries.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'celtic',
  },
  {
    // R13.6 M1 — moyin-new-urls-seo-v0 §1.2 定稿（URL /numbers-tattoo-lettering/ 依墨引§1「沿用 {style}-tattoo-lettering/ 模式」；Title/H1/Meta 逐字）
    slug: 'numbers-tattoo-lettering', label: 'Numbers',
    title: 'Tattoo Numbers Generator – Fonts for Dates & Numerals',
    h1: 'Tattoo Numbers Generator',
    meta: 'Preview dates, years and lucky numbers in tattoo number fonts — blackletter, roman and script numerals. Free to copy and download.',
    sub: 'Type a date, year, or number and preview it in tattoo number fonts. Free to copy and download.',
    answer: 'Tattoo numbers cover three looks: heavy blackletter numerals for birth years and memorial dates, bold script digits for lucky and jersey numbers, and Roman numerals for dates you want to feel timeless. Type yours above and see it in each style — you render the numbers you already have in mind.',
    sections: [
      { h: 'Dates and years in blackletter numerals', p: 'Birth years and memorial dates are the classic number tattoo, usually set in the same heavy letterforms as <a href="/old-english-tattoo-lettering/">Old English lettering</a> — the dense strokes keep a year crisp for decades. Memorial dates often travel with a name; for heritage name styles, see <a href="/celtic-tattoo-lettering/">Celtic lettering</a>. A little spacing between digits helps long dates stay readable.' },
      { h: 'Lucky numbers, jersey digits, and Roman numerals', p: 'Single lucky numbers and jersey digits suit bold script styles with weight and swing; Roman numerals stay timeless in classical letterforms. Type your numerals exactly as you want them inked — or enter your date in the <a href="#roman-numeral-dates">Roman numeral converter</a> below and copy the result straight into the preview. Small, quiet numbers also pair well with <a href="/fine-line-tattoo-lettering/">fine line lettering</a>.' },
      // R23a — moyin-r22-outlines §5 / mobi-r23-batch-copy §5.1（H3 锚 = 全站唯一 roman 转换落点；
      // build.mjs 在首段与后续段之间注入转换器组件，roman: true 标记）
      { h: 'Roman numeral date converter — dates, birthdays & anniversaries', anchor: 'roman-numeral-dates', roman: true, p: 'Pick a date — month, day, and year — and the converter turns it into Roman numerals, laid out six ways: full date with separators, year only, stacked lines, and compact single-line forms. Each layout shows its letter count, so you can judge at a glance how much skin a MCMXCVIII birthday needs versus a bare MCMXCVIII year.\n\nRead the result before you ink it: check the year against the birth year you know, letter by letter. The numerals are the standard Roman set — the converter does the mapping; you confirm it.\n\nWhat does a Roman numeral date tattoo mean? The meaning is the date itself — a birth, a wedding, a day you don\'t want to forget. Roman numerals add the look of a carved monument: letters set in stone, meant to outlast the year they mark. The numerals carry no hidden second meaning.\n\nLong numeral strings read wider than you expect — match the letter count to the minimum sizes on the <a href="/tattoo-size-chart/">tattoo size chart</a>, and see <a href="/fine-line-tattoo-lettering/">fine line lettering</a> if you want a quiet, thin-line setting for the date.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the numerals at true size before stenciling.' },
    ],
    preset: 'numbers',
    // R23a — roman numeral date converter lives on this page (moyin-r22-outlines §5):
    // romanyear chip upgrades to a date input entry, converter card injected into the
    // grid, H3 section anchor #roman-numeral-dates. Rendered by build.mjs.
    roman: true,
  },
  {
    // R23a — moyin-r22-outlines §1 / mobi-r23-batch-copy §1（Title/H1/Meta/sub 逐字）
    slug: 'typewriter-tattoo-lettering', label: 'Typewriter',
    title: 'Typewriter Tattoo Lettering Generator – Free Preview',
    h1: 'Typewriter Tattoo Lettering Generator',
    meta: 'Preview your name, dates and quotes in typewriter tattoo lettering — monospaced, Courier-style fonts with a vintage literary look. Free to copy and download.',
    sub: 'Type your text and preview it in typewriter tattoo lettering styles. Free to copy and download.',
    answer: 'Typewriter tattoo lettering uses monospaced fonts — every letter and space the same width, like a page from an old machine. Courier-style faces give names, dates, and quotes a vintage, literary feel that suits memorial pieces. This page previews your text in typewriter tattoo fonts — free to copy and download.',
    sections: [
      { h: 'Why typewriter lettering works for tattoos', p: 'Every character in a typewriter face occupies the same width, so dates line up under names and long quotes break into clean, even rows without any hand-tuning. That built-in alignment is why typed pages look orderly — and why typewriter lettering transfers to skin as a quiet, deliberate block of text.\n\nThe look also carries mood: monospaced type reads as documents, letters, and manuscripts, which makes it a natural fit for memorial dates, lines from books, and short vows. It whispers rather than shouts.\n\nOne honest trade-off: equal-width letters are wider than condensed scripts, so the same text takes more skin. Preview your quote at full length before deciding on placement.' },
      { h: 'Typewriter vs. neighboring styles', p: '<b>vs. cursive</b> — <a href="/cursive-tattoo-lettering/">cursive</a> joins letters in one flowing stroke and prioritizes movement; typewriter keeps every letter separate and identical in width. Cursive suits names with swing; typewriter suits documents and dates.\n\n<b>vs. fine line</b> — <a href="/fine-line-tattoo-lettering/">fine line</a> is about stroke weight — thin, single-needle minimalism; typewriter is about letter structure — even, machine-set spacing. The two can overlap in quietness, but they solve different problems.\n\n<b>vs. Old English</b> — <a href="/old-english-tattoo-lettering/">Old English</a> is dense blackletter built for bold single words at scale; typewriter is light, open, and built for strings of text. One is a shout, the other a typed note.' },
      { h: 'Typewriter numbers, dates and initials', p: 'Monospaced digits are the quiet strength of this family: 1 9 9 8 or a full birthdate sits in a neat row, every numeral identical in width, and dates align perfectly under a name — the alignment typists got for free and scripts never do. Initials with wide letter-spacing (J . D .) read cleanly at small sizes.\n\nFor more on setting numbers — lucky digits, jersey numbers, bold versus light numeral styles — see the <a href="/numbers-tattoo-lettering/#roman-numeral-dates">numbers tattoo lettering</a> page.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'typewriter',
    presets: [['All-caps name', 'JAMES'], ['A date', '6·21·1998'], ['Initials', 'J . D .']],
  },
  {
    // R23a — moyin-r22-outlines §2 / mobi-r23-batch-copy §2（Title/H1/Meta/sub 逐字）
    slug: 'graffiti-tattoo-lettering', label: 'Graffiti',
    title: 'Graffiti Tattoo Lettering Generator – Free Preview',
    h1: 'Graffiti Tattoo Lettering Generator',
    meta: 'Preview your name and words in graffiti tattoo lettering — tag, bubble and wildstyle-inspired fonts with street energy. Free to copy and download.',
    sub: 'Type your text and preview it in graffiti tattoo lettering styles. Free to copy and download.',
    answer: 'Graffiti tattoo lettering borrows from street writing: quick tags, rounded bubble letters, and interlocking wildstyle pieces. Thick strokes and high contrast give a name or a single word immediate punch. This page previews your text in graffiti-inspired tattoo fonts — free to copy and download.',
    sections: [
      { h: 'Graffiti vs. Chicano lettering — what\'s the difference?', p: 'They come from different traditions, and it shows in every stroke.\n\n<b>Graffiti lettering</b> grows out of street writing — tags thrown up fast, bubble letters rounded for speed, wildstyle pieces where letters interlock and overlap. Strokes are thick, contrast is hard, and the energy is the wall, not the page.\n\n<b><a href="/chicano-tattoo-lettering/">Chicano lettering</a></b> grows out of West Coast pen-and-ink tradition — fine single-stroke lines and bold rounded script, the lettering of placas and lowrider culture. It flows like handwriting; graffiti stacks like architecture.\n\nIf your reference photo is a wall or a train car, you want graffiti. If it\'s a script name on a forearm, you want the Chicano page. For the third bold tradition — blackletter weight — see <a href="/old-english-tattoo-lettering/">Old English</a>.' },
      { h: 'Where graffiti lettering works best', p: 'Graffiti styles are built big. Single power words, a name across the forearm, a phrase laid over the back or upper arm — these are the placements where thick strokes and interlocking letters have room to read. Shrunk to wrist scale, the shapes close up and blur together.\n\nBefore you commit, count your letters and check the minimum sizes for <a href="/tattoo-size-chart/arm/">arm</a> and <a href="/tattoo-size-chart/">back</a> placements on the size chart, then preview the word at full length here.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.' },
    ],
    preset: 'graffiti',
    presets: [['Tag name', 'NEO'], ['Street phrase', 'STAY GOLD'], ['One big word', 'LOYAL']],
  },
  {
    // R23a — moyin-r22-outlines §4 / mobi-r23-batch-copy §4（Title/H1/Meta/sub 逐字）。
    // 混合页：build.mjs 自定义渲染（上半工具 Caveat/Kalam，下半亲笔指南 + HowTo schema）。
    slug: 'handwriting-tattoo-lettering', label: 'Handwriting', custom: 'handwriting',
    title: 'Handwriting Tattoo Lettering Generator + Real Script Guide',
    h1: 'Handwriting Tattoo Lettering Generator',
    meta: 'Preview your name in handwriting tattoo fonts, or learn how to turn a loved one\'s real handwriting into a tattoo — photo tips, sizing and artist prep.',
    sub: 'Type your text and preview it in handwriting tattoo lettering styles — or bring a loved one\'s real handwriting. Free to copy and download.',
    answer: 'Handwriting tattoo lettering uses fonts that look like everyday personal writing — loose, print-like letters, not a flowing joined script. It suits signatures, short notes, and a parent\'s or child\'s hand. Type your text to preview it, or read on for turning real handwriting into a tattoo.',
    sections: [
      { h: 'Handwriting vs. cursive lettering', p: 'Handwriting and <a href="/cursive-tattoo-lettering/">cursive</a> both read as "personal," but they are different structures. Cursive is a joined script — one continuous stroke, round and flowing, built for names with movement. Handwriting here means print-like personal writing: separate letters, uneven slants, the way a person actually fills out a form or signs a card.\n\nIf you\'re searching "script tattoo font," you almost certainly want the cursive page — that\'s where script lives on this site. Stay here if your reference is a handwritten note, a signature, or a recipe card.' },
      { h: 'How do I turn a loved one\'s handwriting into a tattoo?', anchor: 'turn-handwriting-into-tattoo', p: 'Photograph or scan the handwriting in flat, even light. Take that image to a tattoo artist, who traces the strokes and builds a stencil from them. Agree on size and placement — script needs room to stay readable — then bring the original sample to your appointment. The artist inks the traced strokes, not a font.', steps: [
        ['Photograph the sample.', 'Flat page, even light, no shadow across the strokes — a phone photo is fine.'],
        ['Take it to your artist.', 'They trace the actual strokes and clean them into a workable stencil.'],
        ['Set size and placement together.', 'Handwriting needs more room than block print to stay readable on skin.'],
        ['Bring the original to the studio.', 'The artist works from the traced stencil — and having the real sample on hand settles any question about a loop or a crossing.'],
      ] },
      { h: 'Preparing a handwriting sample', p: 'If the person can still write, ask for the word or signature a few times on plain white paper with a dark pen — you\'ll pick the cleanest one. If you\'re working from an existing card or letter, photograph the exact line you want, not the whole page, and keep the camera parallel to the paper so the strokes don\'t skew.\n\nWhat matters is contrast and completeness: every stroke\'s start and end visible, no folds or glare crossing the letters. You don\'t need to clean it up — tracing is your artist\'s job, and they\'d rather have an honest photo than a smoothed one.' },
      { h: 'Best placements for handwriting tattoos', p: 'Handwriting runs thin and uneven, so it wants calm, low-friction placements with room for a line of text: the <a href="/tattoo-size-chart/wrist/">wrist</a> and inner forearm for signatures and short phrases, the chest or upper arm for longer lines. Fingers and high-rub spots wear thin strokes down fastest — see the size chart before you fall in love with a spot.' },
      { h: 'Bringing it to your artist', p: 'The preview above is a font rendering, not a stencil file — that\'s true for every generator. Bring a transparent PNG or a screenshot of 2–3 styles you like; your artist redraws the lettering at true size before stenciling.\n\nFor real handwriting, add one thing: bring the photo or the original itself, so the artist traces the actual strokes rather than restyling them.' },
    ],
    preset: 'handwriting',
    presets: [['Signature', 'Laura'], ['Short phrase', 'forever yours'], ['Kids\' note', 'love mom']],
  },
  {
    // R23a — moyin-r22-outlines §3 / mobi-r23-batch-copy §3（Title/H1/Meta/sub/answer 逐字）。
    // 聚合页：A–Z specimen 网格 + 风格切换器由 build.mjs 自定义渲染（custom 跳过通用模板）。
    slug: 'tattoo-lettering-alphabet', label: 'Alphabet', custom: 'alphabet',
    title: 'Tattoo Lettering Alphabet – A to Z in 20+ Free Styles',
    h1: 'Tattoo Lettering Alphabet',
    meta: 'See every letter from A to Z in 20+ tattoo lettering styles — cursive, Old English, Chicano and more. Compare glyphs side by side, then preview your own text free.',
    sub: 'See every letter from A to Z in 20+ tattoo lettering styles — then preview your own text free.',
    answer: 'A tattoo lettering alphabet shows every letter from A to Z in one style, side by side. Instead of judging a font by a single word, you see the full glyph set — how the capital R, the lowercase g, and the digits read together — before you take a style to your artist.',
    sections: [
      // pairs: true → build.mjs injects the real-glyph pair comparison grid after the intro line
      { h: 'Easily confused letters', pairs: true, p: 'Some letter pairs trip up every style — check them before you ink, not after:\n\n<b>Capital I and J</b> — in script and blackletter faces the J often loses its hook and reads as an I. Compare them side by side in the specimen above, in the style you actually plan to use.\n\n<b>Lowercase n and u</b> — in rounded scripts these two are rotations of each other; a word like moon can wobble. Look at both letters in your style before committing.\n\n<b>Lowercase u and v</b> — in some scripts the u\'s tail vanishes and the pair becomes identical. If your text contains either, zoom the specimen and check.\n\nThe pairs above are shown in real rendered glyphs from the engine — what you compare is what your artist starts from.' },
      { h: 'How to test your letters before inking', p: 'Don\'t judge a style by the alphabet alone — test it on your text:', steps: [
        ['', 'Type your exact word, name, or date in the preview bar.'],
        ['', 'Switch through the styles and watch the letters that matter most in your text — your R, your g, your digits.'],
        ['', 'Zoom to the size you actually plan to ink; readability at real scale is the only test that counts.'],
        ['', 'Found your style? Open its generator page and download a transparent PNG for your artist.'],
      ] },
      { h: '', p: 'Still choosing between styles rather than letters? The <a href="/lettering-styles/">lettering styles</a> page compares all of them side by side. Just want fancy text for a bio? Use the <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tool</a> — those are Unicode characters, not fonts. Deciding the font itself — readability, spacing, placement fit? The <a href="/tattoo-design-font-generator/">tattoo design font generator guide</a> walks the choice, then hands off to the full generator.' },
    ],
  },
  {
    // R23a — moyin-r22-outlines §6 / mobi-r23-batch-copy §6（Title/H1/Meta/sub/answer 逐字）。
    // 文化簇工具页：3 布局 morse 编码器 + 映射自查表由 build.mjs 自定义渲染。
    slug: 'morse-code-tattoo-generator', label: 'Morse Code', custom: 'morse',
    title: 'Morse Code Tattoo Generator – Names & Dates in Dots and Dashes',
    h1: 'Morse Code Tattoo Generator',
    meta: 'Turn a name, date or word into Morse code dots and dashes and preview it as a tattoo — layouts sized for wrist, spine and collarbone. Free, no sign-up.',
    sub: 'Turn a name, date, or word into Morse code dots and dashes — preview it as a tattoo, sized for wrist, spine, and collarbone. Free, no sign-up.',
    answer: 'A Morse code tattoo turns a name, date, or short word into dots and dashes — the letter-by-letter encoding used in telegraphy for over a century. Read as quiet rows of marks, it stays a message only you can decode. This page renders your text with a standard, verifiable letter-to-code mapping.',
    sections: [
      { h: 'Morse code vs. runes and coded tattoos', p: 'This site\'s writing-systems pages cover two kinds of "coded" lettering, and they work differently.\n\n<a href="/viking-tattoo-generator/">Viking runes</a> are an ancient alphabet — the page renders your Latin text into rune glyphs, and it\'s honest that the mapping is approximate: rune sets don\'t cover every English sound. Morse code is a modern encoding — every letter has one exact, standard sequence (A is always •–), the same today as when telegraph operators used it.\n\nSo: runes if you want the ancient look, Morse if you want a message that decodes the same way for anyone who reads it. For the full tour of alphabets and scripts, see the <a href="/writing-systems/">writing systems</a> page.' },
      { h: 'Where Morse code tattoos work best', p: 'Morse code runs in long, narrow rows of marks, so it suits linear placements: a single row around the wrist, a vertical column down the spine, or a split line along the collarbone. Count your dots and dashes first — a name and a date take more line than you\'d expect — then match the count to the minimum sizes on the <a href="/tattoo-size-chart/wrist/">wrist size chart</a>.' },
      // morseTable: true → build.mjs injects the A–Z + 0–9 mapping grid after the intro paragraph
      { h: 'Reading and verifying your Morse code', morseTable: true, p: 'Don\'t take a generator\'s word for it — check your own tattoo. The table below maps every letter to its standard dots and dashes. Find each letter of your text, match it against your chosen layout row by row, and you\'ve verified the code yourself. The same honesty rule as our <a href="/viking-tattoo-generator/">rune page</a>: this page renders and maps letters; the meaning is whatever you encoded, and the mapping is yours to verify.' },
    ],
  },
];

// style → unicode-map.js key. Labels keep the tattoo naming; each row renders
// its Unicode transformation (never raw text) — see unicode-map.js.
// CP_LIST — per-row font stack. MathFallbackNote (R11.3): every row appends
// 'Noto Sans Math' BEFORE the generic fallback. The Unicode transforms emit
// Mathematical Alphanumeric code points (U+1D400-1D7FF + Letterlike U+2100-214F)
// which the showcase families do not cover — without a self-hosted math fallback
// the rows render blank on Android devices lacking system math glyphs (老板实测).
// Subset: fonts/NotoSansMath-400-normal.woff2 (~40KB, cp-page only, OFL-1.1).
const MATH = "'Noto Sans Math'";
export const CP_LIST = [
  { label: 'Great Vibes',    font: "'Great Vibes'," + MATH + ",cursive",            style: 'boldScript' },
  { label: 'Blackletter',   font: "'UnifrakturMaguntia'," + MATH + ",serif",       style: 'boldFraktur' },
  { label: 'Gothic',        font: "'Pirata One'," + MATH + ",serif",               style: 'fraktur' },
  { label: 'Chicano',       font: "'Yellowtail'," + MATH + ",cursive",             style: 'script' },
  { label: 'Script Bold',   font: "'Kaushan Script'," + MATH + ",cursive",         style: 'boldItalic' },
  { label: 'Fine Script',   font: "'Sacramento'," + MATH + ",cursive",             style: 'italic' },
  { label: 'Metal',         font: "'Metal Mania'," + MATH + ",cursive",            style: 'bold' },
  { label: 'Classic Slant', font: "'Tangerine'," + MATH + ",serif",                style: 'sansBoldItalic' },
];

export const CP_DIVERT = 'These are Unicode characters — great for bios and captions. If you\'re planning a real tattoo, the <a href="/">preview styles on the main generator</a> are closer to what your artist can ink. Looking for <a href="/gothic-font-generator/">gothic letters copy and paste</a>? The gothic generator page renders the blackletter presets with the same one-click copy.';

// ===== 12-11 growth pages (chg_3d0213dbd2e14c53b202 static-build port) =====
// The 12-11 change first shipped these two pages as Next.js App Router files
// (app/**/page.tsx) — a structure this pure-static build (scripts/build.mjs →
// dist/) never renders, so both URLs 404'd in production. They are re-landed here
// as page definitions, rendered by bespoke blocks in scripts/build.mjs: the tool
// page inlines the generator logic from components/tattoo-design-generator/
// TattooDesignGenerator.tsx as static HTML + /tattoo-design-generator/tdg.js; the
// guide page carries the font-choice guide with a live sample board (tdfp.js) and
// links the tool page. Sections follow the STYLES shape (renderSections handles
// the \n\n paragraph splits and steps lists); internal links use the escProse
// allowlist form <a href="/slug/">…</a> — never href="/", which the allowlist
// does not match. Steps texts are esc()'d, so they carry no markup.

export const TDG_PAGE = {
  slug: 'tattoo-design-generator',
  title: 'Tattoo Design Generator — Free Name, Script & Stencil Preview Tool',
  h1: 'Tattoo Design Generator',
  meta: 'Free online tattoo design generator. Type a name or word, pick script, Old English, bold or stencil styles built on real tattoo fonts, preview it live on canvas, then copy the text or export PNG/SVG. Works as a tattoo name generator, tattoo stencil maker and tattoo stencil generator in one place.',
  sub: 'Turn any name, date, or short phrase into a finished-looking lettering concept — pick a style, watch the live canvas preview redraw it in real tattoo fonts, then copy the text or download a PNG or SVG.',
  answer: 'A tattoo design generator turns a name, word, or date into a previewable lettering design right in your browser: pick a style family, tune the font, ink color, background and letter size, then copy the text or export a PNG or SVG for your artist. It is the full-design counterpart to this site\'s lettering generators — the same real font library, plus canvas composition and print-ready exports. No sign-up, and nothing you type leaves your device.',
  sections: [
    { h: 'How to use this tattoo design generator', p: 'Four steps, all free, no account:', steps: [
      ['Type your text.', 'The name, word, or date you want inked — the canvas redraws as you type.'],
      ['Pick a style preset.', 'Script, Old English, Chicano script, fine cursive, bold street, metal, classic serif, typewriter, graffiti, or handwritten.'],
      ['Fine-tune the details.', 'Font, ink color, background (including transparent), and letter size — long words auto-shrink to fit the canvas.'],
      ['Copy or export.', 'Copy the text for your artist, or download the design as a PNG (double resolution) or an SVG with the font embedded.'],
    ] },
    { h: 'A tattoo name generator with fonts artists actually use', p: 'Most name generators show you generic system fonts. This tattoo name generator renders your word in the same library the rest of the site ships: script staples like Alex Brush, Great Vibes, and Yellowtail, blackletter classics like UnifrakturCook and Pirata One, heavy display faces like Bungee and Metal Mania, and typewriter styles like Special Elite. What you preview here is what a real design mock would look like — no sign-up, no watermark, and every render happens on your own device.' },
    { h: 'Use the exports like a tattoo stencil maker', p: 'The PNG downloads at double resolution, so it stays crisp on shop printers. The SVG is true vector with the font embedded inside the file — scale it from a wrist-sized word to a full chest piece without losing a single edge. Print it, mirror it, and trace it with transfer paper, and this page doubles as a lightweight tattoo stencil generator for quick client previews or at-home mockups.\n\nOne honest boundary, the same as every tool on this site: the exports are a design reference, not a tattoo stencil. Your artist redraws the lettering at true size and cuts the actual stencil — see the FAQ below for what to bring them.' },
    { h: 'Which style should you choose?', p: '<b>Script and fine cursive</b> — names, dates, and one-word pieces with movement.\n\n<b>Old English and blackletter</b> — bold, traditional statements with gothic weight; the <a href="/old-english-tattoo-lettering/">Old English tattoo lettering</a> page goes deeper on the family.\n\n<b>Classic serif</b> — timeless Roman capitals that sit well around existing work.\n\n<b>Typewriter</b> — minimal, matchstick-style lettering for small placements.\n\n<b>Bold, metal, and graffiti</b> — loud, contemporary wordmarks with attitude.\n\nStill torn? Export two or three candidates and compare them on paper — the skin-tone background swatch approximates how the ink will read before it settles into your skin.' },
    { h: 'Keep exploring tattoo lettering', p: 'Read the <a href="/tattoo-design-font-generator/">tattoo design font generator guide</a> for a full walkthrough on matching typefaces to placement and skin, browse <a href="/lettering-styles/">lettering styles</a> with examples for every family, or pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>. Need plain-text fonts too? Try the <a href="/tattoo-font-generator-copy-and-paste/">tattoo font generator (copy and paste)</a>.' },
  ],
  faq: [
    FAQ_FULL[0],
    { q: 'Can I use the export as a real tattoo stencil?', a: 'Treat the export as a design reference, not a final stencil. The PNG is high-resolution and the SVG scales to any print size, so your artist can work from either — but they redraw the lettering at true size and cut the actual stencil themselves.' },
    { q: 'How is this different from the copy-and-paste tool?', a: 'The <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tool</a> turns your text into Unicode characters for bios and messages. This page composes a designed image instead: real font files, ink color, background, sizing, and PNG/SVG exports you can print or hand to your artist.' },
    { q: 'Do my text and files leave my device?', a: 'No. Rendering, previewing, and the PNG export all run locally in your browser. The SVG export reads the font file from this site so it can embed it in the file — your text itself is never uploaded anywhere.' },
  ],
};

export const TDFG_PAGE = {
  slug: 'tattoo-design-font-generator',
  title: 'Tattoo Design Font Generator: How to Choose the Right Font for Your Tattoo',
  h1: 'Tattoo Design Font Generator',
  meta: 'A practical guide to choosing tattoo design fonts: style categories, readability, size and spacing, placement fit, common mistakes, and a pre-appointment checklist — plus a live preview board and a free tattoo design generator to render your exact wording.',
  sub: 'A practical guide to choosing tattoo design fonts — style categories, readability, size and spacing, placement fit, common mistakes, and a pre-appointment checklist. Preview your exact wording below, then take the winner to the generator.',
  answer: 'Choosing a tattoo design font comes down to four checks: the style family that carries the mood you want, readability at the final size, spacing that survives healing, and a placement that gives the lettering room. This guide walks each check with real examples, and the live preview board above renders your exact wording in this site\'s font library — when you have a winner, the <a href="/tattoo-design-generator/">tattoo design generator</a> composes it with ink, background, and PNG/SVG exports.',
  sections: [
    { h: 'The main tattoo design font categories', p: 'Tattoo design fonts cluster into six families, and each carries its own mood.\n\n<b>Script and cursive</b> — flowing, connected lettering for names and phrases with movement (Alex Brush, Great Vibes, Yellowtail). The <a href="/cursive-tattoo-lettering/">cursive lettering page</a> covers the family in depth.\n\n<b>Old English and blackletter</b> — dense, angular letterforms for bold single words (UnifrakturCook, UnifrakturMaguntia, Pirata One); the <a href="/old-english-tattoo-lettering/">Old English lettering page</a> goes deeper.\n\n<b>Bold display</b> — chunky caps that read from across the room (Bungee, Metal Mania).\n\n<b>Classic serif</b> — timeless Roman capitals that sit well around existing work (Cinzel, EB Garamond).\n\n<b>Typewriter</b> — even, monospaced lettering for dates and quiet quotes (Special Elite).\n\n<b>Handwriting</b> — personal, print-like writing for signatures and notes (Caveat, Homemade Apple). For a loved one\'s real hand rather than a font, the <a href="/handwriting-tattoo-lettering/">handwriting lettering page</a> covers that route.' },
    { h: 'Readability: judge the font at the final size', p: 'Every font looks crisp on a high-resolution screen; skin is not a screen. Fine hairlines blur first, dense letterforms close up, and ornate capitals lose their detail at small sizes. The rule that matters: preview your exact words at the exact size the tattoo will be, then favor the heavier cut if you are torn — bold strokes hold their edges as skin changes, which is why heavy scripts and blackletter age better than delicate ones. As a rule of thumb, the more decorative the font, the larger the tattoo needs to be.' },
    { h: 'Size and spacing', p: 'Letterspacing is the quiet variable in tattoo design fonts: tight tracking looks sharp on screen and closes up on skin over the years, so give small pieces a little extra room between letters. Match the length of your text to the placement before you commit — a monospaced typewriter face runs wider than a condensed script, and a long quote needs proportionally more skin. The <a href="/tattoo-size-chart/">tattoo size chart</a> lists minimum readable sizes by placement. The generator on the tool page auto-shrinks long words to keep them on the canvas, but shrinking below roughly an inch loses detail no font survives.' },
    { h: 'Placement fit', p: 'Match the ornament level of the font to the spot. Chest, forearm, and thigh pieces give ornate caps and wide scripts room to read; fingers, ribs, and behind-the-ear spots need simplified cuts with fewer flourishes. The placement guides show typical ranges for each spot — the <a href="/tattoo-size-chart/wrist/">wrist</a> and <a href="/tattoo-size-chart/arm/">arm</a> charts are the two most-used — and the <a href="/random-tattoo-placement-generator/">random tattoo placement generator</a> can help if the spot itself is undecided.' },
    { h: 'Common mistakes', p: 'Five mistakes account for most font regret:', steps: [
      ['Choosing by screen beauty alone.', 'Judge the font at the final tattoo size on paper, not at 400px on a phone.'],
      ['Ignoring letterspacing.', 'Tight tracking blurs first; add spacing for anything small.'],
      ['Letting a long quote run in a dense style.', 'Blackletter and heavy display faces need width — switch long text to a lighter script or a typewriter face.'],
      ['Mixing too many families.', 'Two contrasting weights read as a design; three ornate styles read as mush.'],
      ['Skipping the artist check.', 'Fonts are a starting point — your artist redraws the lettering at true size and will simplify details that will not heal well.'],
    ] },
    { h: 'Pre-appointment checklist', p: 'Before you book, tick every line:', steps: [
      ['Previewed your exact wording.', 'Not a sample word — your name, your date, your phrase.'],
      ['Checked readability at final size.', 'Printed the export at real size and read it at arm\'s length.'],
      ['Checked the placement\'s size range.', 'Against the size chart for that spot — linked in the placement section above.'],
      ['Shortlisted 2–3 fonts.', 'Enough to give your artist a direction, not so many that the piece loses focus.'],
      ['Confirmed spelling and capitalization.', 'Out loud, with your artist, before the first line goes in.'],
    ] },
    { h: 'Keep exploring tattoo lettering', p: 'When the font is chosen, the <a href="/tattoo-design-generator/">tattoo design generator</a> renders your wording on a canvas with ink color, background, and print-ready PNG/SVG export. Still comparing families? Browse <a href="/lettering-styles/">lettering styles</a> side by side or pick characters from the <a href="/tattoo-lettering-alphabet/">tattoo lettering alphabet</a>. Need plain-text fonts for a bio? Use the <a href="/tattoo-font-generator-copy-and-paste/">copy-and-paste tool</a>.' },
  ],
  faq: [
    FAQ_FULL[0],
    { q: 'What is a tattoo design font generator?', a: 'It is a tool that previews your exact wording in real tattoo fonts so you can judge a typeface before you commit to it. This page pairs the choosing guide with a live preview board, and the <a href="/tattoo-design-generator/">tattoo design generator</a> is the full tool — ink color, background, sizing, and PNG/SVG exports.' },
    { q: 'Which font styles last longest on skin?', a: 'Heavy, even strokes age best: bold scripts, blackletter, and monospaced typewriter faces keep their edges for decades, while thin hairlines and tight counters blur first. Whatever the style, final size and spacing matter more than the font itself — bigger and a little looser outlasts small and tight.' },
    FAQ_FULL[3],
  ],
};
