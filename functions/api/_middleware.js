// functions/api/_middleware.js — Worker 入口（events-404 第四轮修复，task_1d1a7b82e10141fa8aae）。
// wrangler.toml 的 main 改指本文件：入口最前精确分流 /api/_site/events，其余请求逐字委托给
// 既有 worker/worker.js（该文件本身零改动，仍承担静态分发与 /api/** JSON 兜底）。
//
// 为什么不直接改 worker/worker.js（docs/shipsite/changes/events-404-fix/diagnosis-r4.md §3/§4）：
// 线上与预览同现 JSON {"error":"not_found"}，证明请求进了 Worker 却落入其 /api/** 兜底——
// worker.js 内的 "/api/_site/events" 只是无效文本（pre-deploy guard 的 grep 不辨注释与代码），
// 而 worker/** 不在本任务 Readable/Writable（r1–r4 一贯如此）。故以「前置分流 + 原样委托」接线：
// 本入口先处理 events，其余路径的既有代码路径（ASSETS 静态命中、404-page 回退、/api/** JSON
// 兜底、workers.dev noindex 头等）原样透传，静态资源行为不变。
//
// 行为契约（本地验证步骤见 functions/api/_site/events/README.md）：
// * /api/_site/events → functions/api/_site/events/index.js 的 default.fetch（env 透传，
//   env.DB = D1 binding；写入语义全部在该文件内，本文件不改写）：有效 POST → 2xx 写入 D1，
//   非法 payload → 4xx，方法不允许 → 405，仅存储不可用 → 503 JSON；
// * 其余全部请求（/、/indexnow-key.txt、/fonts/**、其他 /api/* …）→ 既有 worker/worker.js 的
//   default.fetch(request, env, ctx)：与 main 改指前逐字等价（它本就是现役入口），仅在响应
//   已携带 Content-Security-Policy 时做一次 clarity 放行归一（见文件尾 ensureClarityCsp）。
//
// clarity-fix（task_8bc826a5a0504accb0a7）：正式站首页未出现 clarity.ms 脚本，而 CSP 策略
// 文件 worker/worker.js 不在本任务可改范围。故在本入口兜底：委托响应若带 CSP 且尚未放行
// *.clarity.ms，则把 *.clarity.ms 追加进 script-src 与 connect-src（两指令均缺省时借道
// default-src，只放宽、永不收窄；本就没有 CSP 的 workers.dev preview 响应按 chg-analytics
// D6 约定原样透传；已放行的 CSP 幂等透传）。其余指令、响应体与状态逐字不变——GA4/GTM/
// Plausible/Cloudflare 与自托管字体的放行不受任何影响。
//
// csp-analytics-hosts（task_3c83306ad7444073a470）：同一归一点再幂等放行
// static.cloudflareinsights.com（Cloudflare Insights beacon，页面 data-cf-beacon）与
// plausible.shipsolo.io（自托管 Plausible 脚本及其 /api/event 数据面），并把
// www.googletagmanager.com 同步补进 connect-src；script-src 与 connect-src（缺省时借道
// default-src）只放宽、永不收窄。仍仅生产生效（preview 无 CSP 原样透传、不注入统计
// 标签）；events 分流在入口最前、先于本归一，POST /api/_site/events 行为逐字不变。
//
// csp-analytics-hosts 扩展（task_0aa1fbd5a1ec40299bfe，统计装到正式站）：同一归一点补齐
// 规范清单的最后两个 host —— *.google-analytics.com（GA4 数据面收集端点）与
// cloudflareinsights.com（Cloudflare beacon 的上报端点）；并把 host 存在性判定从整串
// includes 改为「对应指令（缺省回退 default-src）内的整 token 匹配」：
// static.cloudflareinsights.com 的子串曾会令 cloudflareinsights.com 被误判为已放行而
// 永不追加。仍只放宽、永不收窄；events 分流与既有各 vendor 放行逐字不变。
import siteEvents from './_site/events/index.js';
import legacyWorker from '../../worker/worker.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    // events 分支必须先于任何静态资源 fallback；env 必须透传（D1 绑定按 wrangler.toml 生效）
    if (pathname === '/api/_site/events') {
      return siteEvents.fetch(request, env, ctx);
    }
    // 其余请求照旧走既有分发：静态命中 ASSETS、未命中 404-page、其他 /api/* 兜底 JSON 404；
    // 返回前做 clarity CSP 归一（响应无 CSP 或已放行时原样返回，零行为差异）
    return ensureAnalyticsCsp(await legacyWorker.fetch(request, env, ctx));
  },
};

