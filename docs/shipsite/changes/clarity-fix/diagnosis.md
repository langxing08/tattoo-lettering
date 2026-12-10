# clarity-fix — 诊断与验证（task_8bc826a5a0504accb0a7）

Change: 上线回验补漏 ①——Microsoft Clarity（analyticsTags.clarity）脚本未出现在正式站首页；
② POST /api/_site/events 503 storage_unavailable 由并行任务（修复事件接口 D1 存储与生产表结构）
处理，本文件不覆盖、不声明。Pinned base: e8c052bf4c1cbf13a85ecaf85f3d391d0b3d9465。

状态约定沿用 chg-analytics-76ab8635/run_qa_checks.md：
- VERIFIED = 对 pinned snapshot 的逐文件代码审阅结论（非执行）；
- PENDING = 需真实构建/部署/live 网络的检查；本文件只给判据，不写任何虚构输出。

## 1. 排查结论（VERIFIED — by inspection of e8c052bf）

线上事实（老板回验）：GA4 / Plausible / Cloudflare Web Analytics 标签已在 tattooletter.site
首页确认加载；clarity.ms 脚本缺失。五个 vendor 共用同一入口、同一生产门与同一配置读取
（src/analytics/analytics.js），门与配置暴露既已被其他标签证实放行——缺 clarity 只剩三类
原因，逐一处置：

- R1 线上跑的是旧构建（loader 或平台维护的 lib/site-config.json 早于 clarity 键）：
  重跑生产等价构建并发布即消除；配置文件不在本任务可写范围，验收依赖 runtime 构建。
- R2 求值时序：若生产构建分支把内联 window.siteConfig 放在 analytics.js 之后（或 head
  尚未解析），旧代码求值期读不到配置即 fail-closed 整体跳过——正是「注入逻辑在生产构建
  分支被跳过」的形态。已修复：analytics.js 求值期无配置时在 DOMContentLoaded 重试一次；
  仍无配置则维持原 fail-closed（零标签、零报错、preview 永不进入该路径）。head 未就绪
  的同类时序问题亦借该重试恢复。
- R3 CSP 拦截：标签即使注入也可能被浏览器拦载。CSP 策略文件 worker/worker.js
  （PRODUCTION_CSP，chg-analytics D6：script-src/connect-src 含 *.clarity.ms，仅非
  workers.dev 响应携带）不在本任务可写范围，故在 Worker 入口 functions/api/_middleware.js
  兜底归一：委托响应若带 CSP 且其文本不含 clarity.ms，把 *.clarity.ms 追加进 script-src
  与 connect-src；两指令均缺省时借道 default-src（只放宽、永不收窄、不重复追加）；无 CSP
  的 preview 响应原样透传；已放行的 CSP 幂等透传。其余指令、响应体与状态逐字不变。
- R4 连带保险：五个 vendor 的注入各自 try/catch 隔离——任一 vendor 抛错不再连带跳过
  后续 vendor（旧行为是整段 IIFE 中断）。配置在场的健康路径 DOM 输出与改前一致，满足
  「不得改动 GA4、Plausible、Cloudflare Web Analytics 现有标签」。

## 2. 范围边界（本任务不改、也不假称已改）

- lib/site-config.json：analyticsTags 唯一存放处（平台维护，不在本任务读写 globs）。
  clarity 键必须在 owner 设置中存在，标签才会注入——这是契约内的 fail-closed；V1 判
  失败时先核对该文件。
- worker/worker.js：PRODUCTION_CSP 原样保留；本修复只在入口层归一响应头，不改策略文件。
- D1 / events 503：并行任务负责，本任务零改动、零声明。

## 3. 验证判据（PENDING — 由 runtime / live 执行并记录，勿当作已观测）

- V1 首页 clarity 标签（chg-analytics B2 同口径）：https://tattooletter.site/ 渲染后 DOM 含
  `script[src^='https://www.clarity.ms/tag/']`，src 以 analyticsTags.clarity 的 id 结尾。
- V2 CSP 头：`curl -sSI https://tattooletter.site/` 的 Content-Security-Policy 在 script-src
  与 connect-src 中含 `*.clarity.ms`（worker.js 已含 → 中间件幂等 no-op；未含 → 中间件补齐）。
- V3 无回退：同一渲染后 DOM 仍含 `script[src*='googletagmanager.com/gtag/js?id=']`（GA4）、
  `script[src*='static.cloudflareinsights.com/beacon.min.js']` 与 Plausible script 元素；
  `/indexnow-key.txt` 保持 200；首页正常打开。
- V4 生产等价构建：`npm run build` 产物 dist/ 含 /analytics/analytics.js（与 src 版一致），
  首页 HTML 引用该文件并内联暴露 window.siteConfig.analyticsTags。ids 红线 grep 保持为空：
  `grep -rnE 'G-KCZ3SLM5Q3|zm54q263kj|GTM-KZDHS3K9|fadbdceee84a4c308c80ef20fdd43e0d' src/ worker/ migrations/`

## 4. 改动清单

- src/analytics/analytics.js：配置读取 DOMContentLoaded 重试一次 + per-vendor try/catch；
  五个 vendor 的标签源、属性、bootstrap 代码逐字未动。
- functions/api/_middleware.js：events 分流不变；委托路径返回前 ensureClarityCsp(response)
  归一 CSP（幂等、只放宽）。
- docs/shipsite/changes/clarity-fix/diagnosis.md：本文件。
