# run_qa_checks — 统计装到正式站（change: chg-analytics-76ab8635 / task_43273e76f6db4a4ca377）

Pinned base bb69387ae597cb6f224f614462467e4af4f25115（branch shipsite/change-chg-analytics-76ab8635-v1，
集成 task-76ab8635-45df8611 的 tag loader + track helper 与 task-76ab8635-4140bca6 的 worker 路由 + 迁移）。

状态约定（不得自报未执行的检查）：
- VERIFIED = 本任务上下文内对 pinned snapshot 逐文件核对的结论（代码审阅，非执行）。
- PENDING = 需真实网络/部署的检查；本上下文无执行工具、未运行，由 runtime/CI 在 handover
  后执行并记录。本文件只给判定标准，不写任何虚构的 live 输出。

## A. 代码级 data lines（VERIFIED — by inspection of pinned base bb69387）

- D1 路由已接线：worker/worker.js 在通用 /api/* 404 分支**之前**接管
  `POST /api/_site/events` → handleSiteEvent；其余方法仍走该分支返回 404。
- D2 落库形状：handleSiteEvent 写 shipsite_events：id = 'evt_' + 16 hex
  （crypto.getRandomValues），name/path/props（props 为 JSON TEXT、≤2048 字符、坏形状 400
  不静默截断），occurred_at = 服务端 new Date().toISOString()。
- D3 表迁移：migrations/0001_shipsite_events.sql 建 shipsite_events（id TEXT PK, name,
  path, props, occurred_at）+ idx_shipsite_events_time(occurred_at)；wrangler 默认迁移目录
  即 migrations/，preview 与 production 共用同一 D1 库，`--remote` 一次覆盖两环境。
- D4 id 只来自配置：src/analytics/analytics.js 读 window.siteConfig.analyticsTags
  （兜底 window.__SITE_CONFIG__），每个 vendor tag 仅在其 key 存在时注入；
  src/analytics/track.js 不含任何 id；ids 的唯一存放处是 lib/site-config.json 的
  analyticsTags。必须保持为空的 grep data line：
  `grep -rnE 'G-KCZ3SLM5Q3|zm54q263kj|GTM-KZDHS3K9|fadbdceee84a4c308c80ef20fdd43e0d' src/ worker/ migrations/`
- D5 vendor-only URL：analytics.js 的 URL 字面量仅 vendor 端点
  （googletagmanager.com/gtag/js?id=、googletagmanager.com/gtm.js?id=、clarity.ms/tag/、
  static.cloudflareinsights.com/beacon.min.js）；Plausible 的 src 与 data-domain 一律读
  analyticsTags.plausible，代码不写；vendor bootstrap 全为普通代码（dataLayer/gtag、
  clarity queue stub、gtm.start push），无 script 文本。
- D6 CSP：worker.js PRODUCTION_CSP（script-src + connect-src）覆盖 www.googletagmanager.com、
  *.google-analytics.com、*.clarity.ms、static.cloudflareinsights.com、cloudflareinsights.com、
  plausible.shipsolo.io（配置中的 Plausible host）；仅非 workers.dev 响应携带，preview 保持原样。
- D7 单一上报通道：src/analytics/track.js 暴露 window.tlgTrack.{pageView,event}；import 不触发
  任何上报；事件在发生当下逐条 POST /api/_site/events（keepalive），关键动作在 tags 已加载时
  镜像 window.gtag('event', …)（仅 production）。

## B. live-site data lines（PENDING — 本上下文未执行，勿当作已观测结果）

前置条件（本文件不声称已做）：worker + assets 已部署到 tattooletter.site，且
`wrangler d1 migrations apply tattoo-lettering-db --remote` 已执行。顺序敏感：迁移未跑时
路由仍会应答（worker 已带路由）但返回 500 server_error（shipsite_events 缺表），
B1 判 200 必须在迁移之后。

- B1 路由应答：
  `curl -sS -X POST https://tattooletter.site/api/_site/events -H 'Content-Type: application/json' --data '{"name":"qa_probe","path":"/qa-probe/","props":{"source":"run_qa_checks"}}'`
  → 期望 200，body 含 ok:true 且 id 为 'evt_' + 16 位 hex；负例：同 URL 用 GET → 404 not_found。
  name 固定 qa_probe，便于事后在表中定位/清理这条探测行。
- B2 正式站首页加载 clarity / gtm / site_events：在**渲染后 DOM**（脚本执行后）检查 head 含
  `script[src*='clarity.ms/tag/']`、`script[src*='googletagmanager.com/gtm.js?id=']`、
  window.__tlgAnalyticsLoaded === true，且 track.js（引用 /api/_site/events）已加载；
  原始 HTML 应含 analytics.js 引用与内联 window.siteConfig（含 analyticsTags 各 key，
  值以 lib/site-config.json 为准）。**B2 是「build/layout 是否把 lib/site-config.json 暴露为
  window.siteConfig」的端到端证据：若未暴露，analytics.js fail-closed（不注入任何 tag、
  不报错），B2 判失败。**
- B3 生产 CSP 头：`curl -sSI https://tattooletter.site/` 的 Content-Security-Policy 含
  *.clarity.ms 与 www.googletagmanager.com；workers.dev preview 无 CSP 头属预期（设计如此：
  preview 不加载任何 tag，勿在 preview 上跑 B2 并判失败）。

## 判定

A 节 D1–D7 全 VERIFIED（pinned base bb69387）；B1–B3 PENDING，待 runtime 执行 run_qa_checks
记录实际输出。B1（路由应答）+ B2（首页加载 clarity/gtm/site_events）即 change acceptance
的 live 判据。
