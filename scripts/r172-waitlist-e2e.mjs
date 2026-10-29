// r172-waitlist-e2e.mjs — R17.2 P2 verify: waitlist source 字段名前后端一致性（真实 miniflare 运行）。
// 用本地 miniflare 加载生产 worker/worker.js（临时 D1+KV），对 /api/waitlist 分别以
// `source`（线上客户端实际发送的字段名）与 `source_page`（仓库客户端字段名）提交，
// 断言 D1 落库 source_page 均为非 other 的预期来源。
// 用法: node scripts/r172-waitlist-e2e.mjs   （退出码 0=全过, 1=有 FAIL）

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
      name: 'r172-worker',
      type: 'worker',
      compatibilityDate: '2026-09-01',
      manifest: {
        mainModule: 'worker.mjs',
        modulesRoot: '/',
        modules: { 'worker.mjs': { type: 'esm', contents: workerSrc } },
      },
      env: {
        DB: { type: 'd1', name: 'r172-db' },
        RATELIMIT: { type: 'kv', id: 'r172-kv' },
      },
    },
  }],
});

async function db() {
  const env = await mf.getBindings();
  return env.DB;
}

function post(body, ip) {
  return mf.dispatchFetch('https://r172.example/api/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip || '203.0.113.77' },
    body: JSON.stringify(body),
  });
}

const cases = [
  // [说明, 提交体字段, 预期 source_page]
  ['body.source (线上部署客户端字段名) → 落库非 other', { source: '/' }, '/'],
  ['body.source_page (仓库客户端字段名) → 落库非 other', { source_page: '/cursive-tattoo-lettering/' }, '/cursive-tattoo-lettering/'],
  ['R16.2 新路由 /tattoo-size-chart/wrist/ (source) 不再落 other', { source: '/tattoo-size-chart/wrist/' }, '/tattoo-size-chart/wrist/'],
  ['ladder (source) → ladder', { source: 'ladder' }, 'ladder'],
  ['两个字段同传 → source_page 优先', { source: 'ladder', source_page: '/' }, '/'],
  ['白名单外路径 → 仍回落 other（安全行为不变）', { source: '/not-a-page/' }, 'other'],
  ['缺省来源 → other（默认行为不变）', {}, 'other'],
];

const d1 = await db();
// init schema（剔除注释行后切分 — schema.sql 自 R18 起带注释块）
for (const stmt of schema.replace(/^--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) {
  await d1.prepare(stmt).run();
}

let i = 0;
for (const [name, extra, expected] of cases) {
  i++;
  const email = `r172-case${i}@e2e.local`;
  // 每用例独立 IP，避免触发 5/h 限速（限速行为另有守卫）
  const r = await post({ email, website: '', ...extra }, `203.0.113.${i}`);
  const row = await d1.prepare('SELECT source_page FROM waitlist WHERE email = ?').bind(email).first();
  ok(r.status === 200 && row && row.source_page === expected,
     `${name} (http=${r.status}, got=${row ? row.source_page : 'NULL'}, want=${expected})`);
}

// honeypot 静默丢弃 + 不落库（回归守卫）
const hp = await post({ email: 'r172-hp@e2e.local', source: '/', website: 'x' });
const hpRow = await d1.prepare("SELECT COUNT(*) AS n FROM waitlist WHERE email = 'r172-hp@e2e.local'").first();
ok(hp.status === 200 && hpRow.n === 0, 'honeypot 静默丢弃且不落库（行为不变）');

// 非法邮箱 400（回归守卫）
const bad = await post({ email: 'not-an-email', source: '/' });
ok(bad.status === 400, '非法邮箱仍 400（行为不变）');

await mf.dispose();
console.log(fail === 0 ? `\nALL ${pass} CHECKS PASSED` : `\n${fail} FAILURES / ${pass} passed`);
process.exit(fail === 0 ? 0 : 1);
