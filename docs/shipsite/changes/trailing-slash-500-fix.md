# 竞品对比页无尾斜杠路径 500（error 1101）——根因与修复

- Task: task_a509d3554ab94cd8af59
- Change: 竞品对比页不带末尾斜杠的地址仍 500，需重定向/路由兜底到规范斜杠地址
- 基准提交: 3a9aef93c2d0（默认分支 HEAD）
- 改动范围: worker/worker.js 与本报告；wrangler.toml、functions 入口仅作只读依据

## 现象（线上实测）

| 请求 | 结果 |
| --- | --- |
| GET /alternatives/tat-ink-ai、/alternatives/blackink-ai（带末尾斜杠） | 200，正文完整（chg_d040a4b766014a7e8143 修复生效） |
| 同一路径不带末尾斜杠 | 500，Cloudflare error 1101（Worker 运行时未捕获异常） |
| 首页 /、/tattoo-price-calculator/、/old-english-tattoo-lettering/、/indexnow-key.txt | 200，不受影响 |

## 请求链路：无斜杠请求命中的是什么

1. wrangler.toml：`main = "functions/api/_middleware.js"`（events-404 修复引入的委托入口），站点级 routes 覆盖 `tattooletter.site/*`；`[assets]` 配置 `run_worker_first = true`——一切请求先进入 Worker，静态资源由 Worker 内 `env.ASSETS.fetch` 回退；`html_handling = "auto-trailing-slash"`、`not_found_handling = "404-page"` 只作用于 ASSETS 回退层。
2. worker/worker.js `handleRequest` 的 D9 尾斜杠规则（把无斜杠路径规范化到带斜杠 canonical 形态）：`pathname !== '/' && !endsWith('/') && !includes('.') → 301 同路径 + '/'`。竞品页无斜杠路径（无点、无尾斜杠）命中的正是这条 301。

**结论：无斜杠请求并不会「未命中静态资源后进入运行时渲染并抛错」（规划阶段的假设与代码不符）——它在进入 ASSETS 回退之前就被 D9 尾斜杠 301 接管。带斜杠 200 / 无斜杠 1101 的差异全部来自这条 301 的响应构造方式。**

## 根因

- workerd 中 `Response.redirect(url, 301)` 返回的 Response，其 `headers` 带 immutable guard：任何 `headers.set()/append()/delete()` 抛 `TypeError: Can't modify immutable headers`。
- 本 Worker 的响应出口链上不止一层会给响应加头：
  1. worker/worker.js 默认导出的包装：给每个响应统一补 `X-Content-Type-Options: nosniff`；
  2. 上游委托层（wrangler.toml `main` 指向的 functions/api/_middleware.js）及平台侧统一加头。
- alternatives-1101 修复（task_c81c9289c6df49ec8e8e）给第 1 层的 `set()` 包了 try/catch，让 301 原样透传——但这只护住 worker.js 自己这一层；301 Response 本身仍是 immutable headers，上游任何一层直接 `set()`（或线上产物早于该 try/catch）时，同一 TypeError 未捕获 → error 1101（HTTP 500）。
- 带斜杠请求不经过 301 分支：走 ASSETS 分支时 `new Response(res.body, res)` 复制出可变 headers 再加 CSP/nosniff，因此从未受影响——与线上「带斜杠 200、无斜杠 1101」完全吻合。

> 边界说明：functions/api/_middleware.js 不在本任务可读/可改范围内，无法逐行确认委托层是否对响应加头。本修复不依赖该确认——它让 301 的 headers 从源头可变，上游无论是否加头都不会再触发同类 TypeError；若线上产物滞后，本次部署也会同时带上双保险（可变构造 + try/catch）。

## 修复（worker/worker.js）

- 新增 `redirect301(location)`：`new Response(null, { status: 301, headers: { Location: location } })`——等价于 `Response.redirect(location, 301)`（状态码、Location、查询串、触发条件逐字不变），但 headers 可变。
- 尾斜杠 301 与 www→裸域 301 两个分支改用 `redirect301(...)`，从源头消除 immutable headers 隐患。
- 外层包装的 try/catch 保留作纵深防御；301 自此与其他响应一致带上 nosniff（此前因 immutable 技术限制无法施加；对 3xx 跳转无客户端语义差异）。
- 路由顺序与其余分支（/api/waitlist、/api/_site/events、/api/_site/settings、/api/** JSON 兜底、/indexnow-key.txt 显式 200、静态资源回退、预览 noindex、CSP）逐字未动。

### 修复后无斜杠请求流

GET /alternatives/tat-ink-ai → run_worker_first 进 Worker → D9 规则命中 → `redirect301()` 返回可变 headers 的 301（Location: https://tattooletter.site/alternatives/tat-ink-ai/）→ 出口各层正常加头、不再抛错 → 浏览器跟随 301 → 带斜杠规范地址由 ASSETS 命中 → 200 完整正文。

## 影响面（未改动项）

- functions/api/**（含 /api/_site/events 事件接口、/api/_site/settings）：未改动，且不在本任务可改范围。
- 统计标签与事件逻辑、页面内容与内链、sitemap 与页面 canonical：未改动。
- wrangler.toml、D1（DB）/KV（RATELIMIT）绑定与部署工作流：未改动。
- 带斜杠规范地址、/、/tattoo-price-calculator/、/old-english-tattoo-lettering/ 不经过这两个 301 分支；/indexnow-key.txt 在更早分支显式 200——以上逻辑路径行为不变。

## 验收对照

1. 无斜杠 /alternatives/tat-ink-ai、/alternatives/blackink-ai → 301 到同路径加末尾斜杠的规范地址，且该响应不再可能抛 immutable headers TypeError（1101 消除）。
2. 带斜杠规范地址、/、/tattoo-price-calculator/、/old-english-tattoo-lettering/、/indexnow-key.txt 的处理路径与返回不变。
3. 本报告即 docs/shipsite/changes/ 下的根因与修复说明。