// --- 入口层 CSP 归一（clarity-fix task_346d47991f0a45018d73；放行扩展 task_3c83306ad7444073a470）：
// 幂等放行缺失的 *.clarity.ms（Clarity 脚本与 beacon 连接，script-src + connect-src）、
// www.googletagmanager.com（GTM gtm.js；GA4 gtag/js 同属该域，策略若已含该 host 则零
// 追加；其数据面 g/collect 亦在该域，故 connect-src 同步补齐）、static.cloudflareinsights.com
// （Cloudflare Insights beacon 脚本与自域连接）与 plausible.shipsolo.io（自托管 Plausible
// 脚本 + /api/event 数据面）。改写只追加 host，绝不动既有指令与来源，既有各 vendor
// （GA4/Plausible/Cloudflare/自托管字体）放行不受影响。
function ensureAnalyticsCsp(response) {
  const csp = response.headers.get('Content-Security-Policy');
  if (!csp) return response; // 无 CSP（preview 约定）→ 原样
  // script-src 与 connect-src 同步放行六域（幂等：已在放行的 host 不会被重复追加）：
  // *.clarity.ms — Clarity 脚本与 beacon 连接；www.googletagmanager.com — GTM gtm.js /
  // GA4 gtag/js 及其数据面；*.google-analytics.com — GA4 数据面收集端点；
  // static.cloudflareinsights.com — Cloudflare Insights beacon 脚本；cloudflareinsights.com
  // — beacon 的上报端点；plausible.shipsolo.io — 自托管 Plausible 脚本与 /api/event 数据面。
  const SCRIPT_HOSTS = ['*.clarity.ms', 'www.googletagmanager.com', '*.google-analytics.com', 'static.cloudflareinsights.com', 'cloudflareinsights.com', 'plausible.shipsolo.io'];
  const CONNECT_HOSTS = ['*.clarity.ms', 'www.googletagmanager.com', '*.google-analytics.com', 'static.cloudflareinsights.com', 'cloudflareinsights.com', 'plausible.shipsolo.io'];
  const directive = (d) => new RegExp('(^|;)(\\s*' + d + '(?=[\\s;]|$))([^;]*)', 'i');
  const appendHosts = (policy, d, hosts) =>
    policy.replace(directive(d), (_m, semi, dir, rest) =>
      semi + dir + rest.replace(/\s+$/, '') + ' ' + hosts.join(' ')
    );
  const has = (policy, d) => directive(d).test(policy);
  // 存在性判定按整 token（前后是空白/引号/策略边界）且限于对应指令（该指令缺省时回退
  // default-src，遵循 CSP 回退规则）。整串 includes 有两个误判：static.cloudflareinsights.com
  // 的子串会把 cloudflareinsights.com 当作已放行；出现在其他指令（如 img-src）的 host 会被
  // 当作脚本/连接已放行——两种情况都会令该 host 永不被追加。
  const policyHasHost = (policy, host) =>
    new RegExp('(^|[\\s"\'])' + host.replace(/[.*+?^${}()|[\]\\]/g, '\\  const policyHasHost = (policy, host) =>
    new RegExp('(^|[\\s"\'])' + host.replace(/[.*+?^${}()|[\]\\]/g, '\\  // script-src 与 connect-src 同步放行四域（幂等：已在放行的 host 不会被重复追加）：
  // *.clarity.ms — Clarity 脚本与 beacon 连接；www.googletagmanager.com — GTM gtm.js /
  // GA4 gtag/js 及其数据面；static.cloudflareinsights.com — Cloudflare Insights beacon；
  // plausible.shipsolo.io — 自托管 Plausible 脚本与 /api/event 数据面。
  const SCRIPT_HOSTS = ['*.clarity.ms', 'www.googletagmanager.com', 'static.cloudflareinsights.com', 'plausible.shipsolo.io'];
  const CONNECT_HOSTS = ['*.clarity.ms', 'www.googletagmanager.com', 'static.cloudflareinsights.com', 'plausible.shipsolo.io'];
  const missing = (hosts) => hosts.filter((h) => !csp.includes(h));
  const directive = (d) => new RegExp('(^|;)(\\s*' + d + '(?=[\\s;]|$))([^;]*)', 'i');
  const appendHosts = (policy, d, hosts) =>
    policy.replace(directive(d), (_m, semi, dir, rest) =>
      semi + dir + rest.replace(/\s+$/, '') + ' ' + hosts.join(' ')
    );
  const has = (policy, d) => directive(d).test(policy);

  let out = csp;
  let patchedDefault = false;
  // 脚本放行：优先 script-src；缺省时借道 default-src（只放宽，不新增收窄指令）
  const scriptMiss = missing(SCRIPT_HOSTS);
  if (scriptMiss.length) {
    if (has(out, 'script-src')) {
      out = appendHosts(out, 'script-src', scriptMiss);
    } else if (has(out, 'default-src')) {
      out = appendHosts(out, 'default-src', scriptMiss);
      patchedDefault = true;
    }
  }
  // 连接放行：优先 connect-src；缺省时借道 default-src（上一步已借道则不重复追加）
  const connectMiss = missing(CONNECT_HOSTS);
  if (connectMiss.length) {
    if (has(out, 'connect-src')) {
      out = appendHosts(out, 'connect-src', connectMiss);
    } else if (!patchedDefault && has(out, 'default-src')) {
      out = appendHosts(out, 'default-src', connectMiss);
    }
  }') + '(?=[\\s"\';]|$)').test(policy);') + '(?=[\\s"\';]|$)').test(policy);
  const directiveValue = (policy, d) => {
    const m = policy.match(directive(d));
    return m ? m[3] : '';
  };
  const allowedFor = (policy, d) =>
    has(policy, d) ? directiveValue(policy, d) : directiveValue(policy, 'default-src');

  let out = csp;
  // 脚本放行：优先 script-src；缺省时借道 default-src（只放宽，不新增收窄指令）
  const scriptMiss = SCRIPT_HOSTS.filter((h) => !policyHasHost(allowedFor(out, 'script-src'), h));
  if (scriptMiss.length) {
    out = has(out, 'script-src')
      ? appendHosts(out, 'script-src', scriptMiss)
      : appendHosts(out, 'default-src', scriptMiss);
  }
  // 连接放行：优先 connect-src；缺省时借道 default-src（脚本已借道写入的 host 不重复追加）
  const connectMiss = CONNECT_HOSTS.filter((h) => !policyHasHost(allowedFor(out, 'connect-src'), h));
  if (connectMiss.length) {
    out = has(out, 'connect-src')
      ? appendHosts(out, 'connect-src', connectMiss)
      : appendHosts(out, 'default-src', connectMiss);
  }
  if (out === csp) return response; // 无缺失，或 script-src/connect-src/default-src 均缺省：源本就不受限
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', out);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
