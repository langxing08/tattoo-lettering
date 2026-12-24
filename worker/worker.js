// worker.js — P0: serve static assets + POST /api/waitlist (唯一服务端写入点, moshu-backend-architecture-v0 §6.1)
// D1 waitlist 表 SQL 见 schema.sql；KV ratelimit 用于 IP 限速。

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };
const SOURCE_WHITELIST = new Set([
  '/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/', '/old-english-tattoo-lettering/',
  '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/celtic-tattoo-lettering/',
  '/numbers-tattoo-lettering/', '/tattoo-font-generator-copy-and-paste/',
  // R15 culture cluster
  '/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/arabic-tattoo-generator/',
  '/viking-tattoo-generator/', '/ambigram-tattoo-generator/', '/tribal-tattoo-lettering/',
  // R27 (t_74caf335): korean + greek generator routes join the whitelist at launch
  '/korean-tattoo-generator/', '/greek-tattoo-generator/',
  '/about/', '/privacy/', '/terms/', '/contact/',
  // R17.2: R16.2 batch-2 routes had never joined the whitelist — any waitlist
  // submitted on those pages was silently funneled to 'other'. (Sub-routes kept
  // literal so verify.mjs can assert whitelist/sitemap parity by string match.)
  '/lettering-styles/', '/writing-systems/', '/tattoo-size-chart/',
  '/tattoo-size-chart/wrist/', '/tattoo-size-chart/arm/', '/tattoo-size-chart/chest/',
  '/tattoo-size-chart/neck/', '/tattoo-size-chart/back/', '/tattoo-size-chart/leg/',
  '/tattoo-size-chart/hand/', '/tattoo-size-chart/ankle/',
  // R20.1 (t_8eaa43ff): random placement generator route joins the whitelist
  // (same parity contract as above — literal so verify.mjs string-matches it).
  '/random-tattoo-placement-generator/',
  // R23a (t_2ac9f100): 3 style pages + A–Z aggregate + morse generator join the
  // whitelist (same literal parity contract).
  '/typewriter-tattoo-lettering/', '/graffiti-tattoo-lettering/', '/handwriting-tattoo-lettering/',
  '/tattoo-lettering-alphabet/', '/morse-code-tattoo-generator/',
  // R25c (t_933178ec): meaning-cluster pages (same literal parity contract).
  '/rune-tattoo-meanings/', '/celtic-tattoo-meanings/',
  'ladder',
]);
// R18 (t_44b1dba5): waitlist 需求信号按功能落库（feature 列，schema.sql）。
// 枚举白名单（统计脚本 waitlist-stats.mjs 的 FEATURES 必须与这里逐字对齐）：
const FEATURE_WHITELIST = new Set([
  'true_size_svg', 'stencil_outline', 'mirror_transfer', 'hi_res',
  'photo_mockup',   // B2 SHELVED 信号机制（PRD v1.3.1 §B2）
  'b2_ai_image',    // 预留：B2 重启评估的 AI 路线意向位
  'generic',        // 无功能上下文的入口（ladder / 页面级 CTA / footer）
]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// IndexNow key（change: 站长要求立即修复 — /indexnow-key.txt 恢复 200）：本项目
// 的 IndexNow key 与仓库既有验证文件 public/c654f0c9764f8248d8c5b849e024f1c5.txt
// 逐字一致；public/indexnow-key.txt（构建时原样拷入 dist/indexnow-key.txt）内容
// 同步为同一 key——旧文件里是一个无出处的占位 key，健康检查因此报 indexnow_key
// degraded。
const INDEXNOW_KEY = 'c654f0c9764f8248d8c5b849e024f1c5';

// Content-Security-Policy — production zone only; workers.dev preview responses
// stay unchanged (no CSP), same surface as the preview noindex header below.
// Allows the analytics vendors kept current in lib/site-config.json analyticsTags:
// GA4 + GTM (googletagmanager / google-analytics), Clarity, Cloudflare Web
// Analytics and Plausible. script-src covers the tag loaders; connect-src covers
// the beacon/collect endpoints those tags POST to. 'self' + 'unsafe-inline'
// preserve the site's own bundled scripts and inline JSON-LD exactly as they
// behaved before any policy existed.
const PRODUCTION_CSP = [
  "script-src 'self' 'unsafe-inline' www.googletagmanager.com googletagmanager.com *.google-analytics.com *.clarity.ms www.clarity.ms static.cloudflareinsights.com cloudflareinsights.com plausible.shipsolo.io",
  "connect-src 'self' www.googletagmanager.com googletagmanager.com *.google-analytics.com *.clarity.ms www.clarity.ms static.cloudflareinsights.com cloudflareinsights.com plausible.shipsolo.io",
].join('; ');

async function sha256Hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// trailing-slash-500-fix（task_a509d3554ab94cd8af59）：301 一律经这里构造——
// 等价于 Response.redirect(location, 301)，但 headers 不带 workerd 的 immutable
// guard：本文件之外任何一层（wrangler.toml main 委托的 functions/api/_middleware.js
// 委托层、平台统一加头）对它 set() 都不再抛 TypeError → error 1101（500）。
// try/catch 只能护住本文件自己这一层，可变 headers 从源头消除隐患。
// 根因与修复详见 docs/shipsite/changes/trailing-slash-500-fix.md。
function redirect301(location) {
  return new Response(null, { status: 301, headers: { Location: location } });
}

// nosniff（change: 站长要求立即修复）: 本 Worker 发出的每个响应统一带
// X-Content-Type-Options: nosniff——仅当响应尚无该头时设置，绝不覆盖已有值。
// 原 fetch 主体逐字移入 handleRequest，路由顺序与各分支行为保持不变；API、
// 静态资源（首页/sitemap/indexnow-key.txt）在外层统一过这道头。alternatives-1101
// 修复（task_c81c9289c6df49ec8e8e）曾在此给 set() 包 try/catch：当时 301 由
// Response.redirect() 构造、headers immutable，set() 抛 TypeError 未捕获即
// error 1101（无尾斜杠 URL 全量 500），见 docs/shipsite/changes/alternatives-1101-rootcause.md。
// trailing-slash-500-fix（task_a509d3554ab94cd8af59）起两个 301 改经 redirect301()
// 用可变 headers 构造——本文件之外任何一层（wrangler.toml main 委托的
// functions/api/_middleware.js 等）再加头也不会抛错；301 与其他响应一样带上
// nosniff，try/catch 保留作纵深防御。
// alternatives-1101 修复（task_c81c9289c6df49ec8e8e，根因分析见
// docs/shipsite/changes/alternatives-1101-rootcause.md）：handleRequest 的两个
// Response.redirect(...) 分支（尾斜杠 301、www→裸域 301）返回的 Response 其
// headers 在 workerd 中为 immutable——对它 headers.set() 抛 TypeError
// （Can't modify immutable headers），未捕获 → error 1101（HTTP 500）。线上
// /alternatives/tat-ink-ai 与 /alternatives/blackink-ai 首批以无尾斜杠形态
// 暴露（首页 Compare tools 区块与两页内链均为该形态），命中尾斜杠 301 即 500。
// 重定向响应无响应体：alternatives-1101 时 301 只能原样透传（headers immutable）。
// trailing-slash-500-fix（task_a509d3554ab94cd8af59）：两个 301 分支改经 redirect301()
// 以可变 headers 构造（状态码/Location/触发条件逐字不变），本层及上游任何加头都不再抛
// TypeError；nosniff 至此可统一落到 301。根因分析见 docs/shipsite/changes/trailing-slash-500-fix.md。
export default {
  async fetch(request, env, ctx) {
    const res = await handleRequest(request, env, ctx);
    if (res && !res.headers.has('X-Content-Type-Options')) {
      try {
        res.headers.set('X-Content-Type-Options', 'nosniff');
      } catch {
        // 纵深防御：trailing-slash-500-fix 后 301 已是可变 headers，本分支理论上
        // 不再触发（仅历史 Response.redirect 路径才需要）→ 原样透传
      }
    }
    return res;
  },
};

async function handleRequest(request, env, ctx) {
  const url = new URL(request.url);

    // preview/staging noindex (墨引 §8.6)
    const isWorkersDev = url.hostname.endsWith('.workers.dev');
    const headers = new Headers();
    if (isWorkersDev) headers.set('X-Robots-Tag', 'noindex');

    if (url.pathname === '/api/waitlist' && request.method === 'POST') {
      return handleWaitlist(request, env, headers);
    }

    // site event record（change: 统计装到正式站）— POST /api/_site/events 在下方
    // 通用 /api/* 404 之前接管：page_view 与关键动作逐条落 shipsite_events（D1, DB）。
    if (url.pathname === '/api/_site/events' && request.method === 'POST') {
      return handleSiteEvent(request, env, headers);
    }

    // site settings（change: 统计装到正式站, task_0e66d778ce934852ba28）— GET
    // /api/_site/settings 在通用 /api/* 404 之前接管：把 D1 site_settings（binding DB，
    // 建表与 clarity_id upsert 见 migrations/0002_shipsite_clarity.sql）以 JSON 提供给
    // 页面，客户端分析装载器（components/AnalyticsTags.tsx）初始化 Clarity 时读真实 id，
    // 不依赖打包配置文件。
    if (url.pathname === '/api/_site/settings' && request.method === 'GET') {
      return handleSiteSettings(env, headers);
    }

    // /api/* never gets trailing-slash redirects or static fallback (R9.5 P1-2)
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: JSON_HEADERS });
    }

    // IndexNow 验证文件（change: 站长要求立即修复）：GET /indexnow-key.txt 必须
    // 稳定 200（线上健康检查与 Bing 自动提交链路都读它）。dist/indexnow-key.txt
    // （构建时从 public/indexnow-key.txt 拷入）经 run_worker_first 本就由 ASSETS
    // 命中，这里再显式返回同一 key 的 text/plain 200 兜底，静态资源层任何变化都
    // 不影响该端点；key 与 public/c654f0c9764f8248d8c5b849e024f1c5.txt 逐字一致。
    if (url.pathname === '/indexnow-key.txt' && request.method === 'GET') {
      return new Response(INDEXNOW_KEY + '\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // trailing slash 301 (D9: 带尾斜杠为规范形态；不带 → 301)——经 redirect301()
    // 用可变 headers 构造（trailing-slash-500-fix：Response.redirect() 的 immutable
    // headers 一旦被上游层加头即抛 TypeError → error 1101，曾致无尾斜杠竞品页 500）。
    if (url.pathname !== '/' && !url.pathname.endsWith('/') && !url.pathname.includes('.')) {
      return redirect301(url.origin + url.pathname + '/' + url.search);
    }
    // www → 裸域 301（同一 immutable headers 隐患，同一修复）
    if (url.hostname.startsWith('www.')) {
      return redirect301('https://' + url.hostname.slice(4) + url.pathname + url.search);
    }

    // Propagate response headers (e.g. workers.dev X-Robots-Tag set above) onto
    // static hits — env.ASSETS.fetch does not forward request headers we pass in
    // as response headers. (R9.6 P1-3; previously dead code.)
    // Production zone additionally carries Content-Security-Policy with the
    // analytics vendor hosts (PRODUCTION_CSP above); the workers.dev preview
    // keeps its previous header set unchanged.
    const res = await env.ASSETS.fetch(new Request(request));
    if (res && (headers.has('X-Robots-Tag') || !isWorkersDev)) {
      const out = new Response(res.body, res);
      if (headers.has('X-Robots-Tag')) out.headers.set('X-Robots-Tag', headers.get('X-Robots-Tag'));
      if (!isWorkersDev) out.headers.set('Content-Security-Policy', PRODUCTION_CSP);
      return out;
    }
    return res;
}

async function handleWaitlist(request, env, outHeaders) {
  outHeaders.set('Content-Type', 'application/json; charset=utf-8');

  let body;
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders }); }

  const email = String(body.email || '').trim().toLowerCase();
  // R17.2: accept both `source` and `source_page` body keys (first non-empty wins).
  // A mismatch between the deployed client (`source`) and this reader (`source_page`)
  // previously funneled every production sign-up into 'other'.
  let source = String(body.source_page || body.source || '');
  if (!source) source = 'other';
  if (!SOURCE_WHITELIST.has(source)) source = 'other';
  // R18: feature 参数同样白名单化；非法/缺省统一 generic（需求信号缺上下文，
  // 不能因为参数错而丢一次有效提交——email 本身已通过校验）。
  let feature = String(body.feature || '').trim();
  if (!FEATURE_WHITELIST.has(feature)) feature = 'generic';
  const honeypot = String(body.website || '');

  const ok = () => new Response(JSON.stringify({ ok: true }), { status: 200, headers: outHeaders });

  // honeypot: silent drop, same response as success
  if (honeypot) return ok();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return new Response(JSON.stringify({ error: 'invalid_email' }), { status: 400, headers: outHeaders });
  }

  // rate limit AFTER validation so users get useful feedback first; 5/h per IP hash (KV TTL 1h)
  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  const day = new Date().toISOString().slice(0, 10);
  const ipHash = await sha256Hex(ip + ':' + day);
  const rlKey = 'wl:' + ipHash;
  let count = 0;
  const prev = await env.RATELIMIT.get(rlKey);
  if (prev) count = parseInt(prev, 10) || 0;
  if (count >= 5) {
    outHeaders.set('Retry-After', '3600');
    return new Response(JSON.stringify({ error: 'rate_limited', retryAfterSec: 3600 }), { status: 429, headers: outHeaders });
  }
  await env.RATELIMIT.put(rlKey, String(count + 1), { expirationTtl: 3600 });

  try {
    // R18: feature 列（可空，存量迁移回填 legacy_unknown）。ON CONFLICT DO
    // NOTHING 维持防枚举语义：重复邮箱同一成功响应，不更新任何列。
    await env.DB.prepare('INSERT INTO waitlist (email, source_page, created_at, feature) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING')
      .bind(email, source, new Date().toISOString(), feature).run();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'server_error' }), { status: 500, headers: outHeaders });
  }
  return ok(); // 重复邮箱同一成功响应（防枚举）
}

