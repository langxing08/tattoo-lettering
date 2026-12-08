// functions/api/_site/events/index.js — 平台站点事件契约接口 (task_6d083739e11148c9a7f1)。
// 写入现有 D1（wrangler.toml binding DB），沿用仓库现有 API 组织（wrangler Workers）。
// 本文件按 Functions 约定导出 onRequestGet/onRequestPost/onRequest，同时提供默认 fetch
// 便于 worker/worker.js 直接挂载（如平台不自动挂载 functions/api/_site/**，一行接线即可；
// 精确接线代码与本地 wrangler dev 验证步骤见同目录 README.md（events-404-fix 任务新增）——
// worker/** 不在该任务 Readable/Writable，接线需由授权该路径的任务落地）：
//   if (url.pathname === '/api/_site/events') {
//     return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
//   }
//   GET  （无参数）  → 健康检查，恒 2xx {"ok":true}（存储缺失只标注 storage:"missing"）
//   GET  ?recent=N  → 最近 N(1..100) 条事件，QA 验收查询用（匿名使用数据，非 PII）
//   POST           → 校验 schema 后写入 D1 表 site_events；非法 payload 一律 4xx
// 契约字段（前端埋点按此上报；未知顶层字段忽略，避免跨任务 400）：
//   name    必填 /^[A-Za-z0-9_.-]{1,64}$/ — page_view / copy_text / download_png …
//   path    可选 string ≤512 — location.pathname
//   session 可选 string ≤64 — 匿名会话 id
//   meta    可选 JSON object，序列化后 ≤2048 字符 — 标量维度（style、kind…）
//   ts      可选 毫秒 epoch（数字或数字串），缺省用服务器时间
// 另接受 [event,…] 或 {events:[…]} 批量（≤25 条，任一条非法整批 400）。
// 仓库无迁移目录 → 表不存在时自愈：CREATE TABLE IF NOT EXISTS 后重试一次。
// 全路径受控返回：仅存储不可用时 503 JSON，无未捕获 5xx。
const TABLE = 'site_events';
const MAX_BODY = 16384; // 单请求字符上限（约 16KB）
const MAX_BATCH = 25;
const NAME_RE = /^[A-Za-z0-9_.-]{1,64}$/;

let tableReady = false; // per-isolate memo；插入报 no such table 时自动复位重建

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
const bad = (error) => json({ ok: false, error }, 400);

async function ensureTable(d1) {
  if (tableReady) return;
  await d1.exec(`CREATE TABLE IF NOT EXISTS ${TABLE} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    path TEXT NOT NULL DEFAULT '',
    session TEXT,
    meta TEXT,
    ts TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  tableReady = true;
}

// 单条事件 schema 校验：返回 {event} 或 {error}
function validate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'event must be a JSON object' };
  if (typeof raw.name !== 'string' || !NAME_RE.test(raw.name)) return { error: 'name required (1-64 chars of A-Za-z0-9_.-)' };
  if (raw.path !== undefined && (typeof raw.path !== 'string' || raw.path.length > 512)) return { error: 'path must be a string of at most 512 chars' };
  if (raw.session !== undefined && (typeof raw.session !== 'string' || raw.session.length > 64)) return { error: 'session must be a string of at most 64 chars' };
  let meta = null;
  if (raw.meta !== undefined && raw.meta !== null) {
    if (typeof raw.meta !== 'object' || Array.isArray(raw.meta)) return { error: 'meta must be a JSON object' };
    meta = JSON.stringify(raw.meta);
    if (meta.length > 2048) return { error: 'serialized meta must be at most 2048 chars' };
  }
  let tsMs = Date.now();
  if (raw.ts !== undefined && raw.ts !== null) {
    if (typeof raw.ts !== 'number' && typeof raw.ts !== 'string') return { error: 'ts must be a millisecond epoch' };
    const n = Number(raw.ts);
    if (!Number.isFinite(n) || n <= 0 || n > 4102444800000) return { error: 'ts out of range' };
    tsMs = n;
  }
  return {
    event: {
      name: raw.name,
      path: typeof raw.path === 'string' ? raw.path : '',
      session: typeof raw.session === 'string' ? raw.session : null,
      meta,
      iso: new Date(tsMs).toISOString(),
    },
  };
}

function eventList(body) {
  if (Array.isArray(body)) return body;
  if (body && typeof body === 'object' && Array.isArray(body.events)) return body.events;
  return [body];
}

async function insertAll(d1, events) {
  const stmt = d1.prepare(`INSERT INTO ${TABLE} (name, path, session, meta, ts) VALUES (?1, ?2, ?3, ?4, ?5)`);
  for (const e of events) {
    try {
      await stmt.bind(e.name, e.path, e.session, e.meta, e.iso).run();
    } catch (err) {
      if (!/no such table/i.test(String((err && err.message) || err))) throw err;
      tableReady = false;
      await ensureTable(d1);
      await stmt.bind(e.name, e.path, e.session, e.meta, e.iso).run();
    }
  }
  return events.length;
}

async function handlePost(request, env) {
  if (!env || !env.DB) return json({ ok: false, error: 'storage_unavailable' }, 503);
  let raw, body;
  try {
    raw = await request.text(); // 不看 Content-Type：sendBeacon / keepalive 也能上报
  } catch {
    return bad('unreadable body');
  }
  if (raw.length > MAX_BODY) return bad('body too large');
  try {
    body = JSON.parse(raw);
  } catch {
    return bad('invalid JSON');
  }
  const list = eventList(body);
  if (!list.length) return bad('no events in payload');
  if (list.length > MAX_BATCH) return bad(`at most ${MAX_BATCH} events per request`);
  const events = [];
  for (const item of list) {
    const v = validate(item);
    if (v.error) return bad(v.error); // 任一条非法 → 整批 400
    events.push(v.event);
  }
  try {
    await ensureTable(env.DB);
    const written = await insertAll(env.DB, events);
    return json({ ok: true, written });
  } catch {
    return json({ ok: false, error: 'storage_unavailable' }, 503);
  }
}

async function handleGet(request, env) {
  const recent = new URL(request.url).searchParams.get('recent');
  if (!recent) return json({ ok: true, service: '_site/events', storage: env && env.DB ? 'd1' : 'missing' });
  if (!env || !env.DB) return json({ ok: false, error: 'storage_unavailable' }, 503);
  const n = Math.max(1, Math.min(100, parseInt(recent, 10) || 20));
  try {
    await ensureTable(env.DB);
    const rs = await env.DB
      .prepare(`SELECT id, name, path, session, meta, ts, created_at FROM ${TABLE} ORDER BY id DESC LIMIT ?1`)
      .bind(n)
      .all();
    return json({ ok: true, events: rs.results || [] });
  } catch {
    return json({ ok: false, error: 'storage_unavailable' }, 503);
  }
}

// Cloudflare Pages Functions 约定导出（method-specific 处理器优先于通用 onRequest）
export const onRequestGet = ({ request, env }) => handleGet(request, env);
export const onRequestPost = ({ request, env }) => handlePost(request, env);
export const onRequest = () => json({ ok: false, error: 'method not allowed' }, 405);

// Cloudflare Workers 模块约定导出（若由 worker/worker.js 直接 import 挂载本模块）
export default {
  async fetch(request, env) {
    if (request.method === 'GET' || request.method === 'HEAD') return handleGet(request, env);
    if (request.method === 'POST') return handlePost(request, env);
    return json({ ok: false, error: 'method not allowed' }, 405);
  },
};
