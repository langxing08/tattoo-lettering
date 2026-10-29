// R15.1 moceqa independent static audit — no reuse of mojie's verify.mjs assertions
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist', import.meta.url).pathname;
const results = [];
let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; results.push(`PASS ${name}`); }
  else { fail++; results.push(`FAIL ${name}${detail ? ' — ' + detail : ''}`); }
};

const read = (p) => readFileSync(join(DIST, p), 'utf8');
const page = (slug) => read(slug === 'home' ? 'index.html' : `${slug}/index.html`);
const pick = (html, re) => { const m = html.match(re); return m ? m[1].trim() : null; };
const title = (h) => pick(h, /<title>([\s\S]*?)<\/title>/);
const h1 = (h) => pick(h, /<h1[^>]*>([\s\S]*?)<\/h1>/)?.replace(/<[^>]+>/g, '').trim();
const metaDesc = (h) => pick(h, /<meta\s+name="description"\s+content="([\s\S]*?)"/) ?? pick(h, /<meta\s+content="([\s\S]*?)"\s+name="description"/);

const pages = {
  'chinese-tattoo-generator': {
    t: 'Chinese Tattoo Generator – Hanzi Font Styles, Free Preview',
    m: 'Paste your verified Chinese characters and preview them in real hanzi tattoo fonts. We render your text — we don\u2019t translate it. Free preview.',
    h1: 'Chinese Tattoo Generator',
  },
  'kanji-tattoo-generator': {
    t: 'Kanji Tattoo Generator – Japanese Font Styles, Free Preview',
    m: 'Paste your verified kanji and preview it in Japanese tattoo font styles. We render your text — we don\u2019t translate it. Free to copy and download.',
    h1: 'Kanji Tattoo Generator',
  },
  'arabic-tattoo-generator': {
    t: 'Arabic Tattoo Generator – Calligraphy Fonts, Free Preview',
    m: 'Paste your verified Arabic text and preview it in tattoo calligraphy fonts. We render your text — we don\u2019t translate it. Free preview.',
    h1: 'Arabic Tattoo Generator',
  },
  'viking-tattoo-generator': {
    t: 'Viking Tattoo Generator – Norse Rune Fonts, Free Preview',
    m: 'Type your word and see it spelled in Elder Futhark runes — letter mapping, not translation — plus Viking tattoo font styles. Free to preview.',
    h1: 'Viking Tattoo Generator',
  },
  'ambigram-tattoo-generator': {
    t: 'Ambigram Tattoo Generator – Two Names, One Design',
    m: 'Enter two names or words and preview them as a rotating ambigram tattoo — one reads upright, the other upside down. Free preview.',
    h1: 'Ambigram Tattoo Generator',
  },
  'tribal-tattoo-lettering': {
    t: 'Tribal Tattoo Lettering Generator – Font Preview',
    m: 'Type your name and preview it in tribal tattoo lettering fonts — bold Polynesian and Filipino-inspired styles. Free to copy and download.',
    h1: 'Tribal Tattoo Lettering Generator',
  },
};

// —— ① Title/H1/Meta vs moyin-culture-cluster-seo-v1.md verbatim ——
const htmls = {};
for (const [slug, exp] of Object.entries(pages)) {
  const h = (htmls[slug] = page(slug));
  ok(`${slug}: Title verbatim`, title(h) === exp.t, `got: ${title(h)}`);
  ok(`${slug}: H1 verbatim`, h1(h) === exp.h1, `got: ${h1(h)}`);
  // meta may use ' or '; normalize both apostrophes
  const norm = (s) => (s || '').replace(/\u2019/g, "'");
  ok(`${slug}: Meta description verbatim`, norm(metaDesc(h)) === norm(exp.m), `got: ${metaDesc(h)}`);
  // FAQ count from JSON-LD FAQPage
  const faq = [...h.matchAll(/"@type"\s*:\s*"Question"/g)].length;
  ok(`${slug}: FAQ 5 questions in schema`, faq === 5, `got ${faq}`);
}

