#!/usr/bin/env python3
# R15.4 A1+A2+A3+A4 + R15.2 diff #1-#20 落地补丁（原子：任一断言失败即整体报告，不写半截）
# 每项 = (文件, 旧串, 新串, 说明)；先全部检查唯一命中，再统一写入。
import sys, pathlib

ROOT = pathlib.Path('/root/.hermes/mo/tattoo-lettering-generator')
CULTURE = ROOT / 'site-src/src/culture.js'
CONTENT = ROOT / 'site-src/src/content.js'
VERIFY = ROOT / 'site-src/scripts/verify.mjs'
MK_CN = ROOT / 'design-mockups/mockup-culture-chinese.html'
MK_AR = ROOT / 'design-mockups/mockup-culture-arabic.html'
MK_VK = ROOT / 'design-mockups/mockup-culture-viking.html'

EDITS = [
  # ---- culture.js: A1 (tattoo-ready → print-ready, N7 先例口径) ----
  (CULTURE,
   "This page renders them in tattoo-ready font styles — it never translates.",
   "This page renders them in print-ready font styles — it never translates.",
   "A1: chinese prose answer 违禁词改写"),
  # ---- culture.js: R15.2 diff #1-#5 (chinese) ----
  (CULTURE,
   "{ h: 'Five script traditions, one renderer',",
   "{ h: 'Chinese tattoo fonts — five script traditions, one renderer',",
   "#1 chinese 段2标题"),
  (CULTURE,
   "{ h: 'Stroke count and placement', p: 'Characters above 15 strokes lose detail below 3&nbsp;cm on the skin.",
   "{ h: 'Chinese tattoo words and placement — stroke count matters', p: 'Single characters, names, and short words are the classic hanzi tattoo — and stroke count decides size. Characters above 15 strokes lose detail below 3&nbsp;cm on the skin.",
   "#2+#3 chinese 段3标题+首句"),
  (CULTURE,
   "{ h: 'Chinese vs Kanji', p: 'Searching kanji styles?",
   "{ h: 'Chinese vs Kanji', p: 'Chinese characters and Japanese kanji share roots — tattoo lettering treats them as two pages. Searching kanji styles?",
   "#4 chinese 段4前置句"),
  (CULTURE,
   "{ q: 'What if a font is missing one of my characters?', a: 'The card falls back to the closest available weight and flags it — you’ll never get a silent blank box.' },",
   "{ q: 'Which hanzi styles work best for a small tattoo?', a: 'Songti and Kaishu keep every stroke distinct — they hold up at 2–3 cm. Brush and running scripts stay readable too but go bolder below 4 cm; at very small sizes pick the style with the fewest strokes.' },",
   "#5 chinese FAQ 第3问换 small-tattoo 问"),
  # ---- culture.js: diff #6-#7 (kanji) ----
  (CULTURE,
   "{ h: 'One character or a phrase?',",
   "{ h: 'Kanji calligraphy and character count — one or a phrase?',",
   "#6 kanji 段3标题"),
  (CULTURE,
   "which is the honest choice for a Japanese tattoo.' },",
   "which is the honest choice for a Japanese tattoo. Single characters and short compounds preview best — type your verified kanji and compare the brush families side by side.' },",
   "#7 kanji 段1尾增句"),
  # ---- culture.js: diff #8-#9 (arabic) + A2 ----
  # 注：墨笔 diff #8 记录的现行标题 'Names in Arabic lettering' 与实际不符（culture.js/mockup 均为
  # 'Arabic and the Calligraphy page'）；按 §4 意图（name+styles 变体落 H3 级标题）改为定稿标题。
  (CULTURE,
   "{ h: 'Arabic and the Calligraphy page',",
   "{ h: 'Arabic tattoo names and lettering styles',",
   "#8 arabic 段4标题"),
  (CULTURE,
   "produces grammar that a native reader finds absurd. That’s",
   "produces grammar that a native reader finds absurd — even the dots matter, where one missing dot changes the word. That’s",
   "#9 arabic 漏点变义句"),
  (CULTURE,
   "so the ink reads right-to-left, not flipped.' },",
   "so the ink reads right-to-left, not flipped. Some Arabic words carry religious or cultural significance for many people — learn what your text means to others before choosing it for a tattoo.' },",
   "A2: arabic 宗教文本中性提示句（R13.4 §1.4）并入 RTL 段尾"),
  # ---- culture.js: diff #10-#12 (viking) ----
  (CULTURE,
   "for names and single words, Elder Futhark’s 24 letters map cleanly from Latin.' },",
   "for names and single words, Elder Futhark’s 24 letters map cleanly from Latin. Artists call the look norse rune lettering — the page renders both sets.' },",
   "#10 viking 段1增句"),
  (CULTURE,
   "produce gibberish to anyone who can read runes. We render honestly.' },",
   "produce gibberish to anyone who can read runes. We render honestly. For viking letters — names, words, short inscriptions — the mapping above is the honest route.' },",
   "#11 viking 段2增句"),
  (CULTURE,
   "mapping is a close approximation for visual tattoos.' },",
   "mapping is a close approximation for visual tattoos. Map your word above and see how the runes read before you commit.' },",
   "#12 viking FAQ2 答尾行动句"),
  # ---- culture.js: diff #13-#14 (ambigram) ----
  (CULTURE,
   "{ h: 'Free preview, watermark on free export',",
   "{ h: 'Free ambigram preview — watermark on free downloads',",
   "#13 ambigram 段3标题"),
  (CULTURE,
   "{ h: 'Two names, one turn', p: 'Type both names and rotate the preview.",
   "{ h: 'Two names, one turn', p: 'Type both names — one per box — and rotate the preview.",
   "#14 ambigram one per box"),
  # ---- culture.js: diff #15-#16 (tribal) ----
  (CULTURE,
   "expect your artist to adapt spacing at true size.' },",
   "expect your artist to adapt spacing at true size. Filipino tribal lettering leans on the same bold-stroke logic: wide bars, tapering ends, short powerful words.' },",
   "#15 tribal Filipino 句"),
  (CULTURE,
   "Artwork means patterns, motifs and designs; that belongs to a tattoo artist working in the tradition.' },",
   "Artwork means patterns, motifs and designs; Long words split better as two lines than one squeezed row — that belongs to a tattoo artist working in the tradition.' },",
   "#16 tribal FAQ2 答句前置分流"),
  # ---- content.js: diff #17-#18 (Old English gothic 吸收) ----
  (CONTENT,
   "which is why it reads as timeless rather than trendy.',",
   "which is why it reads as timeless rather than trendy. It\\'s the style most often searched for as gothic tattoo fonts or blackletter lettering — same family, different labels.',",
   "#17a OE 首段增句"),
  (CONTENT,
   "    sections: [\n      { h: 'Where Old English lettering works best',",
   "    sections: [\n      { h: 'Gothic tattoo fonts and Old English — same family?', p: 'Yes. \"Gothic\" is the type-world name for the blackletter family; \"Old English\" is what tattoo culture calls the same heavy, angular letterforms. If you searched gothic tattoo lettering, gothic tattoo fonts, or gothic tattoo alphabet, you\\'re looking for the presets on this page — try your word in UnifrakturMaguntia (Ironbark), UnifrakturCook (Hellfire), Pirata One (Ravenscourt) and Grenze Gotisch (Cathedral, Kingscross) for the classic gothic look.' },\n      { h: 'Where Old English lettering works best',",
   "#17b OE 新增 gothic 辨析段"),
  (CONTENT,
   "  { q: 'Is Old English the same as Gothic or blackletter?', a: 'Yes — Old English, Gothic, and blackletter all name the same family of heavy, angular letterforms with roots in medieval European manuscripts. Tattoo culture simply kept the Old English name.' },",
   "  { q: 'Are gothic and Old English tattoo fonts the same thing?', a: 'Yes — \"gothic tattoo fonts,\" blackletter, and Old English lettering all name the same heavy, angular family. Artists use the terms interchangeably; whatever you call it, the presets above preview it.' },",
   "#18 OE FAQ Q3 合并为定稿问（保持 5 问）"),
  # ---- content.js: diff #19-#20 (Cursive script 吸收) ----
  (CONTENT,
   "which makes it feel handwritten rather than typeset.',",
   "which makes it feel handwritten rather than typeset. In tattoo searches it\\'s also called script lettering — the terms overlap almost completely.',",
   "#19a cursive 首段增句"),
  (CONTENT,
   "    sections: [\n      { h: 'Where cursive lettering works best',",
   "    sections: [\n      { h: 'Script vs cursive tattoo fonts — what\\'s the difference?', p: 'Mostly the label. \"Script\" is the umbrella term for any flowing, connected lettering; \"cursive\" is its most common subset in tattoo searches; \"handwriting\" usually means a looser, more casual version with fewer perfect joins. For a tattoo they all point at the same counter — the script tattoo fonts on this page preview all three looks, from formal script (Alex Brush, Parisienne) to casual handwriting (Dancing Script).' },\n      { h: 'Where cursive lettering works best',",
   "#19b cursive 新增 script 辨析段"),
  (CONTENT,
   "  { q: 'How do I try my name in cursive tattoo fonts?', a: 'Type it into the generator above — the preview updates as you type, with no sign-up. Copy the text free, or download a transparent PNG of the styles you like to bring to your artist.' },\n];",
   "  { q: 'How do I try my name in cursive tattoo fonts?', a: 'Type it into the generator above — the preview updates as you type, with no sign-up. Copy the text free, or download a transparent PNG of the styles you like to bring to your artist.' },\n  { q: 'What\\'s the difference between script and cursive tattoo fonts?', a: 'Mostly the label. \"Script\" is the umbrella term for flowing connected lettering; \"cursive\" is its most common subset in tattoo searches; \"handwriting\" usually means a looser, more casual version. The previews above cover all three looks.' },\n];",
   "#20 cursive FAQ +1（script vs cursive，6 问）"),
  # ---- verify.mjs: A3 BANNED 增补 ----
  (VERIFY,
   "const BANNED = ['guaranteed', '100% accurate', 'unlimited', 'official', 'medical-grade', 'stencil-ready', 'forever free',",
   "const BANNED = ['guaranteed', '100% accurate', 'unlimited', 'official', 'medical-grade', 'stencil-ready', 'forever free',\n  // R15.4 A3 (modun-culture-sensitivity-review §3): addendum §2.1 词表全量 — *-ready 系解禁后仍维持禁用\n  'tattoo-ready', 'skin-ready', 'studio-ready', 'artist-grade', 'sterile',",
   "A3: BANNED 增补 5 词"),
  # ---- verify.mjs: FAQ 计数 cursive 6 / OE 5 ----
  (VERIFY,
   "  ok((html.match(/<details>/g) || []).length === 5, `${s}: FAQ 5 items (R11.8 per-style)`);",
   "  const wantFaq = s === 'cursive' ? 6 : 5; // R15.2 #20: cursive +1 script 问；OE Q3 与 #18 合并保持 5\n  ok((html.match(/<details>/g) || []).length === wantFaq, `${s}: FAQ ${wantFaq} items (R11.8 + R15.2)`);",
   "verify: style 页 FAQ 计数断言参数化"),
  (VERIFY,
   "  ok(schemaQs.length === 5 && visibleQs.length === 5, `${s}: schema & visible FAQ both 5 questions`);",
   "  ok(schemaQs.length === wantFaq && visibleQs.length === wantFaq, `${s}: schema & visible FAQ both ${wantFaq} questions`);",
   "verify: schema↔visible 计数断言参数化"),
  # ---- mockup 真源同步 (A4) ----
  (MK_CN,
   "This page renders them in tattoo-ready font styles — it never translates.",
   "This page renders them in print-ready font styles — it never translates.",
   "A4: mockup-culture-chinese answer 同步"),
  (MK_CN,
   "<h2>Render your verified text in tattoo-ready styles</h2>",
   "<h2>Render your verified text in print-ready font styles</h2>",
   "A4: mockup-culture-chinese H2 同步"),
  (MK_AR,
   "<h2>Render your verified text in tattoo-ready styles</h2>",
   "<h2>Render your verified text in print-ready font styles</h2>",
   "A4: mockup-culture-arabic H2 同步（同模板同句，防墨测 mockup 扫描命中）"),
  (MK_VK,
   "<h2>Render your verified text in tattoo-ready styles</h2>",
   "<h2>Render your verified text in print-ready font styles</h2>",
   "A4: mockup-culture-viking H2 同步（同模板同句，防墨测 mockup 扫描命中）"),
]

