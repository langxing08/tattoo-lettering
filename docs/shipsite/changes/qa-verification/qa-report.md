# QA 验证报告：分析标签与站点事件上报

- 任务：task_e394683c60ff47759f8e「QA 验证分析标签与事件上报」
- 变更：统计装到正式站：clarity、site_events
- 被测基准：53f849e2c7e7（shipsite/change-chg-analytics-e7fdedb7-v1 集成后快照，本次可读 9 个仓库文件）
- 方法与口径：对可读快照做静态核对并导出请求/响应契约；线上抓取与真实请求/响应记录由 run_qa_checks 数据行及发布后 Shipsite 生产页读取产出。本报告不自报任何已执行的构建、请求或部署（repository CI 由 runtime/流水线负责）。
- run_qa_checks 数据行口径：① POST /api/_site/events 路由与 shipsite_events 落库契约（§2）；② 代码读取 analyticsTags、无硬编码 id / 额外脚本 URL（§1.4、§1.6）。
- 结构化证据副本：build-evidence/qa-measurement.json

## 结论速览

| 验收点 | 结论 | 依据 |
| --- | --- | --- |
| 生产 head 注入 clarity 等标签、预览不注入 | 静态验证通过；线上抓取证据待发布复核（§4） | §1.1–§1.3 |
| CSP 放行清单 | 与 change 要求逐项一致 | §1.5 |
| /api/_site/events 可写 shipsite_events | 路由与落库链路就绪，契约已导出；真实记录由 run_qa_checks 与发布后探针确认 | §2 |
| 全部读取 analyticsTags，无硬编码 id / 额外脚本 URL | 通过（URL 全清单核对：零额外地址、零硬编码 id） | §1.4、§1.6 |

## 1. 分析标签（analyticsTags）

### 1.1 注入链路
- src/app/layout.tsx 在布局 `<body>` 首位挂载唯一组件 `<AnalyticsTags />`。
- src/components/AnalyticsTags.tsx：`"use client"`；`return null`（不渲染任何 DOM）；useEffect 首行守卫 `if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;`——非 production 构建（含预览）直接返回，不产生任何脚本。
- 生产构建下读取 `siteConfig.analyticsTags`（`import siteConfig from "../../lib/site-config.json"`），逐 key 判空，有值才装对应厂商标签。

### 1.2 厂商映射（bootstrap 一律为普通代码，非 script 文本）
- GA4（`analyticsTags.ga4` = `G-KCZ3SLM5Q3`）：bootstrap `window.dataLayer = window.dataLayer || []; window.gtag = ...; gtag("js", new Date()); gtag("config", <ga4>)` → script `https://www.googletagmanager.com/gtag/js?id=<ga4>`（async）。
- Clarity（`analyticsTags.clarity` = `zm54q263kj`）：bootstrap `window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(args); }` → script `https://www.clarity.ms/tag/<clarity>`（async）。
- GTM（`analyticsTags.gtm` 当前未配置 → 不装）：bootstrap `dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })` → script `https://www.googletagmanager.com/gtm.js?id=<gtm>`（async）。
- Cloudflare（`analyticsTags.cloudflare` = `fadbdceee84a4c308c80ef20fdd43e0d`）：script `https://static.cloudflareinsights.com/beacon.min.js`，`data-cf-beacon=JSON.stringify({token})`（defer）。
- Plausible（src `https://plausible.shipsolo.io/js/script.js` / domain `tattooletter.site`）：script 取 `analyticsTags.plausible.src`（config 下发，代码中不写字面量 URL），`data-domain=<domain>`（defer）。

### 1.3 生产/预览差异与抓取口径
- 同一 guard 同时保证「生产必装、预览零注入」：workers.dev 预览与任何非 production 构建不发出任何分析脚本请求。
- 注入发生在 hydration 后由 useEffect 追加到 document.head——初始 HTML 源码不含这些 script。抓取证据应取浏览器 DOM/Network（生产首页应出现 `https://www.clarity.ms/tag/zm54q263kj` 的脚本请求），而非首屏 HTML 文本。
- guard 依赖构建期 NEXT_PUBLIC_BUILD_ENV=production；设值脚本不在本次可读快照内，发布后以线上 DOM/Network 复核（§4-1）。

### 1.4 URL 全清单（创建 script 元素的文件 = src/components/AnalyticsTags.tsx）
文件内全部地址仅以下 5 处，无其他：
1. `https://www.googletagmanager.com/gtag/js?id=<config.ga4>`
2. `https://www.clarity.ms/tag/<config.clarity>`
3. `https://www.googletagmanager.com/gtm.js?id=<config.gtm>`
4. `https://static.cloudflareinsights.com/beacon.min.js`
5. `<analyticsTags.plausible.src>`（当前解析为 `https://plausible.shipsolo.io/js/script.js`）

结论：无硬编码 id、无 env 读取 id、无额外脚本地址。

### 1.5 CSP 放行清单
src/lib/csp.ts::getAnalyticsScriptHosts()（Plausible 主机由 config 的 src 经 `new URL(...).host` 推导，不写死）：
`www.googletagmanager.com`、`*.google-analytics.com`、`*.clarity.ms`、`static.cloudflareinsights.com`、`cloudflareinsights.com`、`plausible.shipsolo.io`
与 change 要求逐项一致（含 the Plausible script's host）。注：该函数的消费方（构建期 meta 注入或 Worker 响应头）不在本次 9 文件快照内，发布后以生产响应头/HTML 复核（§4-4、§3-2）。

