// fetch-fonts.mjs — self-host OFL/Google Fonts as woff2 (Dennis rule: no fonts.googleapis.com @import at runtime)
// R15: adds culture-cluster families with full unicode-range slicing (方案 B, R14.2 §3.1/§6):
//   - CJK families: keep EVERY numbered slice (.N.woff2) with its unicode-range → browser
//     pulls only the 1-5 slices a typical tattoo text hits (9-150KB incremental).
//   - Arabic families: arabic + latin subsets only (GSUB shaping preserved — Google slices
//     ship init/medi/fina/rlig; verified in R14.2 §5, 25/25 pixel-identical).
//   - Noto Sans Runic: runic + latin subsets.
//   - Latin pipeline for pre-existing families is byte-identical to the previous script
//     (latin subset only, unicode-range stripped, existing files not re-downloaded).
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const FONTS_DIR = join(ROOT, 'public', 'fonts');
const CSS_OUT = join(FONTS_DIR, 'fonts.css');
mkdirSync(FONTS_DIR, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const FAMILIES = [
  'Crimson+Pro:ital,wght@0,400;0,600;1,400;1,600',
  'Space+Grotesk:wght@400;500;700',
  'Space+Mono:wght@400;700',
  // R23a: typewriter / graffiti / handwriting / morse families (licenses verified
  // against google/fonts repo 2026-10-21: Courier Prime OFL, Special Elite Apache-2.0,
  // Sedgwick Ave OFL, Bungee OFL, Bungee Inline OFL, Caveat OFL, Kalam OFL,
  // Homemade Apple Apache-2.0 — see fonts/license-manifest.md rows)
  'Courier+Prime:ital,wght@0,400;0,700;1,400',
  'Special+Elite',
  'Sedgwick+Ave',
  'Bungee',
  'Bungee+Inline',
  'Caveat:wght@400;600',
  'Kalam:wght@300;400;700',
  'Homemade+Apple',
  // showcase fonts (~20 styles)
  'Great+Vibes',
  'Dancing+Script:wght@500',
  'Yellowtail',
  'Allura',
  'Parisienne',
  'Sacramento',
  'Kaushan+Script',
  'Pinyon+Script',
  'Tangerine:wght@700',
  'Italianno',
  'Alex+Brush',
  'Meddon',
  'UnifrakturMaguntia',
  'UnifrakturCook:wght@700',
  'Pirata+One',
  'Grenze+Gotisch:wght@500;800',
  'Cormorant+Garamond:ital,wght@1,500',
  'EB+Garamond:ital,wght@0,400;1,400',
  'New+Rocker',
  'Metal+Mania',
  // enrichment set — per-style presets ≥6 (PRD §4.2)
  'Lobster+Two',
  'Mea+Culpa',
  'Playball',
  'Rouge+Script',
  'Petit+Formal+Script',
  'Mrs+Saint+Delafield',
  'Gilda+Display',
  'Norican',
  'Sedgwick+Ave+Display',
  'Cinzel+Decorative',
  'MedievalSharp',
  'Grenze',
  // R15 ambigram preset: Cinzel (roman inscription, mockup Twin card)
  'Cinzel:wght@400;700',
];

// Libre Caslon Italic has no italic-only syntax issue; request regular+italic to be safe
const EXTRA = ['Libre+Caslon+Text:ital@1'];

// R15 culture cluster — CJK sliced families (方案 B).
// Noto Serif SC ships at w600 only (w400/900 dropped: saves 2×~1.6MB within the
// Workers 25MiB static-asset budget; 600 covers songti card needs).
const CJK_FAMILIES = [
  'Noto+Serif+SC:wght@600',
  'Ma+Shan+Zheng',
  'Zhi+Mang+Xing',
  'Liu+Jian+Mao+Cao',
  'ZCOOL+XiaoWei',
  'Yuji+Mai',
  'Yuji+Syuku',
  'Hina+Mincho',
];

// R15 arabic (arabic+latin subsets, both weights) + runic (runic+latin)
const AR_FAMILIES = [
  'Noto+Naskh+Arabic:wght@400;700',
  'Noto+Kufi+Arabic:wght@400;700',
  'Noto+Sans+Arabic:wght@400;700',
  'Noto+Sans+Runic',
];

// R27 (t_74caf335): korean Hangul families (korean+latin subsets, 400 only —
// display faces for tattoos don't need weight ramps; saves Workers asset budget)
const KR_FAMILIES = [
  'Black+Han+Sans',
  'Bagel+Fat+One',
  'Gugi',
  'Song+Myung',
  'Noto+Serif+KR:wght@400',
  'Gaegu:wght@400',
  'Nanum+Brush+Script',
  'Nanum+Pen+Script',
  'East+Sea+Dokdo',
  'Do+Hyeon',
];

// R27: greek families (greek+latin subsets). EB Garamond is also in FAMILIES
// (italic, latin pipeline) — its greek subset is fetched here; FAMILIES entry
// is widened to ital,wght@0,400;1,400 so the normal latin file ships too.
const GR_FAMILIES = [
  'GFS+Didot',
  'Gentium+Plus',
  'Caudex:wght@400',
  'Bona+Nova',
  'GFS+Neohellenic',
  'Oi',
  'Libertinus+Serif+Display',
];

const CJK_SET = new Set(['Noto Serif SC', 'Ma Shan Zheng', 'Zhi Mang Xing', 'Liu Jian Mao Cao', 'ZCOOL XiaoWei', 'Yuji Mai', 'Yuji Syuku', 'Hina Mincho']);
const AR_SET = new Set(['Noto Naskh Arabic', 'Noto Kufi Arabic', 'Noto Sans Arabic', 'Noto Sans Runic']);
// R27: korean / greek culture families (EB Garamond excluded — main pipeline owns its latin)
const KR_SET = new Set(['Black Han Sans', 'Bagel Fat One', 'Gugi', 'Song Myung', 'Noto Serif KR', 'Gaegu', 'Nanum Brush Script', 'Nanum Pen Script', 'East Sea Dokdo', 'Do Hyeon']);
const GR_SET = new Set(['GFS Didot', 'Gentium Plus', 'Caudex', 'Bona Nova', 'GFS Neohellenic', 'Oi', 'Libertinus Serif Display']);
// subsets we never ship for culture families (dead weight for our use)
const DROP_SUBSETS = new Set(['latin-ext', 'cyrillic', 'vietnamese', 'math', 'symbols', 'greek-ext']);

// R11.3: math-glyph fallback for the copy-and-paste page. Google serves
// Noto Sans Math as one unsub-set 264KB file; we ship a ~40KB glyph subset
// built by build-evidence/r113-make-math-subset.py (fontTools, math alphanumerics
// only). The subset file is committed at public/fonts/NotoSansMath-400-normal.woff2
// — this script only (re)writes its @font-face rule, never the bytes.
const MATH_FACE = `@font-face {
  font-family: 'Noto Sans Math';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('./NotoSansMath-400-normal.woff2') format('woff2');
}`;
const MATH_FILE = 'NotoSansMath-400-normal.woff2';

const cssUrl = `https://fonts.googleapis.com/css2?${[...FAMILIES, ...EXTRA, ...CJK_FAMILIES, ...AR_FAMILIES, ...KR_FAMILIES, ...GR_FAMILIES].map(f => 'family=' + f).join('&')}&display=swap`;

// parse the CSS into faces: {subset|null, family, style, weight, url, range}
function parseFaces(css) {
  const faces = [];
  const re = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css)) !== null) {
    const inner = m[2];
    const fam = (inner.match(/font-family:\s*'([^']+)'/) || [])[1];
    const url = (inner.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/) || [])[1];
    if (!fam || !url) continue;
    faces.push({
      subset: m[1] || null,
      fam,
      style: ((inner.match(/font-style:\s*(\w+)/) || [])[1] || 'normal').replace(/\s+/g, ''),
      weight: (inner.match(/font-weight:\s*(\d+)/) || [])[1] || '400',
      url,
      range: (inner.match(/unicode-range:\s*([^;]+);/) || [])[1] || '',
    });
  }
  return faces;
}

