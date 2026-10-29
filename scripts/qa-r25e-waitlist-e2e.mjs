// qa-r25e-waitlist-e2e.mjs — R25e item 9: SOURCE_WHITELIST +2 端到端独立复跑
// 真实 miniflare 加载生产 worker/worker.js（临时 D1+KV），以两新页路径提交 /api/waitlist，
// 断言落库 source_page 为该路径（非 other）；负对照白名单外路径仍回落 other。
import { Miniflare } from '/usr/local/lib/node_modules/wrangler/node_modules/miniflare/dist/src/index.js';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const workerSrc = readFileSync(join(ROOT, 'worker', 'worker.js'), 'utf8');
const schema = readFileSync(join(ROOT, 'worker', 'schema.sql'), 'utf8');

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}

const mf = new Miniflare({
  workers: [{
    config: {
      name: 'r25e-worker', type: 'worker', compatibilityDate: '2026-09-01',
      manifest: { mainModule: 'worker.mjs', modulesRoot: '/',
        modules: { 'worker.mjs': { type: 'esm', contents: workerSrc } } },
      env: { DB: { type: 'd1', name: 'r25e-db' }, RATELIMIT: { type: 'kv', id: 'r25e-kv' } },
    },
  }],
});
const d1 = (await mf.getBindings()).DB;
for (const stmt of schema.replace(/^--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) {
  await d1.prepare(stmt).run();
}
function post(body, ip) {
  return mf.dispatchFetch('https://r25e.example/api/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  });
}
const cases = [
  ['source=/rune-tattoo-meanings/ → 落库该路径（非 other）', { source: '/rune-tattoo-meanings/' }, '/rune-tattoo-meanings/'],
  ['source=/celtic-tattoo-meanings/ → 落库该路径（非 other）', { source: '/celtic-tattoo-meanings/' }, '/celtic-tattoo-meanings/'],
  ['source_page=/rune-tattoo-meanings/（客户端字段名）→ 同样落库', { source_page: '/rune-tattoo-meanings/' }, '/rune-tattoo-meanings/'],
  ['负对照：白名单外路径仍回落 other', { source: '/not-a-r25-page/' }, 'other'],
];
let i = 0;
for (const [name, extra, expected] of cases) {
  i++;
  const email = `r25e-case${i}@e2e.local`;
  const r = await post({ email, website: '', ...extra }, `203.0.113.${i}`);
  const row = await d1.prepare('SELECT source_page FROM waitlist WHERE email = ?').bind(email).first();
  ok(r.status === 200 && row && row.source_page === expected,
     `${name} (http=${r.status}, got=${row ? row.source_page : 'NULL'}, want=${expected})`);
}
await mf.dispose();
console.log(fail === 0 ? `\nALL ${pass} CHECKS PASSED` : `\n${fail} FAILURES / ${pass} passed`);
process.exit(fail === 0 ? 0 : 1);