// ===== site event record（change: 统计装到正式站, task_80deff53c9b845df8611）=====
// POST /api/_site/events — 每条被接受的事件写入一行 shipsite_events
//（表结构见 migrations/0001_shipsite_events.sql；read_plan owner-accounts.md 'Events'）。
// 站内上报 helper 在每个动作发生的当下逐条 POST（page_view + 关键动作），
// 绝不在页面加载时批量补发。
//   body: { name: 'page_view', path: '/some/page/', props?: {…} }
//   → 200 { ok: true, id: 'evt_<16 hex>' } | 400 invalid_request | 500 server_error
// 校验为格式校验（name/path 形状 + props 上限），不写死事件名清单——事件集合
// 由客户端 helper 增长时无需改动本路由；occurred_at 取服务端时钟。
const EVENT_NAME_RE = /^[a-z0-9_]{1,64}$/;  // 小写 snake_case 事件名（page_view…）
const EVENT_PATH_RE = /^\/[^\s]{0,200}$/;   // 站内路径：'/' 开头，无空白
const EVENT_PROPS_MAX = 2048;               // props 序列化后上限（字符）

async function handleSiteEvent(request, env, outHeaders) {
  outHeaders.set('Content-Type', 'application/json; charset=utf-8');

  let body;
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders }); }

  const name = String(body.name || '').trim();
  const path = String(body.path || '').trim();
  if (!EVENT_NAME_RE.test(name) || !EVENT_PATH_RE.test(path)) {
    return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders });
  }

  // props：可选 JSON 对象 → 以 JSON 字符串存入 TEXT 列；非对象或超限直接拒绝，
  // 不静默截断（坏数据比缺数据更难排查）。
  let props = null;
  if (body.props != null) {
    if (typeof body.props !== 'object' || Array.isArray(body.props)) {
      return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders });
    }
    props = JSON.stringify(body.props);
    if (props.length > EVENT_PROPS_MAX) {
      return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders });
    }
  }

  // id：8 字节 crypto 随机 → 16 位 hex，前缀 'evt_'；occurred_at：服务端 ISO UTC
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, '0');
  const id = 'evt_' + hex;
  const occurredAt = new Date().toISOString();

  try {
    await env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)')
      .bind(id, name, path, props, occurredAt).run();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'server_error' }), { status: 500, headers: outHeaders });
  }
  return new Response(JSON.stringify({ ok: true, id }), { status: 200, headers: outHeaders });
}