// polite parallel fetch with retry (1350+ slice files: needs bounded concurrency)
async function fetchBuf(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) throw new Error(r.status + ' ' + url);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(res => setTimeout(res, 500 * (i + 1)));
    }
  }
}

async function main() {
  console.log('Fetching CSS:', cssUrl);
  const res = await fetch(cssUrl, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('CSS fetch failed ' + res.status);
  const css = await res.text();
  const faces = parseFaces(css);
  console.log(`parsed ${faces.length} @font-face blocks`);

  const outCss = [];
  const jobs = []; // {url, file}
  const seenFiles = new Set();
  let nLatin = 0, nCulture = 0;

  for (const face of faces) {
    const { fam, style, weight, url, range, subset } = face;
    const famNoSp = fam.replace(/\s+/g, '');
    const isCJK = CJK_SET.has(fam);
    const isAR = AR_SET.has(fam);
    // R27: EB Garamond routes through the culture loop so its greek subset ships
    // (its latin faces keep the shared latin naming — byte-identical pipeline)
    const isKR = KR_SET.has(fam);
    const isGR = GR_SET.has(fam) || fam === 'EB Garamond';

    if (!isCJK && !isAR && !isKR && !isGR) {
      // pre-existing latin pipeline: latin subset only, range stripped
      if (subset !== 'latin') continue;
      const fname = `${famNoSp}-${weight}-${style}.woff2`;
      jobs.push({ url, file: fname });
      outCss.push(
        `@font-face {\n  font-family: '${fam}';\n  font-style: ${style};\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('./${fname}') format('woff2');\n}`
      );
      nLatin++;
      continue;
    }

    // culture families
    if (subset !== null && DROP_SUBSETS.has(subset)) continue;
    if (isAR && subset !== null && subset !== 'arabic' && subset !== 'latin' && subset !== 'runic') continue;
    if (isKR && subset !== null && subset !== 'korean' && subset !== 'latin') continue;
    if (isGR && subset !== null && subset !== 'greek' && subset !== 'latin') continue;
    // R27: korean hangul coverage ships as NUMBERED SLICES with no subset comment
    // (subset === null) — a null-subset face is only valid if it is a numbered
    // slice carrying its own unicode-range; anything else null is dropped.
    if (subset === null && !((url.match(/\.(\d+)\.woff2$/) || [])[1] && range)) continue;

    let fname, keepRange;
    if (subset === 'latin') {
      fname = `${famNoSp}-${weight}-${style}.woff2`; // shared naming with latin pipeline
      keepRange = false;
    } else {
      // numbered slice (CJK + korean) → per-slice file; named subset (arabic /
      // runic / greek / commented-korean) → .{subset}.woff2; both keep the range
      const sid = (url.match(/\.(\d+)\.woff2$/) || [])[1];
      if (sid) {
        fname = `${famNoSp}-${weight}-${style}.${sid}.woff2`;
        keepRange = true;
      } else if ((isKR && subset === 'korean') || (isGR && subset === 'greek') || (isAR && (subset === 'arabic' || subset === 'runic'))) {
        fname = `${famNoSp}-${weight}-${style}.${subset}.woff2`;
        keepRange = true;
      } else {
        continue; // CJK named non-latin subsets dropped (pre-R27 behavior)
      }
    }
    if (seenFiles.has(fname)) continue;
    seenFiles.add(fname);
    jobs.push({ url, file: fname });
    outCss.push(
      `@font-face {\n  font-family: '${fam}';\n  font-style: ${style};\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('./${fname}') format('woff2');${keepRange ? `\n  unicode-range: ${range};` : ''}\n}`
    );
    nCulture++;
  }

  // download with bounded concurrency, skip existing files
  let done = 0, skipped = 0, failed = 0;
  const queue = jobs.slice();
  async function worker() {
    while (queue.length) {
      const job = queue.shift();
      const fpath = join(FONTS_DIR, job.file);
      if (existsSync(fpath) && readdirSync(FONTS_DIR).includes(job.file)) { skipped++; done++; continue; }
      try {
        writeFileSync(fpath, await fetchBuf(job.url));
      } catch (e) {
        failed++;
        console.error('FETCH FAIL', job.file, e.message);
      }
      done++;
      if (done % 100 === 0) console.log(`  ${done}/${jobs.length} files…`);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`files: total=${jobs.length} skipped(existing)=${skipped} failed=${failed}`);

  writeFileSync(CSS_OUT, '/* self-hosted Google Fonts (OFL) — see fonts/license-manifest.md */\n' + outCss.join('\n') + '\n' + MATH_FACE + '\n');
  console.log(`Saved ${nLatin} latin + ${nCulture} culture(@font-face w/ unicode-range) rules + Noto Sans Math subset (${existsSync(join(FONTS_DIR, MATH_FILE)) ? 'present' : 'MISSING — run build-evidence/r113-make-math-subset.py'}), css -> ${CSS_OUT}`);
  if (failed > 0) process.exit(1);
}
main().catch(e => { console.error(e); process.exit(1); });
