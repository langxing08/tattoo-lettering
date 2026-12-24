# alternatives 页面线上 500（Cloudflare error 1101）根因分析

Task: task_c81c9289c6df49ec8e8e（定位并修复 /alternatives/tat-ink-ai 与 /alternatives/blackink-ai 的 Worker 1101 运行时 500）
Base: 73cda541e2c5（main HEAD；本任务先只读诊断、后最小修复）

## 1. 现象与实测口径

- 线上 GET https://tattooletter.site/alternatives/tat-ink-ai 与 /alternatives/blackink-ai（无尾斜杠形态；变更标题实测 URL、首页新增 Compare tools 区块链接、两页自身内链均为该形态）→ HTTP 500，Cloudflare error 1101（Worker 运行时抛出未捕获异常）。
- 同站 /、/tattoo-price-calculator/、/old-english-tattoo-lettering/（规范尾斜杠形态）→ 200。
- 仓库内两页源码与内容齐全；scripts/build.mjs 输出 dist/alternatives/tat-ink-ai/index.html、dist/alternatives/blackink-ai/index.html 且 requiredArtifact 校验通过（变更既有结论；构建侧本次零改动）。

## 2. 只读排查（改动前快照，逐项排除候选）

1. wrangler.toml：routes 为整站 pattern（tattooletter.site/* 等 4 条），全部指向同一 Worker；main = "functions/api/_middleware.js"；[assets] directory = "./dist"、run_worker_first = true、html_handling = "auto-trailing-slash"、not_found_handling = "404-page"。→ 不存在按路径分流到不同入口的可能；产物缺失只会得到 404-page（404），不可能 1101。
2. functions/api/_middleware.js：仅 /api/_site/events 与 /api/_site/signup 两个精确分流，其余请求逐字委托 worker/worker.js 的 default.fetch；返回前的 ensureAnalyticsCsp 为幂等字符串归一，对无 CSP 的响应原样返回。→ 对静态路径与路径深度完全无关。
3. worker/worker.js handleRequest：静态 GET 的分支全集 = /api/** JSON 404、/indexnow-key.txt、尾斜杠 301、www→裸域 301、env.ASSETS.fetch(new Request(request))。对 /alternatives/*/ 与其他静态路径不存在任何专属分支。→ Worker 对这两个路径没有服务端渲染环节，不存在产物运行时 undefined 的服务端路径。
4. app/alternatives/*/page.tsx + content/pages/alternatives-*/content.ts：纯静态服务端渲染，无客户端 fetch、不引用任何事件接口；其链接（EXTRA_LINKS/internalLinks，如 /alternatives/tat-ink-ai、/tattoo-price-calculator）均为无尾斜杠形态。

结论：随路径变化且可能抛异常的代码路径只有一个——worker.js 的两个重定向分支。

## 3. 根因（worker/worker.js 具体位置与机制）

抛错点：worker/worker.js 外层统一响应头处理（站长要求立即修复轮引入）：

```js
export default {
  async fetch(request, env, ctx) {
    const res = await handleRequest(request, env, ctx);
    if (res && !res.headers.has('X-Content-Type-Options')) {
      res.headers.set('X-Content-Type-Options', 'nosniff');  // ← TypeError 抛出点
    }
    return res;
  },
};
```

触发分支（同文件 handleRequest 内）：

1. 尾斜杠 301：/alternatives/tat-ink-ai 无尾斜杠且路径不含 . → `return Response.redirect(url.origin + url.pathname + '/' + url.search, 301)`；
2. www→裸域 301：`return Response.redirect('https://' + url.hostname.slice(4) + url.pathname + url.search, 301)`。

机制：按 Fetch 规范（workerd 严格落实），Response.redirect() 返回的 Response 其 headers guard 为 immutable；对它调用 headers.set() 抛 TypeError（Can't modify immutable headers）。该异常不在任何 try/catch 内，沿 functions/api/_middleware.js 的 `ensureAnalyticsCsp(await legacyWorker.fetch(request, env, ctx))` 原样上抛 → Worker fetch 未捕获异常 → Cloudflare error 1101 → HTTP 500。

即：外层统一 nosniff（原注释自述 301 重定向也在外层过这道头）与 Response.redirect() 的 immutable headers 语义冲突；该冲突自 nosniff 引入起即存在于所有重定向响应。

## 4. 为什么只有这两个页面暴露

- 既有页面与全部历史验收、sitemap、站内链接均使用规范尾斜杠形态：静态 GET 走 ASSETS 分支（响应 headers 可变，nosniff 正常附加），从不经过重定向分支，因此线上长期未暴露。
- 两个竞品对比页是首批以无尾斜杠形态进入线上入口的页面：变更标题实测 URL、首页 Compare tools 区块的 /alternatives/tat-ink-ai 与 /alternatives/blackink-ai 链接、两页自身 EXTRA_LINKS/internalLinks 全部无尾斜杠 → 打开即命中尾斜杠 301 分支 → 1101。
- 同区块的无尾斜杠 /tattoo-price-calculator 链接同样命中该分支；本轮对既有页的验收均用带斜杠规范形态，故未被观察到。

## 5. 修复内容（最小改动，仅 worker/worker.js）

外层加头处捕获 immutable headers 异常：重定向响应无响应体，本就没有可施行的 nosniff 语义，捕获后 301 原样透传；其余可变 headers 响应行为逐字不变。

```js
if (res && !res.headers.has('X-Content-Type-Options')) {
  try {
    res.headers.set('X-Content-Type-Options', 'nosniff');
  } catch {
    // Response.redirect() 结果 headers immutable → 301 原样透传
  }
}
```

## 6. 修复后请求链路与回验清单

- GET /alternatives/tat-ink-ai → 301 → GET /alternatives/tat-ink-ai/ → env.ASSETS.fetch → dist/alternatives/tat-ink-ai/index.html → 200（标题、对比表、FAQ 完整；nosniff 附加）。
- GET /alternatives/tat-ink-ai/ 与 /alternatives/blackink-ai（两种形态）同理 200。
- www.tattooletter.site/* 的 301 分支同步恢复（此前同样 1101）。
- 回归面：/、/tattoo-price-calculator/、/old-english-tattoo-lettering/、/indexnow-key.txt 行为逐字不变；静态响应 nosniff 仍全量附加。

## 7. 明确不改动的清单

- wrangler.toml（routes、[assets]、D1 binding DB、KV RATELIMIT、vars 全部原样）；未创建或改动 wrangler.jsonc。
- functions/api/**（events、signup、_middleware）、public/analytics/track.js、统计标签与事件接口代码。
- app/alternatives/*/page.tsx、app/page.tsx、app/tattoo-price-calculator/page.tsx、content/pages/alternatives-*/content.ts 的正文与内链。
- scripts/build.mjs 与 .github/workflows/**。
- worker/worker.js 其余代码逐字不变（SOURCE_WHITELIST、FEATURE_WHITELIST、events/settings 路由、ASSETS 分发、预览 noindex、PRODUCTION_CSP）——verify.mjs §11/§11b/§11c 对 worker.js 的静态断言与 deploy workflow 的 pre-deploy guard（grep /api/_site/events）均不受影响。
