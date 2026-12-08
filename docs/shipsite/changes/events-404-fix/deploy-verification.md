# events-404-fix — 部署流水线配置与上线验证清单

- 本轮任务：task_a1865b8b93014d03bd68「部署上线并验证正式站事件接口」（风险 medium）
- 变更：修复线上站点事件接口仍返回 404（chg_828c5039152149b69cd2）
- 前序任务：task_b19d9a6cd8af492eb224「部署集成」（chg_01802ca3974d425baabd）、task_ddecb31cd5d84b298462（worker 接线）、task_7a54129eee5a4966a4f0（根因诊断，见同目录 diagnosis.md）、task_17eac9b1c6d54e4abe8b（修复 notes，见同目录 notes.md）、task_9c4479f57c1942bc9fb2（QA 协议，见同目录 qa-evidence.md）
- 生产域名：https://tattooletter.site
- 本文档只描述流水线配置与验证清单及本轮部署验证协议与证据留档区，**不声称部署已完成**；线上实测与部署 SHA 由运行时 / repository CI / QA 任务执行并回填（§3.4 留档区）。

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

## 3.4 本轮部署验证（task_a1865b8b93014d03bd68）——协议与证据留档区

对应任务验收：「正式站 POST /api/_site/events 返回 2xx 且生产 D1 可查到写入行」「首页与 /indexnow-key.txt 线上正常（无回退）」「本文档更新含线上证据与部署 SHA」。

### 3.4.1 部署记录（由运行时 / 部署代理回填）

| 项目 | 值 |
|---|---|
| 部署 SHA（合并至 shipsite/change-chg-828c5039152149b69cd2 对应分支后的最终提交） | <!-- DEPLOY-SHA -->（待运行时回填） |
| 部署时间（UTC） | <!-- DEPLOY-TIME -->（待运行时回填） |
| 部署方式 | ShipSite 部署代理经 read-session job 使用仓库外 Cloudflare 凭据执行（凭据不进本仓库） |
| 部署域 | tattooletter.site 与 www.tattooletter.site（wrangler.toml zone routes）；workers.dev 预览域同时可达 |

### 3.4.2 线上实测命令与判定标准（执行者：运行时 / repository CI；Agent 不执行、不自报）

```bash
# ① 事件接口有效 POST → 2xx（对应任务验收「正式站 POST /api/_site/events 返回 2xx」）
curl -sS -i -X POST https://tattooletter.site/api/_site/events \
  -H 'Content-Type: application/json' \
  --data '{"name":"page_view","path":"/","session":"deploy-verify-a186","meta":{"source":"task_a1865b8b93014d03bd68"}}'
# 判定：HTTP 2xx，响应体 {"ok":true,"written":1}

# ② 生产 D1 落库复核 → 2xx 且 events 含 session="deploy-verify-a186" 的行
#    （对应任务验收「生产 D1 可查到写入行」；经接口 ?recent= 查询核验，表名 site_events）
curl -sS 'https://tattooletter.site/api/_site/events?recent=25'
# 判定：HTTP 2xx，events 数组中存在 name=page_view、session=deploy-verify-a186 的行

# ③ GET 健康检查（变更摘要中「GET 返回 {"error":"not_found"}」为修复前症状；修复后契约 GET → 2xx）
curl -sS -i https://tattooletter.site/api/_site/events
# 判定：HTTP 2xx，body 含 "ok":true

# ④ 首页回归 → 200（对应任务验收「首页正常打开，无回退」）
curl -sS -o /dev/null -w '%{http_code}' https://tattooletter.site/
# 判定：200

# ⑤ IndexNow 密钥文件回归 → 200（对应任务验收「/indexnow-key.txt 正常」）
curl -sS -i https://tattooletter.site/indexnow-key.txt
curl -sS https://tattooletter.site/indexnow-key.txt | grep -E '^[0-9a-f]{32}[[:space:]]*

# 判定：HTTP 200；body trim 后为 32 位 hex（基线 9f2c81d3e07b4a6c5de1b8a37f40c297，按设计公开非机密）

# ⑥ 浏览器真实 POST（可由 QA 脚本 build-evidence/events404-live-check.py 复跑替代）
#    python3 build-evidence/events404-live-check.py   # 覆盖 ①③④⑤ + 12 条核心页 + /sitemap.xml 全量回归
# 判定：RESULT PASS，stdout 为权威输出；回填 qa-evidence.md §4.2 LIVE-CHECK RESULTS 标记块
```

表名澄清：实现写入 **`site_events`**（functions/api/_site/events/index.js 顶部 `TABLE` 常量）；变更文本中的 "shipsite_events" 为表述笔误（notes.md §3 已澄清），按「不动其他功能」不改表名。

### 3.4.3 线上实测证据留档（由运行时 / repository CI 执行后回填，回填前保持占位）

<!-- LIVE DEPLOY VERIFICATION RESULTS BEGIN -->
（待运行时 / repository CI 执行 §3.4.2 协议后回填：逐条实测状态码与响应证据、部署 SHA、
RESULT PASS/FAIL 汇总；回填前本区保持占位，任何人工预填实测值都视为自报、无效。）
<!-- LIVE DEPLOY VERIFICATION RESULTS END -->

**RESULT: 待执行（待运行时 / repository CI 执行 §3.4.2 协议后回填）**

### 3.4.4 失败定位顺序（任一 FAIL 时，与 qa-evidence.md §5 一致）

1. ①/③ 返回 404 JSON `{"error":"not_found"}`：worker 接线未生效——需授权 `worker/worker.js` 的任务按 notes.md §2 / functions README §2 在 JSON not_found 兜底之前加一行挂载，随后重跑本协议。
2. ② 无命中行或 503 JSON：路由已在但 D1 不可用/写入失败——按 functions README §3 与 events-and-indexnow-qa/runbook.md §6.2 查 `DB` 绑定与 `site_events` 表（实现自愈建表）。
3. ⑤ 非 200 或内容不符：构建产物缺文件——确认部署版本含接线提交（package.json build 已显式复制 indexnow-key.txt）。
4. ④ 非 200：与 build-evidence/r138-acceptance.json 回归清单对比，仅回退修复，不夹带新改动。
5. 本地通过、正式站失败：按部署日志核对部署版本是否含接线提交（§3.4.1 SHA 与该提交 diff 可确认）。

## 4. 诚实边界

- 本任务（task_a1865b8b93014d03bd68）不执行、也不声称已完成任何部署、提交或合并；§3.4 的线上实测与部署 SHA 由运行时 / 部署代理 / repository CI 执行并回填。Agent 无命令执行与网络访问能力，§3.4.3 留档区在回填前为占位状态。
- 部署与线上验证由 ShipSite 部署代理经 read-session job 执行（凭据仓库外），repository CI（shipsite-check.yml）作为 required check 记录判定；本文件与脚本输出为其输入证据，不替代 CI 记录。
- `worker/worker.js` 与 `scripts/build.mjs` 全文不在本任务 Readable/Writable；其修复现状以上一轮已合并提交为准，preflight job（§2）是其进入构建产物的兜底校验——若本地 wrangler 下任一断言失败即阻断 gate，而不是等上线后再暴露 404。
- 若 tattooletter.site 的 NS 切换尚未完成（wrangler.toml R12 注释），可先在 workers.dev 预览域做 §3 同套验证，但最终 Acceptance 以 tattooletter.site 为准。
- 生产 D1 直查（远程库 CLI 查询）可选 runbook §3.2（`--remote`），不在本轮脚本断言范围；本协议经接口 `?recent=` 查询核验写入行，属等价验收证据。
