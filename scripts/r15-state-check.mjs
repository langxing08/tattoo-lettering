// r15-state-check.mjs — quick state audit of dist after prior run
import { readFileSync, existsSync } from 'node:fs';
const D = 'dist';
const read = (p) => readFileSync(`${D}/${p}`, 'utf8');

const home = read('index.html');
console.log('HOME chips groups — Lettering Styles:', home.includes('Lettering Styles'), '| Writing Systems:', home.includes('Writing Systems'));
console.log('HOME fonts.googleapis absent:', !home.includes('fonts.googleapis.com'));

for (const d of ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering']) {
  const exists = existsSync(`${D}/${d}/index.html`);
  if (!exists) { console.log(d, '| MISSING'); continue; }
  const h = read(`${d}/index.html`);
  const t = (h.match(/<title>(.*?)<\/title>/) || [])[1];
  console.log(d, '| title:', t, '| verified-bar:', h.includes('verified'), '| cards:', (h.match(/class="card"/g) || []).length, '| FAQ:', (h.match(/<details>/g) || []).length);
}

const c = read('cursive-tattoo-lettering/index.html');
console.log('cursive merged script fonts:', c.includes('Great Vibes') && c.includes('Dancing Script'), '| Writing Systems chips:', c.includes('Writing Systems'));
const oe = read('old-english-tattoo-lettering/index.html');
console.log('old-english merged gothic fonts:', oe.includes('UnifrakturMaguntia') && oe.includes('UnifrakturCook'));
const ar = read('arabic-tattoo-generator/index.html');
console.log('arabic rtl markers:', /dir="rtl"|direction:\s*rtl|class="[^"]*rtl/.test(ar));

const sm = read('sitemap.xml');
for (const u of ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator', 'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering']) {
  console.log('sitemap has', u, ':', sm.includes(u));
}

// script/gothic merged pages: check the absorbed words appear in body text
const scriptWords = c.includes('Yellowtail') || c.includes('Allura');
console.log('cursive body has script family words:', scriptWords);
// check chips groups across all style pages + home
for (const p of ['index.html', 'celtic-tattoo-lettering/index.html', 'chinese-tattoo-generator/index.html', 'viking-tattoo-generator/index.html']) {
  const h = read(p);
  console.log(p, '→ LS:', h.includes('Lettering Styles'), 'WS:', h.includes('Writing Systems'));
}