// FAQ questions vs SEO doc (verbatim question text per page)
const norm = (s) => (s || '').replace(/\u2019/g, "'");
const faqQ = {
  'chinese-tattoo-generator': ['Is it free?', 'Can this generator translate English into Chinese?', 'How do I make sure my Chinese characters are correct?', 'What\u2019s the difference between Chinese and kanji tattoo lettering?', 'Which hanzi styles work best for a small tattoo?'],
  'kanji-tattoo-generator': ['Is it free?', 'Can you translate my name into kanji?', 'Why do the same kanji look different in Japanese and Chinese fonts?', 'How many characters work for a kanji tattoo?', 'What\u2019s the difference between kanji and Chinese hanzi tattoos?'],
  'arabic-tattoo-generator': ['Is it free?', 'Can this tool write my name in Arabic?', 'Will the letters connect correctly in the preview?', 'Is Arabic read right to left in tattoos?', 'Which Arabic style suits a short quote?'],
  'viking-tattoo-generator': ['Is it free?', 'Is the rune conversion a real translation?', 'Which runes does this use?', 'Did Vikings tattoo runes?', 'Viking runes or Celtic lettering — which fits my tattoo?'],
  'ambigram-tattoo-generator': ['Is it free?', 'What words make the best ambigrams?', 'Can I use two names?', 'Will both names read perfectly?', 'Ambigram or script tattoo — which should I get?'],
  'tribal-tattoo-lettering': ['Is it free?', 'What\u2019s the difference between tribal lettering and tribal artwork?', 'Do tribal lettering fonts work for long words?', 'Which styles count as tribal lettering?', 'Tribal or Chicano lettering for a name?'],
};
for (const [slug, qs] of Object.entries(faqQ)) {
  const h = htmls[slug];
  // schema FAQPage name fields
  const block = h.match(/"@type"\s*:\s*"FAQPage"[\s\S]*?\]\s*}\s*<\/script>/) || h.match(/"@type"\s*:\s*"FAQPage"[\s\S]*/);
  const names = [...(block ? block[0] : h).matchAll(/"name"\s*:\s*"([\s\S]*?)"/g)].map(m => m[1]);
  for (const q of qs) {
    const hit = names.some(n => norm(n) === norm(q));
    ok(`${slug}: FAQ Q "${q.slice(0, 45)}" in schema+visible`, hit && h.includes(q.replace(/\u2019/g, '\u2019')), hit ? '' : `schema names: ${JSON.stringify(names)}`);
  }
}

// —— ② verified bar ——
for (const slug of ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator']) {
  const h = htmls[slug];
  ok(`${slug}: VERIFIED TEXT ONLY badge`, /VERIFIED TEXT ONLY/.test(h));
  ok(`${slug}: we render, we don't translate sentence`, /we render it, we don\u2019t translate it/i.test(h) || /we render, we don\u2019t translate/i.test(h));
  ok(`${slug}: .verified bar markup`, /class="[^"]*verified/.test(h));
}
{
  const h = htmls['viking-tattoo-generator'];
  ok('viking: RUNE TRUTH bar variant', /RUNE TRUTH/.test(h));
  ok('viking: alphabet-not-a-code line', /an alphabet, not a code/i.test(h));
  ok('viking: letter mapping not translation', /letter mapping,? —? not translation/i.test(h) || (h.includes('letter mapping') && h.toLowerCase().includes('not translation')));
}
for (const slug of ['ambigram-tattoo-generator', 'tribal-tattoo-lettering']) {
  ok(`${slug}: no verified bar (per moying §2.2)`, !/VERIFIED TEXT ONLY/.test(htmls[slug]));
}

