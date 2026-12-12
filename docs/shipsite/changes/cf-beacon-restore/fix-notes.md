# cf-beacon-restore — 修复摘要与回验清单（task_e9afa5617e2747a59dc4）

Pinned base: a84e5f77369cf0c11fe8b3776c621a5f877a0279。诊断全文见同目录 diagnosis.md。

## 1. 缺失原因（摘要）

- 直接原因：beacon 是五标签中唯一带独立 fail-closed 键的分支（`if (tags.cloudflare)`），
  配置读自 src/site.config.js 而非 lib/site-config.json；生产构建消费的那份配置一旦
  cloudflare 键为空/漂移，就只丢 beacon、四标签照常在线，且静默无告警——与连续三轮
  「四在线一缺失」吻合。
- 结构原因：beacon 此前只在客户端 useEffect 注入，SSR 输出为 null、初始 HTML 无标签；
  hydration 失败/chunk 剔除/脚本拦截任一波动都会让它凭空消失，解释了「修好在线过又
  再丢」的反复形态。

## 2. 修复摘要

- components/AnalyticsTags.tsx：
  1. 新增 pin 常量 `CF_BEACON_TOKEN = "fadbdceee84a4c308c80ef20fdd43e0d"`（逐字取自
     lib/site-config.json 的 analyticsTags.cloudflare，与此前在线版本一致）；
  2. 组件返回值由 null 改为无条件静态渲染：

     ```jsx
     <script async src="https://static.cloudflareinsights.com/beacon.min.js"
       data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })} />
     ```

     ——成为 app/layout.tsx 渲染链路的初始 HTML 输出：无生产门、无配置依赖、无 effect
     时序，fail-closed 路径不复存在；
  3. 删除 useEffect 内旧 beacon 注入分支，避免生产页面双重注入；GA4 / Clarity / GTM /
     Plausible 四个分支及共享生产门、一次性守卫、appendScript 实现逐字未动。
- app/layout.tsx：仅头注更新（描述新的无条件 beacon 输出），渲染结构零改动。
- 已知口径变化：预览/开发构建现在同样输出 beacon 静态标签（任务要求无条件渲染）；
  其余四标签仍仅生产注入，旧约定对它们保持不变。
- 设计说明：token pin 是对旧文件「不硬编码 id」约定的唯一、有意豁免——无条件渲染的
  要求正是不再让任何配置键的缺失能静默杀掉该标签。未来轮换 token 时需同步更新本常量
  与 lib/site-config.json / src/site.config.js，并在文档登记。

## 3. 五个标签回验清单（PENDING — 部署后在 https://tattooletter.site/ 实测回填）

| # | 标签 | 判据（渲染后 DOM；#1 另要求初始 HTML 即含） | 回验记录 |
| --- | --- | --- | --- |
| 1 | Cloudflare Web Analytics | `script[src="https://static.cloudflareinsights.com/beacon.min.js"]` 存在，`data-cf-beacon` 为 `{"token":"fadbdceee84a4c308c80ef20fdd43e0d"}`；初始 HTML（不等 hydration）即含 | 待实测 |
| 2 | Microsoft Clarity | `script[src^="https://www.clarity.ms/tag/"]` 存在，src 以 clarity id 结尾（lib/site-config.json：zm54q263kj） | 本轮实测在线；部署后复验 |
| 3 | Google Tag Manager | `script[src^="https://www.googletagmanager.com/gtm.js?id="]` 存在（lib/site-config.json：GTM-KZDHS3K9） | 本轮实测在线；部署后复验 |
| 4 | GA4 | `script[src*="googletagmanager.com/gtag/js?id="]` 存在（lib/site-config.json：G-KCZ3SLM5Q3） | 本轮实测在线；部署后复验 |
| 5 | Plausible | `script[src="https://plausible.shipsolo.io/js/script.js"]` 且 `data-domain="tattooletter.site"` | 本轮实测在线；部署后复验 |

配套回归判据（部署后）：

- `/api/_site/events` 事件写入保持 2xx（本轮老板已实测成功；本改动不触碰后端链路）；
- 首页 HTTP 200、页面内容与文案零变化（本改动仅触及 analytics 标签层与注释）；
- 四标签注入代码 diff 为零（静态红线判据见 diagnosis.md §4 V3）。

## 4. 增长日志与诚实边界

- 「回验确认后补记增长日志」为部署与五标签回验通过之后的动作：由 runtime/owner 补记，
  本文件只固化判据与回验记录栏，不代记、不宣称已回验或已上线。
- 本文件由实现 Agent 在只读快照上产出，无命令执行与网络访问能力；`npm run build`、
  部署与正式站 DOM 实测由 repository CI / shipsite-check / 部署代理执行并记录为准。
- src/site.config.js 不在本任务可读范围，其 cloudflare 键当前值未直接核实；诊断基于
  「四在线一缺失」的差分推理（见 diagnosis.md §1 R1），修复已使 beacon 不再依赖任何
  配置键。
