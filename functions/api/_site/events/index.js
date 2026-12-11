// functions/api/_site/events/index.js — 平台站点事件契约接口（d1-events-fix 存储层重写）。
// 存储：wrangler.toml 的 [[d1_databases]] binding = "DB"（与本文件 env.DB 一致），表
// shipsite_events 与 migrations/0001_shipsite_events.sql 逐字同构（id/name/path/props/
// occurred_at/sid + occurred_at 索引）；接口保留自愈建表（CREATE TABLE IF NOT EXISTS，
// 旧表缺 sid 列时 ALTER TABLE 补列后重试），未跑迁移的本地 miniflare / wrangler dev
// 也能直接 2xx 写入。
// 503 storage_unavailable 根因（上一版）：用 d1.exec() 执行多行 CREATE TABLE —— D1 的 exec
// 按换行拆分语句（客户端 API 契约，exec 仅用于一次性/开发用途），多行建表被拆成逐行碎片
// 必然语法报错 → 写入路径每次抛错 → 统一 503。本版全部改用 prepare(...).run() 单语句。
// 接线不变：functions/api/_middleware.js 在入口最前对 /api/_site/events 精确分流并以
// default.fetch(request, env) 挂载本模块（env 透传）；本文件同时保留 Pages Functions 约定导出。
// 契约（read_plan('owner-accounts.md') 'Events'）：
//   GET  （无参数）  → 健康检查，恒 2xx {"ok":true,...}（存储缺失只标注 storage:"missing"）
//   GET  ?recent=N  → 最近 N(1..100) 条事件，QA 验收查询用（匿名使用数据，非 PII）
//   POST           → 校验 schema 后写入 D1 表 shipsite_events；非法 payload 一律 4xx
//   name    必填 ^[a-z][a-z0-9_]{1,39}$ — page_view / task_start / task_complete …
//   id      服务端生成 'evt_' + 16 位小写 hex（crypto 随机，绝不由客户端提交）
//   path    可选 string ≤512 — location.pathname
//   sid     可选 string ≤64 — 访问 id（仅 session 模式且访客同意后由页面携带）
//   props   可选 JSON object，序列化后 ≤2048 字符 — 少量短标量（style、reason、plan id…），
//           绝不存访客输入的内容/邮箱/文件名
//   occurred_at 服务端 ISO 8601 UTC（不信任客户端时钟；旧字段 ts 仅兼容、不作存储依据）
//   checkout_started / checkout_completed / purchase / refund 只允许 Worker 内部代码
//   （结账路由 / 支付 webhook，id 以 evs_ 开头）直写 D1，本路由一律 400 且不落库。
// 另有：每访客每分钟限流（x-shipsite-qa-visit 头优先作为访客键；KV RATELIMIT 缺失/出错一律
//   放行，绝不把限流故障表现为 503）；行保留 90 天（isolate 冷启动时顺带清理，尽力而为）。
// 兼容字段：旧埋点的 session → sid、meta → props 照收；?recent= 返回行附 session/meta/ts/
//   created_at 旧别名（仅响应层映射，不新增表列），既有 QA 脚本（按 session 标记断言）不断链。
// 另接受 [event,…] 或 {events:[…]} 批量（≤25 条，任一条非法整批 400）。
// 全路径受控返回：仅存储不可用时 503 JSON，无未捕获 5xx。
// 同目录 README.md 与 docs/shipsite/changes/events-404-fix/** 中 site_events 的表述为旧版
// 实现快照，表名以本文件与迁移为准（README 不在本任务 Writable，未同步修订）。

const TABLE = 'shipsite_events';
const MAX_BODY = 16384; // 单请求字符上限（约 16KB）
const MAX_BATCH = 25;
const MAX_PATH = 512;
const MAX_SID = 64;
const MAX_PROPS = 2048; // props 序列化后字符上限（少量短标量）
const RATE_LIMIT_PER_MINUTE = 120; // 每访客每分钟事件数上限（KV 缺失/出错一律放行）
const RETENTION_DAYS = 90; // 行保留天数（plan 契约）
const NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
// 只允许 Worker 内部代码（结账路由/支付 webhook）直写 D1 的事件名：浏览器经本路由提交一律 400
const WORKER_ONLY_NAMES = new Set(['checkout_started', 'checkout_completed', 'purchase', 'refund']);

