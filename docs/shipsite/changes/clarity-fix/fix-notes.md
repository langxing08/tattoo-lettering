# clarity-fix — 修复记录（task_346d47991f0a45018d73，第 2 轮：Clarity + GTM 补齐）

Pinned base: 4a018377aa25d68fd167aa71ea33546237848e97。

## 结论（by inspection of pinned snapshot）

- 注入分支本身已存在且正确：src/analytics/analytics.js 的 `if (tags.clarity)` / `if (tags.gtm)`
  分支分别注入 `https://www.clarity.ms/tag/<id>` 与 `https://www.googletagmanager.com/gtm.js?id=<id>`，
  per-vendor try/catch、生产门、DOMContentLoaded 配置重试均在场。GA4/Plausible/Cloudflare
  在线上正常证明 `window.siteConfig.analyticsTags` 在生产构建可用且 loadTags 已执行——
  因此若 clarity/gtm 仍缺失，剩余原因收敛为：
  1. lib/site-config.json 的 analyticsTags 缺 clarity/gtm 键（fail-closed，属契约内不注入）——
     需 owner/平台核对该文件，代码侧无法也不应伪造 id；
  2. CSP 拦截脚本/连接。
- CSP 层（本次改动）：functions/api/_middleware.js 原有的入口归一只处理 *.clarity.ms，且在
  响应 CSP 文本已含 'clarity.ms' 子串时整体 no-op，未兜底 www.googletagmanager.com。
  现泛化为 ensureAnalyticsCsp：script-src 幂等补齐缺失的 *.clarity.ms 与
  www.googletagmanager.com（两指令均缺省时借道 default-src，只放宽、永不收窄），
  connect-src 幂等补 *.clarity.ms。已有各 vendor 的放行与响应体、状态逐字不变。
- 404 资源报错：预览/线上未执行，无法在本轮定位来源；不与 CSP 混淆。若回验时该 404
  指向 clarity/gtm 相关资源（如错误 id 生成 404 的 /tag/ 响应），按实测 id 修配置，不改代码。

## 验证判据（PENDING — runtime/live 执行）

- V1 正式站首页渲染后 DOM 含 `script[src^='https://www.clarity.ms/tag/']` 与
  `script[src^='https://www.googletagmanager.com/gtm.js?id=']`。
- V2 首页响应 Content-Security-Policy：script-src 含 `*.clarity.ms` 与 `www.googletagmanager.com`，
  connect-src 含 `*.clarity.ms`；console 无 CSP 拦截报错。
- V3 GA4 gtag/js、Plausible、Cloudflare beacon 三个标签仍在线上加载；/api/_site/events 保持 2xx。
- V4 前置核对 lib/site-config.json 的 analyticsTags.clarity / analyticsTags.gtm 键非空。

## 改动清单

- functions/api/_middleware.js：ensureClarityCsp → ensureAnalyticsCsp（两 host 幂等归一）。
- docs/shipsite/changes/clarity-fix/fix-notes.md：本文件。
- src/analytics/analytics.js：零改动（注入分支已正确，禁止动 GA4/Plausible/Cloudflare 分支）。
