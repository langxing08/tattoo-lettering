#!/usr/bin/env python3
# R15.4 补丁2：墨测 NEEDS_REWORK P1-2 + P2-1 + verify 回归守卫（moceqa §5 复验口径）
import sys, pathlib

ROOT = pathlib.Path('/root/.hermes/mo/tattoo-lettering-generator')
CULTURE = ROOT / 'site-src/src/culture.js'
TOOL = ROOT / 'site-src/src/tool.js'
VERIFY = ROOT / 'site-src/scripts/verify.mjs'

EDITS = [
  # ---- P1-2a: ambigram sample null → MASON（mockup 卡片样本同源）----
  (CULTURE,
   "    dir: null, sample: null, sampleClass: '', ambigram: true,",
   "    // R15.4 (moceqa §5.2): sample was null → SSR literal 'null' poisoned cards/exports.\n    // Mockup cards ship 'MASON'; tool.js dual-input wiring overrides it live.\n    dir: null, sample: 'MASON', sampleClass: '', ambigram: true,",
   "P1-2a: ambigram sample null → MASON"),
  # ---- P2-1a: chinese soft-song 卡补 chip ----
  (CULTURE,
   "{ label: 'Cursive Xing', cat: 'cursive-xing' }],",
   "{ label: 'Cursive Xing', cat: 'cursive-xing' }, { label: 'Soft Song', cat: 'soft-song' }],",
   "P2-1a: chinese 补 Soft Song chip（原 soft-song 藏卡）"),
  # ---- P2-1b: viking dotted/longbranch/shorttwig 补 chip ----
  (CULTURE,
   "{ label: 'Stave', cat: 'stave' }, { label: 'Latin', cat: 'latin' }],",
   "{ label: 'Stave', cat: 'stave' }, { label: 'Longbranch', cat: 'longbranch' }, { label: 'Shorttwig', cat: 'shorttwig' }, { label: 'Dotted', cat: 'dotted' }, { label: 'Latin', cat: 'latin' }],",
   "P2-1b: viking 补 Longbranch/Shorttwig/Dotted chips（原 3 藏卡）"),
  # ---- P1-2b: tool.js 读双输入 ----
  (TOOL,
   "  var input = $('#txt');\n  var cards = $all('.card');",
   "  var input = $('#txt');\n  var cards = $all('.card');\n  // R15.4 (moceqa §5.2): ambigram page has no #txt — dual inputs #wA/#wB drive the\n  // cards instead. currentText() reads them live; typing in either re-renders the\n  // grid (cards preview \"WORD1/WORD2\"; PNG filename follows via slugText).\n  var wA = $('#wA'), wB = $('#wB');\n  function ambText() {\n    var a = ((wA && (wA.value || wA.placeholder)) || '').trim();\n    var b = ((wB && (wB.value || wB.placeholder)) || '').trim();\n    if (a && b) {\n      var bC = b.slice(0, MAXLEN);\n      var aC = a.slice(0, Math.max(1, MAXLEN - bC.length - 1));\n      return aC + '/' + bC;\n    }\n    return (a || b).slice(0, MAXLEN);\n  }",
   "P1-2b: tool.js 定义 wA/wB + ambText"),
  (TOOL,
   "  function currentText() {\n    var v = (input && input.value ? input.value : '').trim();\n    return v.length ? v.slice(0, MAXLEN) : EXAMPLE;\n  }",
   "  function currentText() {\n    if (input) {\n      var v = input.value.trim();\n      if (v.length) return v.slice(0, MAXLEN);\n      return EXAMPLE;\n    }\n    if (wA || wB) {\n      var t = ambText();\n      if (t.length) return t;\n    }\n    return EXAMPLE;\n  }",
   "P1-2c: currentText 支持 ambigram 双输入"),
  (TOOL,
   "  if (input) {\n    input.addEventListener('input', function () {",
   "  // R15.4: ambigram dual inputs re-render cards with the same debounce/sanitize/\n  // preview_triggered semantics as the single-input pages.\n  [wA, wB].forEach(function (inp) {\n    if (!inp) return;\n    inp.addEventListener('input', function () {\n      var clean = sanitize(inp.value);\n      if (clean !== inp.value) inp.value = clean;\n      clearTimeout(debounceTimer);\n      debounceTimer = setTimeout(function () {\n        renderCards();\n        if (!previewTracked && inp.value.trim()) {\n          previewTracked = true;\n          track('preview_triggered');\n        }\n      }, 150);\n    });\n  });\n\n  if (input) {\n    input.addEventListener('input', function () {",
   "P1-2d: wA/wB input 监听接 renderCards"),
  # ---- verify: R15.4 回归守卫 ----
  (VERIFY,
   "console.log(failures === 0 ? '\\nALL CHECKS PASSED' : `\\n${failures} FAILURES`);",
   """// 26. R15.4 — 墨盾 A1/A2 修复 + R15.2 定稿落地 + 墨测 P1/P2 复验口径回归守卫
{
  const cn = readFileSync(join(DIST, 'chinese-tattoo-generator/index.html'), 'utf8');
  ok(cn.includes('renders them in print-ready font styles'), 'A1: chinese answer uses print-ready wording');
  const ar = readFileSync(join(DIST, 'arabic-tattoo-generator/index.html'), 'utf8');
  ok(ar.includes('religious or cultural significance for many people'), 'A2: arabic neutral religious/cultural note present');
  // R15.2 定稿抽查（全量 24 项见 mojie-r154-culture-fixes-v0.md）
  ok(ar.includes('even the dots matter'), 'R15.2 #9: arabic missing-dot risk sentence');
  const kb = readFileSync(join(DIST, 'kanji-tattoo-generator/index.html'), 'utf8');
  ok(kb.includes('Single characters and short compounds preview best'), 'R15.2 #7: kanji free-preview hint');
  const vk = readFileSync(join(DIST, 'viking-tattoo-generator/index.html'), 'utf8');
  ok(vk.includes('norse rune lettering'), 'R15.2 #10: viking norse rune lettering absorbed');
  const tr = readFileSync(join(DIST, 'tribal-tattoo-lettering/index.html'), 'utf8');
  ok(tr.includes('Filipino tribal lettering'), 'R15.2 #15: tribal Filipino absorbed');
  const am = readFileSync(join(DIST, 'ambigram-tattoo-generator/index.html'), 'utf8');
  ok(am.includes('one per box'), 'R15.2 #14: ambigram dual-input copy');
  // P1-1: OE/cursive gothic+script 吸收三落点（moyin §7.1/7.2）
  const oe = readFileSync(join(DIST, 'old-english-tattoo-lettering/index.html'), 'utf8');
  ok(oe.includes('gothic tattoo fonts or blackletter lettering'), 'P1-1: OE 首段 gothic 同指句');
  ok(oe.includes('Gothic tattoo fonts and Old English — same family?'), 'P1-1: OE gothic 辨析 H3');
  ok(oe.includes('Are gothic and Old English tattoo fonts the same thing?'), 'P1-1: OE gothic FAQ（Q3 合并版）');
  const cu = readFileSync(join(DIST, 'cursive-tattoo-lettering/index.html'), 'utf8');
  ok(cu.includes('also called script lettering'), 'P1-1: cursive 首段 script 同指句');
  ok(cu.includes('Script vs cursive tattoo fonts — what'), 'P1-1: cursive script 辨析 H3');
  ok(cu.includes('difference between script and cursive tattoo fonts'), 'P1-1: cursive script FAQ');
  // P1-2: ambigram 卡片样本非 null + 双输入接卡
  ok(!am.includes('>null<'), 'P1-2: ambigram SSR cards carry no literal null');
  const amSamps = [...am.matchAll(/class="samp[^"]*"[^>]*>([^<]*)</g)].map(m => m[1]);
  ok(amSamps.length === 6 && amSamps.every(t => t.trim() !== ''), `P1-2: ambigram 6 card samples non-empty (first: ${JSON.stringify(amSamps[0])})`);
  const toolSrc2 = readFileSync(join(ROOT, 'src', 'tool.js'), 'utf8');
  ok(toolSrc2.includes('ambText'), 'P1-2: src tool.js wires dual inputs into card text flow');
  const toolDist2 = readFileSync(join(DIST, 'tool.js'), 'utf8');
  ok(toolDist2.includes('ambText'), 'P1-2: dist tool.js ships ambigram dual-input wiring');
  // P2-1: 页内 chips ↔ 卡片集合闭合（无藏卡）
  for (const slug of ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering']) {
    const html = readFileSync(join(DIST, slug + '/index.html'), 'utf8');
    const chipCats = [...html.matchAll(/class="chip"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    const cardCats = [...html.matchAll(/class="card"[^>]*data-cat="([^"]+)"/g)].map(m => m[1]);
    const hidden = [...new Set(cardCats)].filter(c => !chipCats.includes(c));
    ok(hidden.length === 0, `P2-1: ${slug} chips cover all card cats${hidden.length ? ' — HIDDEN: ' + hidden.join(',') : ''}`);
  }
}

console.log(failures === 0 ? '\\nALL CHECKS PASSED' : `\\n${failures} FAILURES`);""",
   "verify: R15.4 回归守卫块"),
]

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
print("RESULT: ALL APPLIED")
