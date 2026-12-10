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
    return ensureClarityCsp(await legacyWorker.fetch(request, env, ctx));
  },
};

// --- clarity-fix：入口层 CSP 归一，保证正式站 CSP 放行 *.clarity.ms 脚本与连接 ---
// 只在响应已带 CSP 且其文本不含 clarity.ms 时改写；改写只追加 host，绝不动既有指令与来源，
// 因此既有各 vendor 的放行不受影响。clarity.ms 的脚本与 beacon 连接均走 *.clarity.ms。
function ensureClarityCsp(response) {
  const csp = response.headers.get('Content-Security-Policy');
  if (!csp || csp.includes('clarity.ms')) return response; // 无 CSP（preview 约定）或已放行 → 原样
  const directive = (d) => new RegExp('(^|;)(\\s*' + d + '(?=[\\s;]|$))([^;]*)', 'i');
  const appendHost = (policy, d) =>
    policy.replace(directive(d), (_m, semi, dir, rest) =>
      semi + dir + rest.replace(/\s+$/, '') + ' *.clarity.ms'
    );
  const has = (policy, d) => directive(d).test(policy);

  let out = csp;
  let patchedDefault = false;
  // 脚本放行：优先 script-src；缺省时借道 default-src（只放宽，不新增收窄指令）
  if (has(out, 'script-src')) {
    out = appendHost(out, 'script-src');
  } else if (has(out, 'default-src')) {
    out = appendHost(out, 'default-src');
    patchedDefault = true;
  }
  // 连接放行：优先 connect-src；缺省时借道 default-src（上一步已借道则不重复追加）
  if (has(out, 'connect-src')) {
    out = appendHost(out, 'connect-src');
  } else if (!patchedDefault && has(out, 'default-src')) {
    out = appendHost(out, 'default-src');
  }
  if (out === csp) return response; // script-src/connect-src/default-src 均缺省：脚本源本就不受限
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', out);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
