# cf-beacon-restore — 诊断（task_e9afa5617e2747a59dc4）

Change: 正式站首页 Cloudflare Web Analytics 标签（script[data-cf-beacon]）连续第三轮缺失；
此前修复改动曾确认在线。本轮差分事实：Clarity、GTM、GA4、Plausible 四个标签实测在线，
「用了工具」事件接口写入成功——缺失被隔离在 beacon 一支。
Pinned base: a84e5f77369cf0c11fe8b3776c621a5f877a0279。

状态约定沿用 docs/shipsite/changes/clarity-fix/diagnosis.md：
- VERIFIED = 对 pinned snapshot 的逐文件代码审阅结论（非执行）；
- PENDING = 需真实构建/部署/live 网络的检查；本目录只给判据，不写任何虚构输出。

## 1. 排查结论（VERIFIED — by inspection of a84e5f77369c）

components/AnalyticsTags.tsx 里五个标签共用同一条注入链路：同一 useEffect、同一生产门
（process.env.NEXT_PUBLIC_BUILD_ENV === "production"）、同一一次性守卫
（window.__analyticsTagsInjected）、同一配置读取（import { SITE } from
"../src/site.config.js"）。若生产门、守卫或配置对象整体失效，五个标签会一起消失，
与「四在线一缺失」矛盾——共享环节全部在放行。原因因此收敛到 beacon 独有的分支：

- R1（直接原因，与差分事实吻合）beacon 独有的 fail-closed 条件 `if (tags.cloudflare)`。
  组件的配置真源是 src/site.config.js 的 SITE.analyticsTags，而不是仓库里的
  lib/site-config.json（后者本轮快照中 token 在场：fadbdceee84a4c308c80ef20fdd43e0d）。
  两份配置是独立来源，生产构建实际消费的那一份一旦 cloudflare 键为空/回退/漂移，
  就恰好只丢 beacon、其余四标签不受影响、无任何告警——与「曾在线又消失、连续三轮」
  的静默复现完全一致。诚实边界：src/site.config.js 不在本任务可读范围，其键值无法在
  本快照直接核实；这正是修复要消除的依赖（见 §3）。
- R2（结构性脆弱，解释反复回归）纯客户端注入、无 SSR 兜底：beacon 此前只在 useEffect
  里注入，组件 SSR 输出恒为 null，初始 HTML 不含任何统计标签。hydration 失败、客户端
  chunk 被构建剔除/改动、脚本被 CSP 或扩展拦截，任一波动都会让标签凭空消失且无痕迹。
  R1 解释「为何只缺它」，R2 解释「为何修好在线过还会再丢」。
- R3（排除）动态导入被构建剔除：AnalyticsTags 由 app/layout.tsx 静态 import，非动态
  导入；同文件同链路的四标签在线亦反证该路径成立。
- R4（排除）CSP 拦截：clarity-fix 已归一放行各 vendor 域；本轮四标签在线说明 CSP 链路
  工作正常。即便残留拦截也只作用于注入之后——修复改为静态输出后同样不依赖该环节。

## 2. 范围边界（本任务不改、也不假称已改）

- GA4 / Clarity / GTM / Plausible 四个标签的注入代码逐字不动（任务红线，见 fix-notes §2）。
- lib/site-config.json：只读核对（token 在场，作为 pin 值来源），零改动。
- src/site.config.js、worker/**、functions/**、scripts/**、全部页面内容：零改动零声明。
- 「回验确认后补记增长日志」属部署与线上实测之后由 runtime/owner 执行的动作，
  本目录不代记。

## 3. 修复方式（摘要；全文见同目录 fix-notes.md）

把 beacon 从「useEffect 内 fail-closed 的条件注入」改为「组件 JSX 的无条件静态渲染」：
script[data-cf-beacon] 成为 app/layout.tsx 渲染链路的初始 HTML 输出——无生产门、无配置
读取、无 effect 时序，对 R1 与 R2 同时免疫。token 直接 pin 为 lib/site-config.json 在场的
fadbdceee84a4c308c80ef20fdd43e0d（与此前在线版本一致）。同时删除 useEffect 内旧 beacon
分支，避免生产页面双重注入。

## 4. 验证判据（PENDING — 由 runtime / live 执行并记录，勿当作已观测）

- V1 初始 HTML：https://tattooletter.site/ 的响应 HTML（不等 hydration）含
  `script[async][src="https://static.cloudflareinsights.com/beacon.min.js"]`，且
  `data-cf-beacon` 为 `{"token":"fadbdceee84a4c308c80ef20fdd43e0d"}`；渲染后 DOM 亦存在
  script[data-cf-beacon]。
- V2 五标签核对清单逐项在线：见同目录 fix-notes.md §3。
- V3 静态红线：本补丁 diff 仅限 beacon 相关（头注、pin 常量、useEffect 旧分支删除、
  return 与 app/layout.tsx 头注）；GA4/Clarity/GTM/Plausible 四个 if 分支、共享生产门、
  一次性守卫与 appendScript 实现逐字未动。
- V4 已知口径变化（有意，非回归）：预览/开发构建现在同样输出 beacon 静态标签——任务
  要求无条件渲染，beacon 对旧的「preview 不注入」约定让位；其余四标签仍仅生产注入。

## 5. 改动清单

- components/AnalyticsTags.tsx：beacon 改为 JSX 无条件渲染（token pin），删除 useEffect
  内旧 beacon 分支，头注同步更新。
- app/layout.tsx：仅头注更新以准确描述渲染链路的新行为（必要最小改动），渲染结构零改动。
- docs/shipsite/changes/cf-beacon-restore/**：本文件与 fix-notes.md。
