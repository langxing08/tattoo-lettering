# 站点事件断流诊断与修复报告（task_951a6caf621b4d26a58b）

现象（站长/监测侧提供）：

- GET /api/_site/events 健康：2xx，storage=d1；
- /analytics/track.js 返回 200；
- shipsite_events 自 2026-12-13 起零新增事件行；
- Clarity 事件监测长期报“未装”，Clarity provider 报 clarity_429，历史相关改动多次以 noChanges 关闭。

## 结论

断流根因在页面端客户端，不在接口。src/lib/site-events.ts（页面加载即自举上报 page_view、
并统一委托 copy / download / save / signup_prompt 的那条出口）仍按旧版接口契约发送
`{ type, path, ts, style?, format?, where? }`；现行 Worker 路由
（functions/api/_site/events/index.js，d1-events-fix 存储层重写）要求 `name` 字段
（^[a-z][a-z0-9_]{1,39}$）且没有 type→name 别名（兼容别名只有 session→sid、meta→props），
页面发出的每一条事件都被 400 "name required" 拒收；客户端上报又完全静默
（void fetch().catch + try/catch，不重试、不告警），故障因此无人察觉。
本次最小修复：该客户端改发现行契约 `{ name, path, props? }`（style / format / where 折入 props）。

Clarity 侧 clarity_429 / “未装”是另一层独立噪声（供应商限流 + 监测误判），解释监测面板异常，
解释不了 D1 零写入——接口对合规 payload 一直在正常落库。未因 Clarity 改任何代码。

## 证据清单（逐条可核查）

1. 接口与 D1 写入路径健康（本次零改动）
   - 线上健康检查：GET /api/_site/events → 2xx {"ok":true,...,"storage":"d1"}（变更单提供的实测）。
   - functions/api/_site/events/index.js：POST 校验 name 后写 D1 表 shipsite_events（id
     "evt_"+16hex、服务端 occurred_at、session→sid / meta→props 兼容别名、自愈建表、限流、
     90 天清理），成功响应 {"ok":true,"written":N}。
   - build-evidence/events404-live-check.py（events-404-fix r3 发布后实测脚本）：以
     {"name","path","session","meta"} POST 断言 2xx 且 written=1，再以 ?recent=50 命中该行——
     “name 契约 payload → D1 落库”链路有发布后实测背书。合规 payload 从未断过，
     断的只是页面这条旧契约链路。
2. /analytics/track.js = 200：由 public/analytics/track.js 服务——刻意 no-op 占位文件
   （其文件头注明：首页存在对该路径的历史遗留 <script> 引用且无法在可读范围内移除，故以
   no-op 保 200；首方埋点明确不在此文件）。它只负责 200，不是事件出口，与断流无关，本次维持原状。
3. src/analytics/track.js 检查结论（本次零改动）：payload {name, path, props} 符合现行契约；
   按设计加载不触发、由页面在动作点调用 window.tlgTrack.pageView()/event()；clarity 标注
   字面合规。其加载/调用点不在本任务可读文件集内，无法进一步确认；但其 payload 不可能被
   现行接口拒收，不是断流根因。
4. 断流根因（修复前逐字存在于 src/lib/site-events.ts）
   - 发送体：{ type, path, ts, style?, format?, where? }（客户端文件头自证的旧契约）；
   - 接口校验：`if (typeof raw.name !== 'string' || !NAME_RE.test(raw.name)) return { error: 'name required …' }`
     → type 不被识别、无别名 → 整批 400、不落库；
   - 发送端：`void fetch(ENDPOINT, opts).catch(function () { /* ignore */ })` + 外层 try/catch
     → 400 被完全静默；
   - 结果：接口健康、页面“以为在报”，D1 零新增。站长观测的断流起点 2026-12-13 与
     d1-events-fix 存储层重写（接口收紧为 name）的上线时点吻合（时序推断；上列代码事实与
     部署时点无关——该链路在任何时点都不可能落库）。
   - 排除法旁证：凡按 {name,...} 契约发送的调用方（上列实测脚本等）在新接口下始终可落库；
     若页面另有这类出口在跑，断流不会发生——说明页面上实际生效的首方出口只有
     site-events.ts 这条 {type} 链路。
5. Clarity 噪声证据（独立问题，未因它改任何代码）
   - Clarity provider 持续 clarity_429（微软侧限流），监测端随之把事件标注判为失败、页面被
     误报“Clarity 未装”；
   - 历史相关改动多次以 noChanges 关闭，排查未落到上述客户端契约漂移这一根因；
   - 标签只在生产加载：components/AnalyticsTags.tsx 与 src/analytics/analytics.js 均有生产
     门禁（NEXT_PUBLIC_BUILD_ENV=production / 生产域名才注入；预览与 dev 注入零标签）——
     对预览环境做 Clarity 检测必然报“未装”，属可复核的监测误判来源；
   - Clarity 接入代码本身合规：生产注入 clarity.ms/tag/zm54q263kj；src/lib/site-events.ts、
     src/analytics/track.js 与 Worker 侧 reportClarity 桥均按约定字面调用
     window.clarity?.("event", name) 与 window.clarity?.("set", "funnel_step", name)
     （本次修复保持逐字未动）。429/误判不影响、也解释不了 D1 表零写入。

## 本次代码改动（最小）

仅 src/lib/site-events.ts 一个文件、三处替换：

- 事件体 { type, path, ts, style?, format?, where? } → { name, path, props? }：name 取原
  type 值；style / format / where 作为短代码折入 props；去掉接口本就不读的 ts
  （occurred_at 以服务端时钟为准）；
- 上报时机（page_view 加载自举一次、copy/download 点击委托、save/signup_prompt 手动入口）、
  双入口去重旗标、失败静默、clarity 字面调用全部逐字保持不变；
- 不改 Worker / 接口 / 路由 / 统计标签 / 正文 / 内链；public/analytics/track.js 与
  src/analytics/track.js 维持原状。

## 部署后复核方法（由 Shipsite 发布流程执行）

1. 打开任一页面 → GET /api/_site/events?recent=5 应出现该路径的新 page_view 行；
2. 点击复制 / 下载 → 对应 copy / download 新增行（props 含 style / format 短代码）；
3. Clarity 面板：clarity_429 为供应商限流，与落库无关；漏斗标注仍按 "event" →
   "set","funnel_step" 字面发出，待供应商不限流即可在面板复核。
