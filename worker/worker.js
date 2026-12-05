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

async function sha256Hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // preview/staging noindex (墨引 §8.6)
    const isWorkersDev = url.hostname.endsWith('.workers.dev');
    const headers = new Headers();
    if (isWorkersDev) headers.set('X-Robots-Tag', 'noindex');

    if (url.pathname === '/api/waitlist' && request.method === 'POST') {
      return handleWaitlist(request, env, headers);
    }

    // events: POST /api/_site/events — 站点事件记录（D1 shipsite_events，
    // 约定见 docs/owner-accounts.md "Events"：id = 'evt_' + 16 hex）
    if (url.pathname === '/api/_site/events' && request.method === 'POST') {
      return handleSiteEvent(request, env, headers);
    }

    // /api/* never gets trailing-slash redirects or static fallback (R9.5 P1-2)
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: JSON_HEADERS });
    }

    // trailing slash 301 (D9: 带尾斜杠为规范形态；不带 → 301)
    if (url.pathname !== '/' && !url.pathname.endsWith('/') && !url.pathname.includes('.')) {
      return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
    }
    // www → 裸域 301
    if (url.hostname.startsWith('www.')) {
      return Response.redirect('https://' + url.hostname.slice(4) + url.pathname + url.search, 301);
    }

    // events: 同源 helper 脚本（不引用任何第三方地址）
    if (url.pathname === '/_site-events.js' && request.method === 'GET') {
      return new Response(SITE_EVENTS_JS, {
        status: 200,
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    // Propagate response headers (e.g. workers.dev X-Robots-Tag set above) onto
    // static hits — env.ASSETS.fetch does not forward request headers we pass in
    // as response headers. (R9.6 P1-3; previously dead code.)
    const res = await env.ASSETS.fetch(new Request(request));
    let out = res;
    // events: page_view 在页面被浏览的这一刻上报；关键事件由页面代码在发生时刻
    // 调用 window.siteEvent(name, props)（同一 helper），绝不在加载时批量补发。
    if (out && out.status === 200 && (out.headers.get('Content-Type') || '').includes('text/html')) {
      out = await withSiteEventsScript(out);
    }
    if (out && headers.has('X-Robots-Tag')) {
      const withNoIndex = new Response(out.body, out);
      withNoIndex.headers.set('X-Robots-Tag', headers.get('X-Robots-Tag'));
      return withNoIndex;
    }
    return out;
  },
};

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
  // events: 关键动作 waitlist_submit 在发生时刻经同一入口 recordSiteEvent 落库；
  // 测量失败绝不改变 waitlist 的响应行为。
  try {
    await recordSiteEvent(env, { name: 'waitlist_submit', path: source, props: JSON.stringify({ feature }) });
  } catch (e) { /* ignore */ }
  return ok(); // 重复邮箱同一成功响应（防枚举）
}

// ===== events: 站点事件记录（shipsite_events）=====
// 约定（docs/owner-accounts.md "Events"）：id = 'evt_' + 16 hex；name；path；
// props（JSON 文本）；occurred_at（ISO 8601，事件发生时刻）。
// 唯一写入入口是 recordSiteEvent：/api/_site/events（page_view、前端关键事件）
// 与 waitlist_submit（服务端关键动作）都经它落库；绝不在页面加载时批量补发。

const EVENT_ID_RE = /^evt_[0-9a-f]{16}$/;
const EVENT_NAME_MAX = 100;
const EVENT_PATH_MAX = 2048;
const EVENT_PROPS_MAX = 4096;

function randomEventId() {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return 'evt_' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function recordSiteEvent(env, { id, name, path, props, occurredAt }) {
  const eventId = id && EVENT_ID_RE.test(id) ? id : randomEventId();
  const at = occurredAt || new Date().toISOString();
  const pagePath = path || '/';
  await env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)')
    .bind(eventId, name, pagePath, props, at)
    .run();
  return eventId;
}