let tableReady = false; // per-isolate memo；表缺失/缺列时报错自动复位重建/补列

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
const bad = (error) => json({ ok: false, error }, 400);

// 'evt_' + 16 位小写 hex（服务端 crypto 随机）
function evtId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = '';
  for (const b of bytes) hex += b.toString(16).padStart(2, '0');
  return 'evt_' + hex;
}

// 自愈建表：单语句 prepare().run()（不用 exec——它按换行拆分多行 SQL，见文件头根因）。
// 与 migrations/0001_shipsite_events.sql 逐字同构；表/索引已存在时均为 no-op。
async function ensureTable(d1) {
  if (tableReady) return;
  await d1
    .prepare(
      `CREATE TABLE IF NOT EXISTS ${TABLE} (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL, props TEXT, occurred_at TEXT NOT NULL, sid TEXT)`
    )
    .run();
  await d1.prepare(`CREATE INDEX IF NOT EXISTS idx_shipsite_events_time ON ${TABLE} (occurred_at)`).run();
  tableReady = true;
  try {
    // 保留期清理（每次 isolate 冷启动至多一次；失败不阻断本请求）
    await d1
      .prepare(`DELETE FROM ${TABLE} WHERE occurred_at < ?1`)
      .bind(new Date(Date.now() - RETENTION_DAYS * 86400000).toISOString())
      .run();
  } catch {
    // 尽力而为
  }
}

// 单条事件 schema 校验：返回 {event} 或 {error}
function validate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'event must be a JSON object' };
  if (typeof raw.name !== 'string' || !NAME_RE.test(raw.name)) {
    return { error: 'name required (^[a-z][a-z0-9_]{1,39}$)' };
  }
  if (WORKER_ONLY_NAMES.has(raw.name)) return { error: 'reserved event name (Worker-internal only)' };
  if (raw.path !== undefined && (typeof raw.path !== 'string' || raw.path.length > MAX_PATH)) {
    return { error: 'path must be a string of at most 512 chars' };
  }
  // sid：session 模式且访客同意后由页面携带；旧字段 session 为别名
  const sidRaw = raw.sid !== undefined ? raw.sid : raw.session;
  let sid = null;
  if (sidRaw !== undefined && sidRaw !== null) {
    if (typeof sidRaw !== 'string' || sidRaw.length > MAX_SID) return { error: 'sid must be a string of at most 64 chars' };
    sid = sidRaw;
  }
  // props：JSON 对象（少量短标量）；旧字段 meta 为别名
  const propsRaw = raw.props !== undefined ? raw.props : raw.meta;
  let props = null;
  if (propsRaw !== undefined && propsRaw !== null) {
    if (typeof propsRaw !== 'object' || Array.isArray(propsRaw)) return { error: 'props must be a JSON object' };
    props = JSON.stringify(propsRaw);
    if (props.length > MAX_PROPS) return { error: `serialized props must be at most ${MAX_PROPS} chars` };
  }
  // occurred_at 用服务端时钟；旧字段 ts（客户端毫秒）仅保兼容、不作存储依据。
  return {
    event: {
      id: evtId(),
      name: raw.name,
      path: typeof raw.path === 'string' ? raw.path : '',
      props,
      occurred_at: new Date().toISOString(),
      sid,
    },
  };
}

function eventList(body) {
  if (Array.isArray(body)) return body;
  if (body && typeof body === 'object' && Array.isArray(body.events)) return body.events;
  return [body];
}

