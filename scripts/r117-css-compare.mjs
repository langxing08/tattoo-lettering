// r117-css-compare.mjs — dist CSS must stay byte-identical to mockup-home truth source
import { readFileSync } from 'node:fs';
const d = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const m = readFileSync(new URL('../../design-mockups/mockup-home.html', import.meta.url), 'utf8');
const cd = d.match(/<style>([\s\S]*?)<\/style>/)[1];
const cm = m.match(/<style>([\s\S]*?)<\/style>/)[1];
console.log('dist', cd.length, 'bytes; mockup', cm.length, 'bytes;');
console.log(cd === cm ? 'CSS_IDENTICAL' : 'CSS_DIFFER');
process.exit(cd === cm ? 0 : 1);
