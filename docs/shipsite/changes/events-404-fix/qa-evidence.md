# QA 验收证据 — 正式站两接口可达且页面正常（events-404-fix）

- 任务：task_dde83f9cc6b94f3a8551「QA 验证：正式站两接口可达且页面正常」（Houyi 后羿 run #1，风险 low）
- 变更：修复线上事件接口与 IndexNow 密钥文件 404（chg_01802ca3974d425baabd，含构建修复 chg_fc1af59bc2734a85ba68）
- 验证基线：5b9014afbeb3a6abcae8b9723ec4bf8fd0c4dc79（§2 静态证据逐项核对该快照）
- 生产域名：https://tattooletter.site
- 验证脚本：build-evidence/events404-live-check.py（参照 build-evidence/r11111-live-check.py 模式，仅标准库 urllib，GET 非 HEAD）

## 0. 证据口径（先读）

- 本文件由 QA Agent 在只读快照上产出，无命令执行与网络访问能力；生产实测（HTTP 状态码、响应体）由确定性运行时 / repository CI 执行验证脚本后记录，Agent 不得自报。回填前 §1「实际结果」保持「—」、状态「待执行」。
- 脚本执行成功时会自动把逐条实测（状态码 / 响应证据 / PASS-FAIL / 汇总）写入 §4 标记块之间；回填失败时 stdout 即权威输出，由运行时记录。
- 通过判据：脚本退出码 0、每条检查 PASS、`RESULT PASS (n/n checks passed)`、`RESULT_JSON` 中 `failures == []`，且 §4 回填块内无「失败」行。

## 1. 任务验收 → 断言映射

| # | 任务验收 | 脚本断言 | 判定口径 | 实际结果 | 状态 |
|---|---|---|---|---|---|
| A1 | qa-evidence.md 含两接口的实测状态码与响应证据 | §4 回填块（脚本执行时自动写入） | events GET/POST 各有一条含状态码与响应体证据的实测行 | — | 待执行 |
| A2 | /indexnow-key.txt 200 且内容为可用密钥 | `GET /indexnow-key.txt` | HTTP 200 且 body trim 后 = 基线密钥 `9f2c81d3e07b4a6c5de1b8a37f40c297` | — | 待执行 |
| A3 | POST /api/_site/events 有效事件 2xx | `POST /api/_site/events`（契约最小有效事件） | HTTP 2xx，响应体 `{"ok":true,"written":1}`；4xx 视为契约不符需核对，5xx 进 §5 定位 | — | 待执行 |
| A4 | 首页及现有页面正常打开（200 抽查） | `GET /` + 12 条核心页 + `/sitemap.xml` 全量本域 `<loc>` | 每条 HTTP 200，逐行记录于 §4 | — | 待执行 |
| A5 | 所有断言通过，无失败项 | 汇总行 | `RESULT PASS` 且 failures 为空数组 | — | 待执行 |

## 2. 仓库级静态证据（基线 5b9014afbeb3 快照核对）

| 证据项 | 快照中的事实 | 支撑 |
|---|---|---|
| 事件接口实现 | functions/api/_site/events/index.js：POST 校验后写 D1 `site_events`（有效→`{"ok":true,"written":N}`，无效→400，方法不允许→405，仅存储不可用→503 JSON）；同时导出 onRequestGet/onRequestPost 与 Workers 模块 `default.fetch` | A3 判定基准 |
| 接线缺口记录 | functions/api/_site/events/README.md 与同目录 diagnosis.md：Workers 带 `main` 不自动挂载 `functions/`，需 worker/worker.js 显式挂载 `/api/_site/events`；worker/ 不在本任务可读范围，接线是否生效以 A3 线上实测为最终判据 | A3 失败定位 |
| IndexNow 密钥源 | public/indexnow-key.txt = `9f2c81d3e07b4a6c5de1b8a37f40c297`（32 位十六进制，按设计公开，非机密） | A2 内容基准 |
| 密钥进构建产物 | package.json `build` 末段显式 `copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')` | A2 产物链路 |
| Worker 路由与绑定 | wrangler.toml：`main = "worker/worker.js"`、routes `tattooletter.site/*` 与 `www.*`、`run_worker_first = true`、`[assets] directory ./dist`、D1 binding `DB` | A1–A5 运行环境 |
| 页面回归基准 | build-evidence/r138-acceptance.json regression：首页 + 12 页此前全部 200（脚本核心清单来源）；其余现有页面经 `/sitemap.xml` 全量核对 | A4 清单 |

## 3. 执行协议

```bash
# 在仓库根目录运行（回填相对路径依赖 CWD=仓库根）
python3 build-evidence/events404-live-check.py
```

脚本断言（编号与输出一致）：
1. `GET /indexnow-key.txt` → 200 且内容等于基线密钥；
2. `GET /api/_site/events` → 2xx（健康检查；404=未接线、503 JSON=存储不可用但路由已在，与 POST 结果分开判读）；
3. `POST /api/_site/events` → 2xx（payload 字段：`name="page_view"`、`path="/"`、`session="qa-events404"`、`meta={"source":"events404-live-check"}`）；
4. `GET /` → 200；
5. 12 条核心页逐条 GET → 200；
6. `GET /sitemap.xml` → 200，并对其全部本域 `<loc>` 逐条 GET → 200。

机器可读汇总：stdout 末行 `RESULT_JSON {...}`（含 `result`、`passed/checks`、`failures`、逐条 `detail`），供运行时记录与 §4 回填。

## 4. 实测结果回填区（由脚本执行时自动写入）

<!-- LIVE-CHECK RESULTS BEGIN -->
（待运行时 / CI 执行 build-evidence/events404-live-check.py 后自动回填：
逐条实测状态码与响应证据、PASS/FAIL、`RESULT PASS/FAIL (n/n)` 汇总；
回填前本区保持占位，任何人工预填实测值都视为自报、无效。）
<!-- LIVE-CHECK RESULTS END -->

## 5. 失败定位顺序（任一 FAIL 时）

1. `POST /api/_site/events` 404：worker 接线未生效 —— 按 events-and-indexnow-qa/runbook.md §6 与 functions/api/_site/events/README.md §2 核对 worker/worker.js 分支（worker/ 不在本任务范围，修复需授权该路径的任务落地）。
2. `GET /indexnow-key.txt` 404：构建产物缺文件 —— 按 runbook §6.3 核对 dist/ 是否含 indexnow-key.txt（package.json build 已显式复制；若 CI 构建日志无该复制，优先查构建链）。
3. events 503 JSON：路由已在但 D1 存储不可用（非 404 问题），按 runbook §6.2 查 D1 绑定与 `site_events` 表（接口带自愈建表）。
4. 页面非 200：与 build-evidence/r138-acceptance.json 回归清单对比该页资源，仅回退修复，不夹带新改动；修复后重跑本脚本。

## 6. 边界与诚实声明

- worker/worker.js 与 scripts/build.mjs 全文不在本任务可读快照中；接线与复制是否真正生效以 A2/A3 线上实测为唯一权威判据，静态推断不替代实测。
- POST 写入的是匿名使用事件（page_view），非 PII；D1 落库核验可选 runbook §3.2（`--remote`），不在本脚本断言范围；真实浏览器动作观测沿用 runbook §3.1，本脚本覆盖 API 契约级断言。
- repository CI check 结果为权威判定；本文件与脚本输出均为其输入证据，不替代 CI 记录。
