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
//   default.fetch(request, env, ctx)：与 main 改指前逐字等价（它本就是现役入口）。
import siteEvents from './_site/events/index.js';
import legacyWorker from '../../worker/worker.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    // events 分支必须先于任何静态资源 fallback；env 必须透传（D1 绑定按 wrangler.toml 生效）
    if (pathname === '/api/_site/events') {
      return siteEvents.fetch(request, env, ctx);
    }
    // 其余请求照旧走既有分发：静态命中 ASSETS、未命中 404-page、其他 /api/* 兜底 JSON 404
    return legacyWorker.fetch(request, env, ctx);
  },
};