// —— ③ 翻译入口零命中（全站 22 页 + JS）——
const translateEntry = /(translate\s+(this|your|my|it|text)|auto[- ]?translate|translation\s+(api|service|tool|feature)|translate\s+button|need\s+a\s+translation|we\s+can\s+translate|we\s+translate\s+(english|your))/i;
// careful: "we don't translate" is the red-line copy, allowed. Scan for translation OFFERS (positive capability).
const offerRe = /\b(we\s+(can|will|also)\s+translate|let\s+us\s+translate|translates?\s+(english|your\s+text|your\s+name|my\s+name)\s+(into|to)\s+(chinese|kanji|japanese|arabic|norse)|english\s+to\s+(chinese|kanji|japanese|arabic)\s+(translation|converter|generator(?!s)))/i;
const files = [...readdirSync(DIST)].filter(f => f.endsWith('.html') || f.endsWith('.js'));
const pageFiles = [];
const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (/\.(html|js)$/.test(p)) pageFiles.push(p); } };
walk(DIST);
for (const f of pageFiles) {
  const c = readFileSync(f, 'utf8');
  const hits = c.match(offerRe);
  ok(`${f.replace(DIST + '/', '')}: no translation-offer entry`, !hits, hits ? hits[0] : '');
}
// viking: no English→Old-Norse sentence-level generation entry
const vh = htmls['viking-tattoo-generator'];
ok('viking: no sentence-level Norse generation entry', !/(generate|write|convert).{0,40}(old norse|norse sentence|norse language|norse phrase)/i.test(vh));
// red-line copy present on all 6
for (const slug of Object.keys(pages)) {
  ok(`${slug}: render-not-translate red-line copy present`, /don\u2019t translate|not translation|letter mapping/i.test(htmls[slug]));
}

