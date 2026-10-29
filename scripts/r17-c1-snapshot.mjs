// r17-c1-snapshot.mjs — C1 guard: extract BreadcrumbList JSON-LD blocks verbatim
// from every dist HTML page. Run BEFORE the retrofit (baseline) and AFTER (compare);
// diff must be empty (dispatch hard constraint C1: schema output unchanged).
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = process.argv[2] || new URL('../../build-evidence/r17-nav-preview/c1-baseline.json', import.meta.url).pathname;

function listFiles(dir) {
  let out = [];
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const fp = join(dir, f.name);
    if (f.isDirectory()) out = out.concat(listFiles(fp));
    else out.push(fp);
  }
  return out;
}

const snap = {};
for (const fp of listFiles(DIST)) {
  if (!fp.endsWith('.html')) continue;
  const raw = readFileSync(fp, 'utf8');
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  const blocks = [];
  let m;
  while ((m = re.exec(raw))) {
    let o = null;
    try { o = JSON.parse(m[1]); } catch { /* non-schema script */ }
    if (o && o['@type'] === 'BreadcrumbList') blocks.push(m[1]);
  }
  if (blocks.length) snap[fp.replace(DIST, '')] = blocks;
}
mkdirSync(new URL('.', 'file://' + OUT).pathname, { recursive: true });
writeFileSync(OUT, JSON.stringify(snap, null, 1));
console.log(`BreadcrumbList pages captured: ${Object.keys(snap).length} -> ${OUT}`);