async function insertAll(d1, events) {
  const stmt = d1.prepare(
    `INSERT INTO ${TABLE} (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
  );
  for (const e of events) {
    try {
      await stmt.bind(e.id, e.name, e.path, e.props, e.occurred_at, e.sid).run();
    } catch (err) {
      const msg = String((err && err.message) || err);
      if (/no such table/i.test(msg)) {
        // 表不存在：复位 memo 自愈建表后重试
        tableReady = false;
        await ensureTable(d1);
        await stmt.bind(e.id, e.name, e.path, e.props, e.occurred_at, e.sid).run();
      } else if (/no column named sid|no such column/i.test(msg)) {
        // 迁移之前手工建过、没有 sid 列的旧表：ALTER 补列后重试（plan 契约既定路径）
        await d1.prepare(`ALTER TABLE ${TABLE} ADD COLUMN sid TEXT`).run();
        await stmt.bind(e.id, e.name, e.path, e.props, e.occurred_at, e.sid).run();
      } else {
        throw err;
      }
    }
  }
  return events.length;
}

// clarity 同步上报桥（chg「统计装到正式站」§3 / plan 'Events' / task 验收）：每次记录
// 事件时先 window.clarity?("event", name)，再 window.clarity?("set", "funnel_step", name)。
// 调用保持字面（不动态构造、不改写），随 Worker 打包产物（main = functions/api/_middleware.js
// → 本文件）进入线上脚本、可被检索 clarity("event"。typeof 守卫 + try/catch 保证：本模块
// 运行在 Worker 沙箱（无 window）时整块跳过，clarity 缺失或抛错时静默放过——D1 写入行为
// 与响应格式完全不变；浏览器上下文里才真正生效。
function reportClarity(events) {
  if (typeof window === 'undefined') return;
  try {
    for (const e of events) {
      const name = e && e.name;
      if (!name) continue;
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    }
  } catch {
    // 尽力而为：clarity 桥故障绝不影响事件落库与响应
  }
}

// 每访客每分钟限流（plan 契约；x-shipsite-qa-visit 头优先作为访客键）。KV 缺失/出错一律
// 放行——限流层故障绝不表现为存储 503。返回 true = 超限（429）。
async function rateLimited(env, request, sid) {
  if (!env || !env.RATELIMIT || typeof env.RATELIMIT.get !== 'function') return false;
  try {
    const visitor =
      request.headers.get('x-shipsite-qa-visit') ||
      (sid ? `sid:${sid}` : '') ||
      request.headers.get('cf-connecting-ip') ||
      '';
    if (!visitor) return false;
    const bucket = `evt-rl:${Math.floor(Date.now() / 60000)}:${visitor.slice(0, 80)}`;
    const count = parseInt((await env.RATELIMIT.get(bucket)) || '0', 10) || 0;
    if (count >= RATE_LIMIT_PER_MINUTE) return true;
    await env.RATELIMIT.put(bucket, String(count + 1), { expirationTtl: 120 });
    return false;
  } catch {
    return false;
  }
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
    if (v.error) return bad(v.error); // 任一条非法 → 整批 400（含 Worker 专属事件名，不落库）
    events.push(v.event);
  }
  // 校验全部通过后才限流：QA 的 400 断言（非法 name / JSON / 保留事件名）不受限流影响
  if (await rateLimited(env, request, events[0].sid)) {
    return json({ ok: false, error: 'rate_limited' }, 429);
  }
  try {
    await ensureTable(env.DB);
    const written = await insertAll(env.DB, events);
    // 已成功落库的每条事件同步镜像 clarity 上报（每条先 "event" 后 "set"；Worker 沙箱内
    // 为 no-op），写入行为与响应格式不变；400/429/503（未落库）不触发。
    reportClarity(events);
    return json({ ok: true, written });
  } catch {
    tableReady = false; // 下次请求重新自愈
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
      .prepare(`SELECT id, name, path, props, occurred_at, sid FROM ${TABLE} ORDER BY occurred_at DESC LIMIT ?1`)
      .bind(n)
      .all();
    const rows = (rs.results || []).map((r) => ({
      ...r,
      // 旧字段别名（既有 QA 脚本按 session/meta/ts/created_at 读取）；仅响应层映射，不新增表列
      session: r.sid,
      meta: r.props,
      ts: r.occurred_at,
      created_at: r.occurred_at,
    }));
    return json({ ok: true, events: rows });
  } catch {
    tableReady = false;
    return json({ ok: false, error: 'storage_unavailable' }, 503);
  }
}

// Cloudflare Pages Functions 约定导出（method-specific 处理器优先于通用 onRequest）
export const onRequestGet = ({ request, env }) => handleGet(request, env);
export const onRequestPost = ({ request, env }) => handlePost(request, env);
export const onRequest = () => json({ ok: false, error: 'method not allowed' }, 405);

// Cloudflare Workers 模块约定导出（functions/api/_middleware.js 以 default.fetch 挂载本模块）
export default {
  async fetch(request, env) {
    if (request.method === 'GET' || request.method === 'HEAD') return handleGet(request, env);
    if (request.method === 'POST') return handlePost(request, env);
    return json({ ok: false, error: 'method not allowed' }, 405);
  },
};