### 1.6 id 来源逐文件核对
- src/components/AnalyticsTags.tsx：id 全部来自 import 的 site-config.json，仅模板插值。
- src/lib/csp.ts：仅取 analyticsTags.plausible.src 的 host。
- src/app/layout.tsx：不涉及 id。
- worker/worker.js：不含任何 tag id；其注入的同源 helper 仅指向 `/api/_site/events`，不引用分析厂商地址。
- 其余可读文件（wrangler.toml、migrations/0001_shipsite_events.sql、worker/schema.sql、lib/site-config.json）：不涉及 id 注入逻辑。
- `process.env` 全快照仅出现一处（§1.1 的 production guard），不读取任何 id。

## 2. POST /api/_site/events → shipsite_events

### 2.1 路由与落库链路
worker/worker.js fetch 顶层：`pathname === '/api/_site/events' && method === 'POST'` → handleSiteEvent → 校验/限速 → recordSiteEvent → `env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)')`（D1 绑定 DB）。该分发位于 `/api/*` 404 兜底之前，POST 不再 404；其他方法（如 GET）仍走兜底 `404 {"error":"not_found"}`。

### 2.2 请求/响应契约（自代码导出；真实记录由 run_qa_checks 数据行与发布后探针产出，本报告不代填）

| 场景 | 请求要点 | 预期响应 |
| --- | --- | --- |
| 成功 | POST，body `{"name":"page_view","path":"/","props":{}}` | `200 {"ok":true,"id":"evt_<16hex>"}`，D1 shipsite_events 新增对应行 |
| 指定合法 id | body.id 匹配 `evt_`+16hex 时按请求 id 落库 | `200 {"ok":true,"id":"<请求id>"}` |
| 缺 name | body `{}` | `400 {"error":"invalid_name"}` |
| 非法 JSON | body 解析失败 | `400 {"error":"invalid_request"}` |
| 非对象 props | `props: 42` | `400 {"error":"invalid_props"}` |
| props 超限 | JSON 序列化 >4096 字符 | `400 {"error":"props_too_large"}` |
| payload 超限 | Content-Length >65536 | `413 {"error":"payload_too_large"}` |
| 限速 | 同一 IP 第 121 次/小时 | `429 {"error":"rate_limited","retryAfterSec":3600}` + Retry-After: 3600 |
| DB 故障 | 写库异常 | `500 {"error":"server_error"}` |
| 方法不符 | GET 同路径 | `404 {"error":"not_found"}` |

探针复放用例（发布后/CI 复核用）：

```
POST /api/_site/events HTTP/1.1
Content-Type: application/json

{"name":"page_view","path":"/","props":{}}
```

预期：`200 {"ok":true,"id":"evt_<16hex>"}`；随后 D1 shipsite_events 出现该行（id/name/path/props/occurred_at 齐备）。服务端关键事件对照：POST /api/waitlist 成功那一刻经 recordSiteEvent 落 `waitlist_submit`（path=source_page，props 含 feature），测量失败不改变 waitlist 响应。

### 2.3 表与迁移
migrations/0001_shipsite_events.sql：`CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT, props TEXT, occurred_at TEXT NOT NULL)` + occurred_at/name 索引；DDL 幂等，可重复执行。id 约定 `evt_` + 16 hex，与 change 及 owner-accounts "Events" 一致。`npx wrangler d1 migrations apply DB --local`（预览）/ `--remote`（生产）由发布流程按迁移文件头命令执行并记录；本报告不声称迁移已应用。

### 2.4 helper 与上报时机（「绝不 page load 批量补发」口径核对）
- GET /_site-events.js 由 Worker 同源下发（无任何第三方地址），并注入 200 的 text/html（</head> 前，缺失时 </body> 前）。
- page_view：helper 执行的这一刻（页面被浏览）上报一次。
- 关键事件：页面代码在事件发生处调用 `window.siteEvent(name, props)`——同一 helper、同一端点。
- 传输：`navigator.sendBeacon` → `fetch(keepalive)` 兜底；全程 try/catch，测量失败不影响页面。
- 边界：payload ≤65536、name ≤100、path ≤2048（非 `/` 开头归一为 `/`）、props ≤4096；occurred_at 缺省/非法回填服务端当前时刻；限速 120 事件/小时/IP（KV RATELIMIT）。

## 3. 观察项（不阻塞，供复核参考）
1. GA4/Clarity bootstrap 以 `(...args)` 数组而非官方片段的 arguments 对象入 dataLayer/q：索引语义一致，不影响标签加载；如需逐字对齐官方片段可后续小改。
2. csp.ts 的消费方与生产构建 NEXT_PUBLIC_BUILD_ENV 设值脚本均在本次 9 文件快照之外（根目录不在可读范围）；发布后以生产响应头/构建产物复核（§4-1、§4-4）。
3. 页面级 `window.siteEvent` 关键事件调用点所需页面源码不在快照内；快照内已核对的上报为 page_view（helper 内置）与 waitlist_submit（服务端）。

## 4. 发布后复核清单（Shipsite，对应 change 验收 The live home page loads clarity, site_events）
1. 生产首页（tattooletter.site）DOM/Network：clarity 脚本 `https://www.clarity.ms/tag/zm54q263kj` 已加载；gtag / beacon / plausible 同理（值以 config 为准）。
2. POST /api/_site/events 探针 → `200 {"ok":true,"id":"evt_<16hex>"}`；D1 shipsite_events 出现对应行。
3. 预览域（*.workers.dev）无任何分析脚本请求（guard 早退）。
4. 生产 CSP（响应头或 meta）含 §1.5 六项放行。
5. GET /api/_site/events → `404 {"error":"not_found"}`（仅 POST 开放）。
