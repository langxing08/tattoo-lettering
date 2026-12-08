# events-404-fix — 部署流水线配置与上线验证清单

- 任务：task_b19d9a6cd8af492eb224「部署集成：确认修复进入正式站构建产物」
- 变更：修复线上事件接口与 IndexNow 密钥文件 404（chg_01802ca3974d425baabd）
- 关联：chg_fc1af59bc2734a85ba68（构建修复）、task_ddecb31cd5d84b298462（worker 接线）、task_7a54129eee5a4966a4f0（根因诊断，见同目录 diagnosis.md）
- 生产域名：https://tattooletter.site
- 本文档只描述流水线配置与验证清单，**不声称部署已完成**；线上实测由运行时 / repository CI / QA 任务执行并记录。

## 1. 修复进入构建产物的两个必要条件

1. **事件路由接线**：`worker/worker.js` 在任何 `env.ASSETS.fetch(...)` 回退之前挂载 `/api/_site/events`，import `functions/api/_site/events/index.js` 的 `default.fetch` 并透传 `env`（接线代码见 functions README §2）。Workers 形态不会自动挂载 `functions/`，未接线则该路径落到 404-page。
2. **密钥文件复制**：`npm run build`（scripts/build.mjs + package.json 追加复制步）将 `public/indexnow-key.txt` 复制为 `dist/indexnow-key.txt`；既有 `/^[0-9a-f]{32}\.txt$/` 的标准命名复制保留不动。

二者均应已随修复分支合并落地；CI preflight（§2）对其做兜底校验。

## 2. CI/部署流水线配置

- **部署形态**：Cloudflare Workers 带静态资产（wrangler.toml：`main = "worker/worker.js"`、`[assets] directory = "./dist"`、`run_worker_first = true`、`routes = tattooletter.site/*` 与 `www.tattooletter.site/*`）。部署由 ShipSite 部署代理经 `read-session` job 使用仓库外的 Cloudflare 凭据执行（凭据不进本仓库）；`.github/workflows/shipsite-check.yml` 本身从不部署、从不写本仓库。
- **新增预验证 gate**：shipsite-check.yml 新增 `preflight` job（与主 check 同批 workflow_dispatch 触发，`inputs.session == ''` 时运行，超时 10 分钟）：
   1. checkout 合并后源码 → `npm ci` → `npm run build`；
   2. 断言 `dist/indexnow-key.txt` 存在且内容 trim 后为 32 位 hex；
   3. 启动本地 `wrangler dev`（端口 8787，local 模式，无需 Cloudflare 凭据；D1/KV 按 wrangler.toml 本地模拟，`site_events` 表自愈建表，见 functions README §3），以首页 200 作为就绪信号；
   4. `curl -X POST http://127.0.0.1:8787/api/_site/events`（有效事件）断言 HTTP 2xx 且响应体含 `"ok":true`；
   5. `curl http://127.0.0.1:8787/indexnow-key.txt` 断言 HTTP 200 且内容为 32 位 hex；
   6. `curl http://127.0.0.1:8787/` 断言首页 200（确认接线不影响其他路由）。

  任一步失败 → workflow 失败 → version 不能通过 gate（repository CI check 记录为失败）。
- **主 check job（构建 + QA）保持不动**；本任务未改动 wrangler.toml、worker/worker.js、scripts/*、functions/*。

## 3. 上线验证清单（合并部署后逐项执行并记录结果）

### 3.1 密钥文件 —— 对应 Acceptance「https://tattooletter.site/indexnow-key.txt 返回 200 且内容为可用密钥」

```bash
curl -sS -i https://tattooletter.site/indexnow-key.txt
curl -sS https://tattooletter.site/indexnow-key.txt | grep -E '^[0-9a-f]{32}[[:space:]]*$'
```

通过标准：HTTP 200；body trim 后为 32 位十六进制 IndexNow 密钥（内容以仓库 `public/indexnow-key.txt` 为准，基线 9f2c81d3e07b4a6c5de1b8a37f40c297 见 diagnosis.md §3.1，按设计公开非机密）；`/<key>.txt` 标准命名路径可另抽验。

### 3.2 事件接口 —— 对应 Acceptance「浏览器实测 POST /api/_site/events 提交有效事件返回 2xx」

浏览器实测（必须，不可仅 curl）：

- 打开 https://tattooletter.site/ ，触发任一埋点事件（page_view / copy_text 等）；
- DevTools Network 确认 `POST /api/_site/events` 状态为 2xx，响应体形如 `{"ok":true,"written":N}`。

服务端复核：

```bash
curl -sS -i -X POST https://tattooletter.site/api/_site/events \
  -H 'Content-Type: application/json' \
  --data '{"name":"page_view","path":"/","session":"deploy-verify","meta":{"source":"deploy-verification"}}'
# 通过标准：HTTP 2xx，body {"ok":true,"written":1}
curl -sS 'https://tattooletter.site/api/_site/events?recent=3'
# QA 查询：确认上面写入的事件已落库
```

契约边界抽验（不影响通过判定，用于确认其他行为未回退）：非法 name / 非法 JSON → 400 JSON；DELETE → 405 JSON。

### 3.3 页面回归 —— 对应 Acceptance「首页及现有页面正常打开，QA 全部通过」

- `GET /` 返回 200 HTML；现有主要页面与静态资源无新增 4xx/5xx；
- shipsite-check 构建检查（含 QA）全绿；
- §2 preflight job 全绿（合并后构建产物含 indexnow-key.txt 与 events 路由的 CI 证据）。

## 4. 诚实边界

- 本任务不执行、也不声称已完成任何部署、提交或合并；§3 的线上实测由运行时 / repository CI / QA 任务执行并记录。
- `worker/worker.js` 与 `scripts/build.mjs` 全文不在本任务 Readable/Writable；其修复现状以上一轮已合并提交为准，preflight job 是其进入构建产物的兜底校验——若本地 wrangler 下任一断言失败即阻断 gate，而不是等上线后再暴露 404。
- 若 tattooletter.site 的 NS 切换尚未完成（wrangler.toml R12 注释），可先在 workers.dev 预览域做 §3 同套验证，但最终 Acceptance 以 tattooletter.site 为准。
