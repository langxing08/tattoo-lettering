# /api/_site/events — Worker 接线说明与本地 wrangler 验证

- 变更：修复线上事件接口与 IndexNow 密钥文件 404（chg_01802ca3974d425baabd）
- 任务：task_ddecb31cd5d84b298462「修复事件接口路由确保进入线上 Worker」
- 接口实现：同目录 index.js（契约字段、批量上限、自愈建表见其文件头注释）

## 1. 为什么需要接线（404 根因，与 docs/shipsite/changes/events-404-fix/diagnosis.md 一致）

本仓库线上形态是 **Cloudflare Workers（带静态资产）**，不是 Pages 项目：

- `wrangler.toml`：`main = "worker/worker.js"`、`routes = tattooletter.site/*`、`[assets] run_worker_first = true`、`not_found_handling = "404-page"`。
- 带 `main` 的 Workers 部署**不会自动挂载 `functions/` 目录**；`index.js` 里的 `onRequestGet/onRequestPost/onRequest` 是 Pages Functions 约定，Workers 形态下不被运行时读取。
- 线上 POST /api/_site/events 返回 404（而非 400/405/503 JSON），证明请求到达 Worker 后没有任何 `/api/_site/events` 分支，落到 ASSETS 回退返回 404 页。
- `index.js` 已同时导出 Workers 模块约定的 `default.fetch`，因此只需在 Worker 入口加一行挂载即可。

## 2. 必需的接线（worker/worker.js —— 不在本任务 Readable/Writable 范围）

> **第四轮更新（task_1d1a7b82e10141fa8aae）**：接线已由 `functions/api/_middleware.js` 落地——
> wrangler.toml 的 main 改指该文件，它在入口最前精确分流 `/api/_site/events`（先于任何静态
> 资源 fallback 与 `/api/**` JSON 兜底），其余全部请求逐字委托给既有 `worker/worker.js`
> （文件本身零改动）。本节方案降级为备选：日后若授权 worker/**，可将分流收编回 worker.js
> 并还原 main。

在 `worker/worker.js` 的 `fetch(request, env)` 内、任何 `env.ASSETS.fetch(...)` 回退之前加入：

```js
const url = new URL(request.url);
if (url.pathname === '/api/_site/events') {
  return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
}
```

要点：

- 动态 import 的相对路径以 `worker/` 在仓库根下一级为准（`../functions/...`）；wrangler 打包支持同项目模块的动态 import。
- `env` 必须透传，`env.DB`（D1）绑定按 `wrangler.toml` 生效；存储不可用时接口自身返回 503 JSON，不会抛未捕获异常。
- 分支只精确匹配 `/api/_site/events`，其余请求照旧走 Worker 原有分发与 ASSETS 回退，其他路由不受影响。
- 也可改为 `worker/worker.js` 顶部静态 `import siteEvents from '../functions/api/_site/events/index.js'` 后在分支里 `siteEvents.fetch(request, env)`，效果等价；最小 diff 采用上面的一行动态 import。

## 3. 本地验证（接线落地后；接线前本地同样 404，可用于复现问题）

前置：仓库根目录 `npm run dev`（即 `wrangler dev`，本地模式，默认 http://127.0.0.1:8787；D1 为本地模拟，`site_events` 表按实现自愈创建，无需远程库）。

1. 有效事件 → 2xx：

   ```bash
   curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events \
     -H 'Content-Type: application/json' \
     --data '{"name":"page_view","path":"/","session":"qa-local","meta":{"style":"gothic"}}'
   ```

   预期：HTTP 200，响应体 `{"ok":true,"written":1}`。

2. 批量 → 2xx：

   ```bash
   curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' \
     --data '{"events":[{"name":"copy_text","path":"/"},{"name":"download_png","path":"/"}]}'
   ```

   预期：HTTP 200，`{"ok":true,"written":2}`。

3. 无效请求 → 4xx（均不影响其他路由）：

   ```bash
   # 非法 name → 400
   curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' --data '{"name":"bad name!"}'
   # 非法 JSON → 400
   curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' --data '{oops'
   # 方法不允许 → 405
   curl -sS -i -X DELETE http://127.0.0.1:8787/api/_site/events
   ```

   预期：均为 4xx JSON（`{"ok":false,...}`）。

4. GET 健康检查 / QA 查询 → 2xx：

   ```bash
   curl -sS -i http://127.0.0.1:8787/api/_site/events
   curl -sS -i 'http://127.0.0.1:8787/api/_site/events?recent=5'
   ```

   预期：健康检查恒 2xx；`?recent=5` 返回上面写入的事件。

5. 其他路由不受影响：

   ```bash
   curl -sS -i http://127.0.0.1:8787/
   ```

   预期：首页 200 HTML（照旧经 Worker 原有分发与 ASSETS），静态资源无 4xx。

## 4. 边界与诚实声明

- `worker/worker.js` 既不在本任务 Readable 也不在 Writable（上一轮按规则申请该路径已被拒，本轮不再重复申请），第 2 节的一行接线需由授权该路径的后续任务落地；在接线合入并部署前，本地与线上 POST /api/_site/events 均会 404——这是路由接线缺口，不是 `index.js` 实现缺陷。
- `index.js` 本轮仅注释微调（指向本文件），处理逻辑未改：有效 POST → 2xx、无效 → 400、方法不允许 → 405、仅存储不可用 → 503 JSON。
- 生产验收沿用 docs/shipsite/changes/events-and-indexnow-qa/runbook.md §1/§2；线上实测由运行时与 repository CI 执行并记录，此处不自报。