# 阶段1：预检——每个旧串在目标文件中必须恰好出现 1 次
errors = []
for i, (fp, old, new, note) in enumerate(EDITS):
    text = fp.read_text(encoding='utf-8')
    n = text.count(old)
    if n != 1:
        errors.append(f"[{i}] {note} ({fp.name}): 旧串命中 {n} 次（要求 1）")
if errors:
    print("PRECHECK FAILED — 未写入任何文件：")
    for e in errors:
        print(" ", e)
    sys.exit(1)

# 阶段2：逐文件原子写入
from collections import defaultdict
by_file = defaultdict(list)
for fp, old, new, note in EDITS:
    by_file[fp].append((old, new, note))
for fp, items in by_file.items():
    text = fp.read_text(encoding='utf-8')
    for old, new, note in items:
        assert text.count(old) == 1, f"{fp.name} 并发漂移: {note}"
        text = text.replace(old, new)
    fp.write_text(text, encoding='utf-8')
    print(f"OK {fp.relative_to(ROOT)}: {len(items)} 处")

# 阶段3：复验
print("\n--- 复验 ---")
banned = ['tattoo-ready', 'skin-ready', 'studio-ready', 'artist-grade', 'sterile']
srcs = [CULTURE, CONTENT, VERIFY, MK_CN, MK_AR, MK_VK]
total_hits = 0
for s in srcs:
    t = s.read_text(encoding='utf-8')
    for b in banned:
        # verify.mjs 自身 BANNED 列表里的词是扫描器代码，豁免
        if s == VERIFY and f"'{b}'" in t and 'const BANNED' in t:
            continue
        c = t.count(b)
        if c:
            print(f"  残留: {s.name} 含 {b} ×{c}")
            total_hits += c
print("  禁词残留:", total_hits)
must_have = {
  CULTURE: ['print-ready font styles', 'Which hanzi styles work best for a small tattoo', 'even the dots matter',
            'religious or cultural significance', 'norse rune lettering', 'Filipino tribal lettering',
            'Free ambigram preview', 'one per box', 'Map your word above'],
  CONTENT: ['Gothic tattoo fonts and Old English — same family?', 'Are gothic and Old English tattoo fonts the same thing?',
            'Script vs cursive tattoo fonts', 'script and cursive tattoo fonts'],
  VERIFY: ['tattoo-ready', 'wantFaq'],
}
ok = True
for fp, keys in must_have.items():
    t = fp.read_text(encoding='utf-8')
    for k in keys:
        if k not in t:
            print(f"  缺失: {fp.name} 应含「{k}」")
            ok = False
print("RESULT:", "ALL APPLIED" if ok and total_hits == 0 else "CHECK OUTPUT ABOVE")
