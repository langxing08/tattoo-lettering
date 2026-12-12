# chg-beacon-rum-reverify — 修复摘要与遗留 blocker（task_9740ed6d55444c3ca320）

Pinned base: 6e98bec2002046291fea88c6fbf54cc16d807f11。诊断全文见同目录 diagnosis.md。

## 1. 已落地（components/AnalyticsTags.tsx —— 本任务唯一可改代码文件）

- beacon 改为内联第一方实现 + 端点守卫：不再加载任何 vendor 脚本；每页面加载恰一次同源 POST /cdn-cgi/rum（pinned token + path + at；sendBeacon(Blob JSON) 优先、fetch keepalive 取消响应体兜底）；守卫仅丢弃 host === cloudflareinsights.com 的 fetch/sendBeacon/XHR，其余请求原样放行。
- 双保险结构：JSX 无条件静态内联（初始 HTML 即在，保持 cf-beacon-restore 不变量）+ 生产 effect 内 hydration 兜底（防 script-src CSP 拦内联；window 标志 __cfRumGuardInstalled / __cfRumSent 使两份互斥）。
- hostname 门：仅 tattooletter.site（apex+www）发送；预览/开发域渲染标签但不发 POST。
- script[data-cf-beacon] 与 token 留在元素上，标签在位判据可检索。

## 2. 不变量与边界

- GA4 / Clarity / GTM / Plausible 注入代码逐字未动；预览仍不注入四标签。
- app/layout.tsx、app/page.tsx、lib/site-config.json、public/analytics/track.js、functions/**、wrangler.toml、package.json、scripts/**、worker/**：零改动（多数不在 claims）。
- 页面内容与文案零变化。

## 3. /analytics/track.js 404 —— 本任务未修（范围缺口，非已落地代码的缺陷），精确解除动作

根因（diagnosis.md §3）：dist 缺文件。build 链只显式拷贝 public/indexnow-key.txt 进 dist，public/analytics/track.js 进不了 [assets] directory ./dist → 无论部署多少次都 404；请求方在 Readable 之外（快照内无引用，无法删）。

- 解除动作 A（推荐——让请求 200）：build 链补一行拷贝。最小形态：package.json 的 build 里现有 node -e copyFileSync 旁再加 `require('fs').copyFileSync('public/analytics/track.js','dist/analytics/track.js')`（或在 scripts/build.mjs 的 public 拷贝逻辑中包含 analytics/**）。需 package.json 或 scripts/** 的 claims。public/analytics/track.js 本体保持 no-op，不得加埋点。
- 解除动作 B（让首页不再请求）：定位并移除注入 track.js 引用的模板/遗留片段（scripts/build.mjs 模板或 worker/**；需先扩 Readable 才能定位）。
- A 或 B 任一落地并部署前，验收②（页面资源无 404）无法由本任务 claims 达成。

## 4. 回验不符时的后续方案（需扩权，先读再改）

- V5（仍见跨域 POST）：vendor 注入源未除且先于内联守卫执行 → 移除 scripts/build.mjs 模板内的 vendor 注入，或 owner 在 Cloudflare 仪表盘关闭 Web Analytics 自动安装。
- V6（内联被 CSP 拦且兜底未生效）：自托管 beacon——把改好上报端点的 beacon.min.js 放 public/（如 /analytics/beacon.js），组件以外部 script src 加载（CSP 'self' 即可）；需 public/** 与构建拷贝 claims。
- Cloudflare 不认自定义 payload（/cdn-cgi/rum 有响应但后台仍无数据）：同走自托管方案，改写 vendor 脚本端点常量为同路径后自托管。

## 5. 验证口径

线上判据见 diagnosis.md §5（V1–V6），全部由 runtime / repository CI / 发布后回验执行并记录；本文件与 diagnosis 均不自报任何实测，也不声称任何构建/部署/提交/合并已发生。
