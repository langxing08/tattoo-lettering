// functions/api/_site/signup/index.js — 邮箱注册引导提交端点（轻量，task_29c111c3e74c4266946f）。
// 「保存换注册漏斗」第 2 步的提交面：访客免注册保存 7 天后，轻量引导「注册后永久保存」，
// 注册只需邮箱——本端点接收该邮箱并持久化记录，返回 JSON 成功/失败态；注册引导绝不阻断
// 免费预览与下载（本端点不在任何预览/下载代码路径上）。
//
// 存储（任务契约：不改动现有 bindings 与迁移文件；如需新表则仅以现有 settings/events 结构
// 存储）：复用 migrations/0003_shipsite_settings.sql 的 site_settings 表（同一 D1 binding
// env.DB），不新建表、不改 wrangler.toml、不加迁移：
//   key   = 'signup:' + 小写规范化邮箱 —— 每邮箱一行，天然去重幂等
//   value = JSON 字符串 { email, created_at, updated_at, count, path, sid }
//           （count = 该邮箱累计提交次数；created_at 保留首次提交时间；重复提交仍 200）
// 不写 shipsite_events：该表契约明确「props 绝不存邮箱等访客输入」（见
// functions/api/_site/events/index.js）；漏斗埋点 save / signup_prompt 由前端走既有
// /api/_site/events 通道提交（两个名字均满足其 name 校验），本端点只负责邮箱记录本身。
// 本地 miniflare / 未跑迁移的环境：与 events 相同的自愈建表（CREATE TABLE IF NOT EXISTS，
// 与 0003 迁移的建表语句逐字同构，prepare().run() 单语句——exec 会按换行拆语句，根因见
// events 文件头），无需新迁移即可写入。
//
// 契约：
//   POST /api/_site/signup  body JSON { email 必填, path? ≤512, sid? ≤64 }
//     合法邮箱     → 200 {"ok":true,"saved":true}，site_settings 持久化/更新一行
//     非法邮箱 / 非法 JSON / 字段超长 → 400 {"ok":false,"error":"…"}
//     超出限流     → 429 {"ok":false,"error":"rate_limited"}
//     仅存储不可用 → 503 {"ok":false,"error":"storage_unavailable"}（无未捕获 5xx）
//   GET（/ HEAD）/api/_site/signup → 健康检查，恒 2xx {"ok":true,"service":"_site/signup",…}
//     （刻意不提供任何读取已存邮箱的路由——邮箱是 PII，避免枚举/泄露面；验收可直查 D1）
//   其余方法 → 405
// 邮箱基础格式校验：trim 后非空、总长 ≤254（RFC 5321）、/^[^\s@]+@[^\s@]+\.[^\s@]+$/。
// 限流与 events 同款：x-shipsite-qa-visit 优先、CF-Connecting-IP 兜底作访客键；KV RATELIMIT
// 缺失/出错一律放行，绝不把限流故障表现为 503；校验全部通过后才计数（400 断言不受限流
// 影响，同 events 契约）。上限 5 次/访客/分钟——注册引导是低频动作。
// 接线：functions/api/_middleware.js 在 events 分流旁以同款精确分流挂载本模块
// （default.fetch，env 透传）；本文件同时保留 Cloudflare Pages Functions 约定导出。

const TABLE = 'site_settings';
const KEY_PREFIX = 'signup:';
const MAX_BODY = 2048; // 单请求字符上限（本端点只收 email/path/sid，远小于 events）
const MAX_EMAIL = 254; // RFC 5321 邮箱总长上限
const MAX_PATH = 512; // 与 events 的 path 上限一致（location.pathname）
const MAX_SID = 64; // 与 events 的 sid 上限一致（访客 id）
const RATE_LIMIT_PER_MINUTE = 5; // 每访客每分钟提交上限（KV 缺失/出错一律放行）
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let tableReady = false; // per-isolate memo；表缺失报错时复位自愈

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
const bad = (error) => json({ ok: false, error }, 400);

// 自愈建表：单语句 prepare().run()，与 migrations/0003_shipsite_settings.sql 的建表逐字同构
//（表已存在时 no-op）。不补插 0003 的 clarity_id 数据行——那是迁移的职责，与本端点无关。
async function ensureTable(d1) {
  if (tableReady) return;
  await d1.prepare(`CREATE TABLE IF NOT EXISTS ${TABLE} (key TEXT PRIMARY KEY, value TEXT NOT NULL)`).run();
  tableReady = true;
}

