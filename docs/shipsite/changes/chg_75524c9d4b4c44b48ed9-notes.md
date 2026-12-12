# chg_75524c9d4b4c44b48ed9 — 移除 build.mjs 厂商 Cloudflare beacon 渲染，改为第一方内联上报

Task: task_bf3d332e388f4affa904 · Base: 5fa2d910f0c4 · Risk: low

## 事故回放
- 上一轮把 components/AnalyticsTags.tsx 切到第一方内联 beacon 的修复 22:25 UTC 上线后，缓存旁路回验（22:26–22:27 UTC）确认正式站首页仍在加载厂商统计脚本 beacon.min.js；该厂商脚本自身向厂商收集域名 cloudflareinsights.com 的 /cdn-cgi/rum 跨域 POST 持续被浏览器 CORS 拦截，本站 POST /cdn-cgi/rum 实测 404。
- 根因（本任务定位到源码）：静态 SSG 面 scripts/build.mjs 的 cfBeaconTag() 仍渲染厂商脚本标签 `<script async src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=…>`。该函数被 page()（每个静态页 <head>）与 404.html 两处调用——上一轮只修了 Next.js 组件表面，静态构建面从未切换。

## 本改动做了什么（仅 scripts/build.mjs + 本说明）
- cfBeaconTag() 不再输出任何厂商脚本或厂商域名，改为渲染与 components/AnalyticsTags.tsx（CF_BEACON_INLINE）完全一致的第一方内联 beacon：
  - 同一 pinned token `fadbdceee84a4c308c80ef20fdd43e0d`（= lib/site-config.json `analyticsTags.cloudflare`；轮换需 site-config / AnalyticsTags.tsx / build.mjs 三处同步）。
  - 上报路径为相对 `/cdn-cgi/rum` 的同源 POST——同源请求不存在 CORS，浏览器拦截随之根治。
  - hostname 门控 `/(^|\.)tattooletter\.site$/`：workers.dev 预览与本地只渲染标签、不发上报。
  - `window.__cfRumSent` 去重：与 AnalyticsTags.tsx 共享同一 flag，两表面合计每页加载恰好一次 POST；`sendBeacon`（JSON Blob）优先，`fetch keepalive`（取消响应体，避免 network-idle 挂起）兜底，window load 后发送。
  - `<script>` 元素保留 `data-cf-beacon='{"token":…}'` 属性，`script[data-cf-beacon]` 标签检查不受影响。
- Clarity、GTM、GA4、Plausible 四个标签的渲染逻辑与输出逐字未动；页面正文、布局、页脚徽章、robots/sitemap 等全部未动。

## 事实记录：本站 /cdn-cgi/rum POST 实测 404 = Cloudflare RUM 端点未启用
- 缓存旁路实测本站 `POST /cdn-cgi/rum` 返回 404：Cloudflare 侧 RUM 端点未启用（zone 未开启 Web Analytics/RUM 时的正常表现）。
- 本改动不在仓库内伪造该端点：页面侧只改为同源相对路径上报并消除 CORS 拦截；该 404 POST 是静默的尽力上报（sendBeacon/fetch 兜底均吞掉失败，不产生控制台报错）。若日后在 Cloudflare 控制台为该 zone 启用 RUM，同源 POST 会被 Cloudflare 原生接收，页面代码无需再改。

## 验收对照
1. scripts/build.mjs 无任何厂商 beacon 渲染输出；构建产物 HTML 不含厂商收集域名（必检：grep 构建产物不含 cloudflareinsights.com）。
2. 构建产物首页 HTML 含第一方内联 beacon：相对 /cdn-cgi/rum、hostname 门控、__cfRumSent 去重，与 AnalyticsTags.tsx 实现一致（page() 与 404.html 两个调用点同时生效）。
3. 五个统计标签标记（GA4 gtag、GTM、Clarity、Plausible、Cloudflare beacon data-cf-beacon）在渲染输出全部保留。
4. 页面内容、页脚徽章不受影响；/old-english-tattoo-lettering/ 输出除 <head> beacon 标签外逐字不变；/gothic-font-generator/ 不在 scripts/build.mjs 的渲染页面清单内（由本构建之外的服务面提供），本改动对其零影响。

## 备注 / 边界
- scripts/verify.mjs 不在本任务可读清单内：无法预读其断言；若仓库 CI 存在校验旧厂商标签存在的规则需要平台侧同步，但本任务必检口径（构建产物不含厂商域名、五个标签标记保留）与本改动一致。
- 本任务不运行构建/验证/部署——由 runtime 执行并记录。