async function handleSiteEvent(request, env, outHeaders) {
  outHeaders.set('Content-Type', 'application/json; charset=utf-8');

  const declared = Number(request.headers.get('Content-Length') || '0');
  if (declared > 65536) {
    return new Response(JSON.stringify({ error: 'payload_too_large' }), { status: 413, headers: outHeaders });
  }

  let body;
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 400, headers: outHeaders }); }

  const name = String(body.name || '').trim();
  if (!name || name.length > EVENT_NAME_MAX) {
    return new Response(JSON.stringify({ error: 'invalid_name' }), { status: 400, headers: outHeaders });
  }

  let path = String(body.path || '').trim();
  if (!path.startsWith('/')) path = '/';
  if (path.length > EVENT_PATH_MAX) path = path.slice(0, EVENT_PATH_MAX);

  let props = body.props;
  if (props == null || props === '') props = {};
  if (typeof props !== 'object') {
    return new Response(JSON.stringify({ error: 'invalid_props' }), { status: 400, headers: outHeaders });
  }
  const propsJson = JSON.stringify(props);
  if (propsJson.length > EVENT_PROPS_MAX) {
    return new Response(JSON.stringify({ error: 'props_too_large' }), { status: 400, headers: outHeaders });
  }

  let occurredAt = String(body.occurred_at || '').trim();
  if (!occurredAt || Number.isNaN(Date.parse(occurredAt))) occurredAt = new Date().toISOString();

  // 轻限速：120 事件/小时/IP（复用 KV RATELIMIT，防公开端点灌库）
  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  const hour = new Date().toISOString().slice(0, 13);
  const rlKey = 'ev:' + await sha256Hex(ip + ':' + hour);
  const prevCount = parseInt((await env.RATELIMIT.get(rlKey)) || '0', 10) || 0;
  if (prevCount >= 120) {
    outHeaders.set('Retry-After', '3600');
    return new Response(JSON.stringify({ error: 'rate_limited', retryAfterSec: 3600 }), { status: 429, headers: outHeaders });
  }
  await env.RATELIMIT.put(rlKey, String(prevCount + 1), { expirationTtl: 3600 });

  try {
    const id = await recordSiteEvent(env, { id: String(body.id || ''), name, path, props: propsJson, occurredAt });
    return new Response(JSON.stringify({ ok: true, id }), { status: 200, headers: outHeaders });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'server_error' }), { status: 500, headers: outHeaders });
  }
}

// 客户端唯一 helper（page_view + 关键事件在其发生时刻上报），由 Worker 以同源
// GET /_site-events.js 提供并注入 200 的 HTML 页面；不创建 script 元素、不引用
// 任何第三方地址，测量失败永不影响页面。
const SITE_EVENTS_JS = `(function () {
  'use strict';
  var ENDPOINT = '/api/_site/events';
  function genId() {
    var b = new Uint8Array(8);
    crypto.getRandomValues(b);
    var hex = '';
    for (var i = 0; i < b.length; i++) hex += ('0' + b[i].toString(16)).slice(-2);
    return 'evt_' + hex;
  }
  function siteEvent(name, props) {
    try {
      var body = JSON.stringify({
        id: genId(),
        name: String(name).slice(0, 100),
        path: location.pathname,
        props: props && typeof props === 'object' ? props : {},
        occurred_at: new Date().toISOString()
      });
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }))) return;
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true, credentials: 'omit' }).catch(function () {});
    } catch (e) { /* 测量永不影响页面 */ }
  }
  window.siteEvent = siteEvent;
  siteEvent('page_view'); // 页面被浏览的这一刻；关键事件由页面代码在发生处调用 siteEvent(name, props)
})();
`;

async function withSiteEventsScript(res) {
  const html = await res.text();
  const tag = '<script src="/_site-events.js" defer></script>';
  let body = html;
  if (html.includes('</head>')) body = html.replace('</head>', tag + '</head>');
  else if (html.includes('</body>')) body = html.replace('</body>', tag + '</body>');
  const h = new Headers(res.headers);
  if (body !== html) {
    h.delete('Content-Length');
    h.delete('ETag');
  }
  return new Response(body, { status: res.status, statusText: res.statusText, headers: h });
}