// 请求 schema 校验：返回 {email, key, path, sid} 或 {error}
function validate(raw) {
  if (typeof raw.email !== 'string') return { error: 'email required (string)' };
  const email = raw.email.trim();
  if (!email) return { error: 'email required' };
  if (email.length > MAX_EMAIL) return { error: `email must be at most ${MAX_EMAIL} chars` };
  if (!EMAIL_RE.test(email)) return { error: 'invalid email format' };
  let path = null;
  if (raw.path !== undefined && raw.path !== null) {
    if (typeof raw.path !== 'string' || raw.path.length > MAX_PATH) {
      return { error: 'path must be a string of at most 512 chars' };
    }
    path = raw.path;
  }
  let sid = null;
  if (raw.sid !== undefined && raw.sid !== null) {
    if (typeof raw.sid !== 'string' || raw.sid.length > MAX_SID) {
      return { error: 'sid must be a string of at most 64 chars' };
    }
    sid = raw.sid;
  }
  return { email, key: KEY_PREFIX + email.toLowerCase(), path, sid };
}

// 每访客每分钟限流（访客键优先级与 events 相同）。KV 缺失/出错一律放行。true = 超限（429）。
async function rateLimited(env, request) {
  if (!env || !env.RATELIMIT || typeof env.RATELIMIT.get !== 'function') return false;
  try {
    const visitor =
      request.headers.get('x-shipsite-qa-visit') ||
      request.headers.get('cf-connecting-ip') ||
      '';
    if (!visitor) return false;
    const bucket = `signup-rl:${Math.floor(Date.now() / 60000)}:${visitor.slice(0, 80)}`;
    const count = parseInt((await env.RATELIMIT.get(bucket)) || '0', 10) || 0;
    if (count >= RATE_LIMIT_PER_MINUTE) return true;
    await env.RATELIMIT.put(bucket, String(count + 1), { expirationTtl: 120 });
    return false;
  } catch {
    return false;
  }
}

// 持久化：先读旧行合并（count 累计、created_at 保留首次），再 upsert 覆盖（ON CONFLICT DO
// UPDATE 与迁移 0003 同款写法）。同一邮箱重复提交幂等：仍一行、返回同一成功态。
async function persist(d1, key, record) {
  let count = 1;
  let createdAt = record.updated_at;
  try {
    const prev = await d1.prepare(`SELECT value FROM ${TABLE} WHERE key = ?1`).bind(key).first();
    if (prev && typeof prev.value === 'string') {
      const old = JSON.parse(prev.value);
      if (old && typeof old.count === 'number' && old.count >= 1) count = old.count + 1;
      if (old && typeof old.created_at === 'string' && old.created_at) createdAt = old.created_at;
    }
  } catch {
    // 旧行缺失/不可解析：按新记录覆盖，绝不因此失败
  }
  await d1
    .prepare(`INSERT INTO ${TABLE} (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
    .bind(key, JSON.stringify({ ...record, count, created_at: createdAt }))
    .run();
}

async function handlePost(request, env) {
  if (!env || !env.DB) return json({ ok: false, error: 'storage_unavailable' }, 503);
  let raw, body;
  try {
    raw = await request.text(); // 不看 Content-Type：fetch / sendBeacon 都能提交
  } catch {
    return bad('unreadable body');
  }
  if (raw.length > MAX_BODY) return bad('body too large');
  try {
    body = JSON.parse(raw);
  } catch {
    return bad('invalid JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return bad('body must be a JSON object');
  const v = validate(body);
  if (v.error) return bad(v.error);
  // 校验全部通过后才限流：非法邮箱的 400 断言不受限流影响（同 events 契约）
  if (await rateLimited(env, request)) return json({ ok: false, error: 'rate_limited' }, 429);
  const now = new Date().toISOString();
  try {
    await ensureTable(env.DB);
    await persist(env.DB, v.key, { email: v.email, path: v.path, sid: v.sid, created_at: now, updated_at: now });
    return json({ ok: true, saved: true });
  } catch {
    tableReady = false; // 下次请求重新自愈
    return json({ ok: false, error: 'storage_unavailable' }, 503);
  }
}

async function handleGet(request, env) {
  // 恒 2xx 健康检查；不提供读取已存邮箱的任何路由（PII 不外泄）
  return json({ ok: true, service: '_site/signup', storage: env && env.DB ? 'd1' : 'missing' });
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
