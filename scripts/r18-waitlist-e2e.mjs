// r18-waitlist-e2e.mjs — R18 (t_44b1dba5) verify: waitlist feature 字段全链路（真实 miniflare 运行）。
// 用本地 miniflare 加载生产 worker/worker.js（临时 D1+KV），对 /api/waitlist 提交带/不带
// feature 的请求，断言 D1 落库 feature 正确（含白名单回落 generic、非法值回落、
// source 双字段名兼容、honeypot/400 行为不变）。
// 用法: node scripts/r18-waitlist-e2e.mjs   （退出码 0=全过, 1=有 FAIL）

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
      name: 'r18-worker',
      type: 'worker',
      compatibilityDate: '2026-09-01',
      manifest: {
        mainModule: 'worker.mjs',
        modulesRoot: '/',
        modules: { 'worker.mjs': { type: 'esm', contents: workerSrc } },
      },
      env: {
        DB: { type: 'd1', name: 'r18-db' },
        RATELIMIT: { type: 'kv', id: 'r18-kv' },
      },
    },
  }],
});

async function db() {
  const env = await mf.getBindings();
  return env.DB;
}

function post(body, ip) {
  return mf.dispatchFetch('https://r18.example/api/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip || '203.0.113.77' },
    body: JSON.stringify(body),
  });
}

const d1 = await db();
// init schema（R18 版 CREATE TABLE 已含 feature 列；先剔除注释行再切分）
{
  const stmts = schema.replace(/^--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean);
  for (const stmt of stmts) await d1.prepare(stmt).run();
}

const cases = [
  // [说明, 提交体, 预期 feature]
  ['feature=true_size_svg (source 字段名) → 落库 true_size_svg', { source: '/', feature: 'true_size_svg' }, 'true_size_svg'],
  ['feature=stencil_outline (source_page 字段名) → 落库 stencil_outline', { source_page: '/cursive-tattoo-lettering/', feature: 'stencil_outline' }, 'stencil_outline'],
  ['feature=mirror_transfer → 落库 mirror_transfer', { source: '/', feature: 'mirror_transfer' }, 'mirror_transfer'],
  ['feature=hi_res → 落库 hi_res', { source: '/', feature: 'hi_res' }, 'hi_res'],
  ['feature=photo_mockup (B2 信号) → 落库 photo_mockup', { source: '/', feature: 'photo_mockup' }, 'photo_mockup'],
  ['feature=b2_ai_image → 落库 b2_ai_image', { source: '/', feature: 'b2_ai_image' }, 'b2_ai_image'],
  ['feature 缺省（ladder / 页面级 CTA）→ 落库 generic', { source: 'ladder' }, 'generic'],
  ['feature=generic 显式 → 落库 generic', { source: '/', feature: 'generic' }, 'generic'],
  ['feature 非法值（注入尝试）→ 回落 generic', { source: '/', feature: "x'); DROP TABLE waitlist;--" }, 'generic'],
  ['feature=legacy_unknown 不在白名单 → 回落 generic（该值仅迁移回填）', { source: '/', feature: 'legacy_unknown' }, 'generic'],
];

let i = 0;
for (const [name, extra, expected] of cases) {
  i++;
  const email = `r18-case${i}@e2e.local`;
  // 每用例独立 IP，避免触发 5/h 限速
  const r = await post({ email, website: '', ...extra }, `203.0.114.${i}`);
  const row = await d1.prepare('SELECT feature, source_page FROM waitlist WHERE email = ?').bind(email).first();
  ok(r.status === 200 && row && row.feature === expected,
     `${name} (http=${r.status}, got=${row ? row.feature : 'NULL'}, want=${expected})`);
}

// 回归守卫：honeypot 静默丢弃 + 不落库
const hp = await post({ email: 'r18-hp@e2e.local', source: '/', feature: 'hi_res', website: 'x' });
const hpRow = await d1.prepare("SELECT COUNT(*) AS n FROM waitlist WHERE email = 'r18-hp@e2e.local'").first();
ok(hp.status === 200 && hpRow.n === 0, 'honeypot 静默丢弃且不落库（行为不变）');

// 回归守卫：非法邮箱 400
const bad = await post({ email: 'not-an-email', source: '/', feature: 'hi_res' });
ok(bad.status === 400, '非法邮箱仍 400（行为不变）');

// 回归守卫：重复邮箱同一成功响应，feature 不被更新（防枚举语义不变）
const dupA = await post({ email: 'r18-dup@e2e.local', source: '/', feature: 'hi_res', website: '' }, '203.0.115.1');
const dupB = await post({ email: 'r18-dup@e2e.local', source: '/', feature: 'stencil_outline', website: '' }, '203.0.115.2');
const dupRow = await d1.prepare("SELECT feature FROM waitlist WHERE email = 'r18-dup@e2e.local'").first();
ok(dupA.status === 200 && dupB.status === 200 && dupRow.feature === 'hi_res',
   '重复邮箱同一成功响应且 feature 不更新（ON CONFLICT DO NOTHING）');

// R17.2 回归：source 白名单语义不受 feature 影响
const r172 = await post({ email: 'r18-r172@e2e.local', source: '/not-a-page/', feature: 'hi_res', website: '' }, '203.0.116.1');
const r172row = await d1.prepare("SELECT source_page, feature FROM waitlist WHERE email = 'r18-r172@e2e.local'").first();
ok(r172.status === 200 && r172row.source_page === 'other' && r172row.feature === 'hi_res',
   'source 白名单外仍落 other，feature 照常落库（两字段独立）');

await mf.dispose();
console.log(fail === 0 ? `\nALL ${pass} CHECKS PASSED` : `\n${fail} FAILURES / ${pass} passed`);
process.exit(fail === 0 ? 0 : 1);