// ===== site settings（change: 统计装到正式站, task_0e66d778ce934852ba28）=====
// GET /api/_site/settings — 把 D1 site_settings（binding DB）键值对以 JSON 提供给页面：
//   → 200 { ok: true, settings: { clarity_id: 'zm54q263kj', … } }
// 表由 migrations/0002_shipsite_clarity.sql 建立并 upsert Clarity 项目 id（key =
// 'clarity_id'）；客户端分析装载器（components/AnalyticsTags.tsx）初始化 Clarity 时读
// settings.clarity_id，不依赖 lib/site-config.json。设置值本就是随页面脚本公开的分析 id，
// 无需鉴权；表尚未迁移（本地 dev/未跑迁移环境）或 D1 出错时返回空 settings（仍 200），
// 设置读取绝不把页面统计装载搞成 5xx。响应内容只来自站点设置表，不含请求方任何数据。
async function handleSiteSettings(env, outHeaders) {
  outHeaders.set('Content-Type', 'application/json; charset=utf-8');
  outHeaders.set('Cache-Control', 'public, max-age=60');
  let settings = {};
  try {
    const rs = await env.DB.prepare('SELECT key, value FROM site_settings').all();
    for (const row of rs.results || []) settings[String(row.key)] = String(row.value);
  } catch (e) {
    settings = {}; // 表缺失/存储不可用：空 settings，客户端装载器自行回退
  }
  return new Response(JSON.stringify({ ok: true, settings }), { status: 200, headers: outHeaders });
}