// —— ④ ambigram: dual inputs + flip + watermark copy ——
{
  const h = htmls['ambigram-tattoo-generator'];
  const inputs = (h.match(/<input[^>]*class="[^"]*amb[^"]*"/g) || []).length + (h.match(/id="amb(First|Second|Top|Bottom|A|B)/g) || []).length;
  ok('ambigram: two inputs in markup', h.match(/<input/g)?.length >= 2 && (inputs >= 2 || /word\s*(1|one|2|two)/i.test(h)), `inputs=${inputs}`);
  ok('ambigram: Rotate 180 control', /rotate\s*180|↻/i.test(h));
  ok('ambigram: watermark free-export disclosure', /watermark/i.test(h));
  ok('ambigram: no perfect-symmetry promise', !/perfect(ly)?\s+symmetr/i.test(h));
}

// —— ⑤ Script/Gothic merge: 13 chips, no ghost labels ——
{
  const h = page('home');
  const chips = [...h.matchAll(/<button[^>]*class="[^"]*chip[^"]*"[^>]*>([\s\S]*?)<\/button>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  ok('home: chip count 14 (All+13)', chips.length === 14, `got ${chips.length}: ${JSON.stringify(chips)}`);
  const expect = ['All', 'Cursive', 'Calligraphy', 'Old English', 'Fine Line', 'Chicano', 'Celtic', 'Numbers', 'Chinese', 'Kanji', 'Arabic', 'Viking', 'Ambigram', 'Tribal'];
  for (const c of expect) ok(`home: chip "${c}" present`, chips.includes(c));
  ok('home: no Script chip (merged)', !chips.includes('Script'));
  ok('home: no Gothic chip (merged)', !chips.includes('Gothic'));
  ok('home: group labels Lettering + Writing systems', /Lettering/.test(h) && /Writing systems/.test(h));
  // R13.11: style/culture pages narrow chips to [All, own cat]
  const narrow = {
    'cursive-tattoo-lettering': 'Cursive', 'calligraphy-tattoo-lettering': 'Calligraphy',
    'old-english-tattoo-lettering': 'Old English', 'fine-line-tattoo-lettering': 'Fine Line',
    'chicano-tattoo-lettering': 'Chicano', 'celtic-tattoo-lettering': 'Celtic',
    'numbers-tattoo-lettering': 'Numbers', 'chinese-tattoo-generator': 'Chinese',
    'kanji-tattoo-generator': 'Kanji', 'arabic-tattoo-generator': 'Arabic',
    'viking-tattoo-generator': 'Viking', 'ambigram-tattoo-generator': 'Ambigram',
    'tribal-tattoo-lettering': 'Tribal',
  };
  for (const [slug, cat] of Object.entries(narrow)) {
    const ph = page(slug);
    const pcs = [...ph.matchAll(/<button[^>]*class="[^"]*chip[^"]*"[^>]*>([\s\S]*?)<\/button>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
    ok(`${slug}: chips = [All, ${cat}]`, pcs.length === 2 && pcs[0] === 'All' && pcs[1] === cat, `got ${JSON.stringify(pcs)}`);
    ok(`${slug}: All styles link (R13.13)`, /All styles/.test(ph) && /href="\/"|\shref=..\/\./.test(ph));
  }
  // ghost data-cat zero across all dist html
  for (const f of pageFiles.filter(f => f.endsWith('.html'))) {
    const c = readFileSync(f, 'utf8');
    const amb = f.includes('ambigram');
    const ghosts = (c.match(/data-cat="(script|gothic)"/g) || []).length;
    ok(`${f.replace(DIST + '/', '')}: zero data-cat script/gothic`, ghosts === 0, `${ghosts} hits (ambigram exempt=${amb})`);
  }
}

// —— ⑥ sitemap 19 + internal links ——
{
  const sm = read('sitemap.xml');
  const urls = [...sm.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map(m => m[1].trim());
  ok('sitemap: 19 URLs', urls.length === 19, `got ${urls.length}`);
  for (const slug of Object.keys(pages)) ok(`sitemap: ${slug} listed`, urls.some(u => u.includes(slug)));
  // vs 辨析互链
  ok('chinese↔kanji cross links', htmls['chinese-tattoo-generator'].includes('/kanji-tattoo-generator/') && htmls['kanji-tattoo-generator'].includes('/chinese-tattoo-generator/'));
  ok('arabic↔calligraphy link', htmls['arabic-tattoo-generator'].includes('/calligraphy-tattoo-lettering/'));
  ok('viking↔celtic link', htmls['viking-tattoo-generator'].includes('/celtic-tattoo-lettering/'));
  ok('ambigram↔cursive link', htmls['ambigram-tattoo-generator'].includes('/cursive-tattoo-lettering/'));
  ok('tribal↔chicano link', htmls['tribal-tattoo-lettering'].includes('/chicano-tattoo-lettering/'));
  // cp 分流条 + breadcrumb
  for (const slug of Object.keys(pages)) {
    ok(`${slug}: copy-and-paste 分流条`, htmls[slug].includes('/tattoo-font-generator-copy-and-paste/'));
    ok(`${slug}: breadcrumb to home`, /breadcrumb/i.test(htmls[slug]) && /href="\/"|\shref=..\/\./.test(htmls[slug]));
    ok(`${slug}: canonical`, /rel="canonical"/.test(htmls[slug]));
  }
  // Writing systems 6 卡 on home
  const home = page('home');
  ok('home: Writing systems section with 6 links', ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering'].every(s => home.includes(`/${s}/`)));
}

// —— ⑦ 既有 13 页零回归：关键锚点抽查 ——
{
  const legacy = ['cursive-tattoo-lettering', 'calligraphy-tattoo-lettering', 'old-english-tattoo-lettering', 'fine-line-tattoo-lettering', 'chicano-tattoo-lettering', 'celtic-tattoo-lettering', 'numbers-tattoo-lettering', 'tattoo-font-generator-copy-and-paste', 'about', 'contact', 'privacy', 'terms'];
  for (const slug of legacy) {
    let exists = true;
    try { page(slug); } catch { exists = false; }
    ok(`legacy: ${slug}/index.html exists`, exists);
  }
  // Script/Gothic absorption in body copy (§7 落点)
  const oe = page('old-english-tattoo-lettering');
  ok('old-english: gothic absorption in body', (oe.toLowerCase().match(/gothic/g) || []).length >= 5, `${(oe.toLowerCase().match(/gothic/g) || []).length} hits`);
  ok('old-english: gothic-vs-old-english H2/辨析段', /gothic and old english|same lettering family/i.test(oe));
  const cu = page('cursive-tattoo-lettering');
  ok('cursive: script absorption in body', (cu.toLowerCase().match(/script/g) || []).length >= 5);
  ok('cursive: script-vs-cursive H2/辨析段', /script vs cursive/i.test(cu));
}

console.log(results.filter(r => r.startsWith('FAIL')).join('\n'));
console.log(`\nR15.1 static audit: ${pass} PASS / ${fail} FAIL`);
