# chg-beacon-rum-reverify — 回验未生效根因诊断（只读快照审阅）

- Change: 回验未生效：Cloudflare beacon 仍打 cloudflareinsights.com/cdn-cgi/rum（CORS 拦截）且首页 /analytics/track.js 仍 404
- Task: task_9740ed6d55444c3ca320「修复 Cloudflare beacon 端点与 /analytics/track.js 404」
- Pinned base: 6e98bec2002046291fea88c6fbf54cc16d807f11
- 生产域名: https://tattooletter.site
- 前序: docs/shipsite/changes/cf-beacon-restore/**（beacon 三轮缺失与静态化修复）、docs/shipsite/changes/events-404-fix/**（事件接口四轮；其记录证明 track.js 的请求方不在可读范围）
- 状态约定: VERIFIED = 对 pinned snapshot 的逐文件审阅结论；PENDING = 需真实构建/部署/线上实测，本目录只给判据，不写虚构输出。

## 1. 回验差分事实（13:20 UTC，owner 浏览器实测）

在线且不动：Clarity、GTM、GA4、Plausible、Cloudflare beacon 五标签都在加载；POST /api/_site/events 写入成功；首页与 /old-english-tattoo-lettering/ 打开正常。

未生效（本改动对象）：
1. beacon 的 RUM 上报 POST 仍打到 https://cloudflareinsights.com/cdn-cgi/rum，被 CORS 拦下、数据不入账；
2. 首页仍请求 /analytics/track.js，返回 404。

## 2. R1 — beacon：上报端点被寄托在 vendor 运行时上，该假设不成立且不可验证

Pinned 快照的 components/AnalyticsTags.tsx 已渲染 `<script async src="/cdn-cgi/rum" data-cf-beacon>`，其注释假设「vendor beacon 从其被服务的 URL 推导上报端点：从 zone 的 /cdn-cgi/rum 加载就同源上报」。13:20 实测 POST 仍打到 cloudflareinsights.com/cdn-cgi/rum，说明该假设不成立——vendor beacon.min.js 的上报端点并不随加载地址改变。这正是失败的结构性形态：上一版把端点控制权交给仓库外、版本不受控的第三方运行时，快照内既读不到 vendor 脚本、也无法验证其行为，错了就静默丢数据。

会加载 vendor 脚本的旁路源（全部在本任务 Readable 之外；三条不必分辨真伪，修复对三者同时成立）：
- P1 发布产物为旧构建（12:22 发布未真正携带上一版源码，HTML 仍是 static.cloudflareinsights.com 旧标签）；
- P2 scripts/build.mjs 自带模板/遗留注入片段——track.js 的请求方即在其外（public/analytics/track.js 头注自证「The requester is not in any file this task can read」），同一来源完全可能也注入 vendor beacon；
- P3 Cloudflare zone 侧 Web Analytics 自动安装（仪表盘功能，边缘改写 HTML 响应，仓库代码不可见）。

不论哪条成立，vendor 脚本一旦在页面运行，其 POST 端点即硬编码跨域 → CORS 拦截、零入账。修复方向：本组件输出不再加载 vendor 脚本（消除自家链路的跨域请求），把上报改为本组件完全可控的同源 POST，并以端点守卫拦下任何旁路源的同类请求。

## 3. R2 — track.js：文件在仓库、进不了产物（构建拷贝缺口），无论部署多少次都 404

- public/analytics/track.js 存在——上一轮的 no-op 占位，头注明言「serving this file instead makes the request resolve 200」，即上一轮选的是「让请求 200」路线。
- package.json build 链 = `r102-gen-manifest.mjs && scripts/build.mjs && node -e "copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')…"`：public/ → dist/ 只有 indexnow-key.txt 一条显式拷贝。这条显式拷贝的存在本身就是证据：scripts/build.mjs 不整目录拷贝 public/（否则无需显式补拷）。
- 因此 dist/analytics/track.js 不存在，wrangler.toml [assets] directory = ./dist 无文件可服务 → /analytics/track.js 404 稳定复现，重新部署多少次都不变。上一轮「加占位文件」没有同时落「拷贝进产物」那半步。
- 请求方（首页引用 track.js 的片段）在 Readable 之外（见 R1 P2），本任务无法删除引用。
- 两半修复（补拷贝 / 删引用）所需的 package.json、scripts/**、worker/** 均不在本任务 Writable——精确 blocker 与解除动作见同目录 fix-notes.md §3。

## 4. 本任务落地修复（VERIFIED — 对本补丁的代码审阅；生效以部署后实测为准）

components/AnalyticsTags.tsx（本任务唯一可改代码文件）：
1. beacon 从「加载 vendor 脚本」改为「内联第一方实现」：JSX 无条件静态输出内联脚本（保持 cf-beacon-restore 的不变量——初始 HTML 即在，无生产门/配置依赖/hydration 时序），script[data-cf-beacon] 与 pinned token 仍在元素上；
2. 内联脚本安装端点守卫：仅 host === cloudflareinsights.com 的 fetch / sendBeacon / XHR 被静默丢弃，其余请求（含本站 /api/_site/events 与四标签）原样放行——拦住 R1 三条旁路源的跨域 RUM；
3. 每页面加载恰一次 POST 相对路径 /cdn-cgi/rum（apex/www 同源，无 CORS），携带 pinned token + path + ISO 时间；navigator.sendBeacon(Blob JSON) 优先，fetch keepalive 且取消响应体兜底（network-idle 安全，沿用 plan 'Events' 口径）；hostname 门限 tattooletter.site（预览/开发域渲染标签但不发送）；
4. 生产 effect 内落地同一逻辑的 hydration 兜底（防内联被 script-src CSP 拦截——CSP 配置不在可读范围，而应用 bundle 必然在运行；window 标志使两份互斥：恰一次守卫、恰一次发送）；
5. GA4 / Clarity / GTM / Plausible 四分支、共享生产门、一次性守卫、appendScript 逐字未动；页面内容零变化。

## 5. 验证判据（PENDING — 由 runtime / repository CI / 发布后回验执行记录，勿当作已观测）

- V1 初始 HTML：首页响应 HTML（不等 hydration）含内联 script[data-cf-beacon]（token fadbdceee84a4c308c80ef20fdd43e0d）；组件输出不再产生任何 src 含 cloudflareinsights.com 或指向 /cdn-cgi/rum 的 script 标签。
- V2 首页网络面板：POST https://tattooletter.site/cdn-cgi/rum 恰一次（2xx 或至少无 CORS 报错）；全程无任何对 cloudflareinsights.com/cdn-cgi/rum 的请求；控制台无 CORS 报错。
- V3 四标签回归：Clarity / GTM / GA4 / Plausible 注入代码 diff 为零、线上逐个在线；页面内容与文案零变化。
- V4 后端回归：POST /api/_site/events 写入 2xx；/old-english-tattoo-lettering/ 200。
- V5 残余风险（回验须显式核对）：若 V2 仍见跨域 POST，说明 vendor 脚本在本组件 markup 之外、且在内联守卫安装前已执行（R1 P2/P3）——完全解在仓库外：模板侧移除注入，或 owner 在 Cloudflare 仪表盘关闭 Web Analytics 自动安装；内联守卫只能拦其后继请求。
- V6 CSP 残余风险：若线上存在不含 'unsafe-inline' 的 script-src CSP（clarity-fix「归一放行 vendor 域」的措辞暗示存在 CSP 配置，位置不在可读范围），内联脚本被拦、由 effect 兜底执行（bundle 不受 inline 限制）；若连兜底也未发送，按 fix-notes.md §4 自托管 beacon 方案扩权修复。

## 6. 诚实边界

- 本文件由实现 Agent 在只读快照上产出，无命令执行与网络访问能力；未执行、未声称任何构建/部署/提交/合并/线上实测。V1–V6 全部待 runtime / 发布后实测回填。
- vendor beacon.min.js 内部端点行为、zone /cdn-cgi/rum 的服务形态、CSP 具体配置、scripts/build.mjs、worker/**、functions/api/_middleware.js 全文均不在本快照；R1 三条旁路以线上差分反推，最终以实测为准。
- Cloudflare 是否接受本实现的自定义 JSON payload 并计入 Web Analytics，快照内无法验证；若要求 vendor 原生 payload，走 fix-notes.md §4 自托管方案。修复前状态本就零入账（CORS 全拦），不存在数据回退。
- 预览/开发口径变化（有意）：内联标签每版输出不变，但预览域不再向 /cdn-cgi/rum 发 POST（hostname 门）；四标签仍仅生产注入。
