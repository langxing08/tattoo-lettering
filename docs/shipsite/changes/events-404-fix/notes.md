# events-404-fix — 修复任务 notes（根因、修复方案与本地验证口径）

- 任务：task_17eac9b1c6d54e4abe8b「修复事件接口路由并本地验证 D1 写入」
- 变更：修复线上站点事件接口仍返回 404（chg_828c5039152149b69cd2）
- 基准提交：c60bd77d7cbd2adf35c72ade8d69af9300eddc4d
- 生产域名：https://tattooletter.site
- 关联：同目录 diagnosis.md（第二轮只读诊断）、functions/api/_site/events/README.md（接线代码与本地验证）、deploy-verification.md（流水线与上线验证清单）、qa-evidence.md（线上 QA 协议）
- 状态：根因与修复方案已落档；**消除 404 的唯一必要改动（worker 接线）在本任务授权范围之外**，精确 blocker 见 §4。

## 1. 根因（承 diagnosis.md，本任务复核后的结论）

线上是 Cloudflare Workers + 静态资产形态（wrangler.toml：`main = "worker/worker.js"`、`run_worker_first = true`、`[assets] directory = "./dist"`、`not_found_handling = "404-page"`），不是 Pages 项目：

1. 带 `main` 的 Workers 部署不会自动挂载 `functions/` 目录；`functions/api/_site/events/index.js` 的 `onRequestGet/onRequestPost/onRequest` 是 Pages Functions 约定，Workers 运行时不读取。
2. Worker 从未 import 该模块 → 事件接口代码不在部署产物中（diagnosis.md §3.2）。
3. 线上 GET/POST /api/_site/events 均返回 JSON `{"error":"not_found"}`，而落到资产层的 404 应是 `404-page` HTML → 证明请求由 Worker 内部 `/api/**` 的 JSON not_found 兜底返回（diagnosis.md §1），即 Worker 路由表没有 `/api/_site/events` 分支。
4. 排除项（diagnosis.md §3）：`_routes.json`（Pages 专属机制，仓库不存在，对 Workers 部署无效）；D1/KV 绑定缺失（wrangler.toml 已声明 DB/RATELIMIT，且绑定问题表现为 500/503 而非干净的 404 JSON）。

## 2. 修复方案：一行接线（需授权 `worker/worker.js` 的任务落地）

在 `worker/worker.js` 的 `fetch(request, env)` 内、**任何 `env.ASSETS.fetch(...)` 回退与现有 `/api/**` JSON `not_found` 兜底之前**加入：

```js
const url = new URL(request.url);
if (url.pathname === '/api/_site/events') {
  return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
}
```

要点（与 functions/api/_site/events/README.md §2 一致）：

- 使用 `default.fetch`（index.js 已按 Workers 模块约定导出），不依赖 Pages `onRequest*` 约定；
- `env` 必须透传，`env.DB`（D1）按 wrangler.toml 生效；存储不可用时接口自身返回 503 JSON，不会抛未捕获异常；
- 分支只精确匹配 `/api/_site/events`，其余请求照旧走 Worker 原有分发与 ASSETS 回退，其他路由不受影响；
- import 相对路径按 worker/ 位于仓库根下一级推断为 `../functions/api/_site/events/index.js`，落地时以 worker.js 实际位置与打包配置为准；
- **不需要改动**：wrangler.toml（绑定/run_worker_first/routes 均正确）、functions/api/_site/events/**（实现完好）、package.json build（indexnow-key.txt 已恢复）、workflows。

## 3. 本地验证协议（接线落地后由运行时 / repository CI 执行记录；本文件不自报实测）

前置：仓库根目录执行 `npm run build`（确保 dist 含 indexnow-key.txt）与 `npm run dev`（`wrangler dev` 本地模式，默认 http://127.0.0.1:8787；D1 为本地模拟，`site_events` 表按实现自愈建表，无需远程库）。

| 步骤 | 命令 | 预期 |
|---|---|---|
| 有效事件 POST | `curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' --data '{"name":"page_view","path":"/","session":"qa-local","meta":{"style":"gothic"}}'` | HTTP 200，响应体 `{"ok":true,"written":1}`；本地 D1 `site_events` 表新增 1 行 |
| 落库复核 | `curl -sS 'http://127.0.0.1:8787/api/_site/events?recent=1'` | 2xx，`events[0]` 含 `name:"page_view"`、`session:"qa-local"` |
| GET 健康检查 | `curl -sS -i http://127.0.0.1:8787/api/_site/events` | 2xx `{"ok":true,"service":"_site/events","storage":"d1"}` |
| 契约边界（不影响通过判定） | 非法 name / 非法 JSON → 400；DELETE → 405 | 均为 4xx JSON `{"ok":false,...}` |
| 无副作用 | `curl -sS -i http://127.0.0.1:8787/indexnow-key.txt`；`curl -sS -i http://127.0.0.1:8787/` | 均 200；其他路径行为不变 |

- 预期行为口径：接线落地前，本地与线上 POST/GET /api/_site/events 均为 JSON 404（`{"error":"not_found"}`，Worker 兜底）；接线落地后 GET 健康检查即 2xx（index.js 契约：GET→2xx、POST 有效→2xx、无效→400、方法不允许→405、仅存储不可用→503 JSON），未接线的其他 `/api/**` 路径继续返回 `{"error":"not_found"}` 属预期、非回退。
- 表名澄清：实现写入 **`site_events`**（`functions/api/_site/events/index.js` 顶部 `TABLE` 常量，functions README §3 同）；任务/Change 文本中的 "shipsite_events" 为表述笔误。按「不改端点业务逻辑」要求，本次不改表名。

## 4. Blocker（精确陈述）

- `worker/worker.js` 既不在本任务 Readable 也不在 Writable（Task claims 仅为 `functions/**` 与 `docs/shipsite/changes/events-404-fix/**`）；此前一轮按规则申请该路径已被拒（functions/api/_site/events/README.md §4 有记录），本轮不再重复申请。
- 因此本任务**无法落地 §2 的接线**；在接线合入并部署前，本地与线上 POST/GET /api/_site/events 均保持 JSON 404 —— 这是路由接线缺口，不是 `functions/api/_site/events/index.js` 的实现缺陷（该实现完好并已导出 Workers 约定的 `default.fetch`）。
- 解除动作：由授权 `worker/worker.js` 的任务/运行时按 §2 在 JSON not_found 兜底之前加入一行接线，然后执行 §3 协议与 deploy-verification.md §3 上线验证清单。
- 本任务交付为纯文档（本文件）：未触碰 build、wrangler.toml、workflows、functions 逻辑，`/indexnow-key.txt` 产物链路不受影响（无副作用验收的静态前提；线上结果以实测为准）。

## 5. 边界与诚实声明

- 本文件不声称任何本地 wrangler dev、curl、D1 写入、构建、部署、提交或合并已发生；§3 全部为接线落地后的执行协议，实测由确定性运行时 / repository CI 执行并记录。
- `worker/worker.js` 全文不在本任务可读快照中；§2 的接线位置（"JSON not_found 兜底之前"）承 diagnosis.md §4/§5 的行为反推，落地任务读取全文后以其真实路由形状为准，不必拘泥本文件的伪代码形态。
- 若 repository CI 含 deploy-verification.md §2 所述 preflight 的 POST 2xx 断言，则在接线合入前该 gate 会失败——属已知 blocker（§4），非本次文档改动引入的回退。
