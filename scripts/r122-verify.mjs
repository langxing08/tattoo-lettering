import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const styles = ['cursive', 'calligraphy', 'old-english', 'fine-line', 'chicano'];
let totLive = 0, totEscaped = 0;
for (const s of styles) {
  const html = readFileSync(join(DIST, s + '-tattoo-lettering/index.html'), 'utf8');
  const prose = [...html.matchAll(/<div class="prose[^"]*">([\s\S]*?)<\/div>/g)].map(m => m[1]);
  const live = prose.reduce((n, p) => n + [...p.matchAll(/<a\s+href="(\/[^"#]*)"/g)].length, 0);
  const esc = prose.reduce((n, p) => n + [...p.matchAll(/&lt;a\s/g)].length, 0);
  totLive += live; totEscaped += esc;
  console.log(s.padEnd(12), 'prose live=' + live, 'escaped=' + esc);
  for (const m of prose.join('\n').matchAll(/<a\s+href="(\/[^"#]*)"/g)) console.log('   live ->', m[1]);
}
console.log('TOTAL prose live =', totLive, 'escaped =', totEscaped);

// XSS allowlist self-test
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escProse = s => esc(s).replace(
  /&lt;a href=&quot;(\/(?!\/)[^&#? ]*\/)&quot;&gt;(.*?)&lt;\/a&gt;/g,
  (_, href, text) => `<a href="${href}">${text}</a>`,
);
const cases = [
  '<a href="https://evil.com/">x</a>',
  '<a href="/ok/" onclick="steal()">x</a>',
  '<a href="/ok?u=1">x</a>',
  '<a href="/ok/">benign <b>bold</b> text</a>',
  '<a href="/ok/">clean &amp; simple</a>',
  '<a href="//evil.com/">x</a>',
];
let pass = true;
const expect = [false, false, false, true, true, false];
cases.forEach((c, i) => {
  const out = escProse(c);
  const wentLive = /^<a href=/.test(out);
  const ok = wentLive === expect[i];
  if (!ok) pass = false;
  console.log((ok ? 'PASS' : 'FAIL'), 'in:', c, '\n        out:', out);
});
console.log(pass ? 'XSS allowlist self-test: ALL PASS' : 'XSS allowlist self-test: FAILED');
