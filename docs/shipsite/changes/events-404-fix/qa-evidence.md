# QA 验收证据 — 事件端点修复验证与回归检查（events-404-fix）

- 任务：task_9c4479f57c1942bc9fb2「QA 验证事件端点与回归检查」（Houyi 后羿 run #1，风险 low）
- 变更：修复线上站点事件接口仍返回 404（chg_828c5039152149b69cd2）
- 验证基线：c609104b1456（含「修复事件接口路由并本地验证 D1 写入」任务分支集成；§2 静态证据逐项核对该快照）
- 生产域名：https://tattooletter.site
- 本地/预览验证脚本：build-evidence/events404-qa.py（仅标准库 urllib；默认 http://127.0.0.1:8787，参数/env 可切预览域）
- 生产实测脚本：build-evidence/events404-live-check.py（上一任务协议，保留不变，供上线后复跑）

## 0. 证据口径（先读）

- 本文件由 QA Agent 在只读快照上产出，无命令执行与网络访问能力；实测（HTTP 状态码、响应体、D1 写入）由确定性运行时 / repository CI 执行脚本后记录，Agent 不得自报。回填前 §4 两块标记区保持占位、§1「实际结果」保持「—」、状态「待执行」。
- 脚本执行成功时自动把逐条实测写入对应 §4 标记块；回填失败时 stdout 即权威输出，由运行时记录。
- 通过判据：脚本退出码 0、每条检查 PASS、`RESULT PASS (n/n checks passed)`、`RESULT_JSON` 中 `failures == []`，且 §4.1 回填块含有效 POST 2xx 与 D1 写入（recent 命中本次事件行）证据、无「失败」行。

## 1. 任务验收 → 断言映射

| # | 任务/变更验收 | 脚本断言（events404-qa.py） | 判定口径 | 实际结果 | 状态 |
|---|---|---|---|---|---|
| A1 | POST /api/_site/events 提交有效事件返回 2xx（变更验收） | `POST /api/_site/events`（name=page_view, path=/, session=qa-evt-<run>, meta.source=events404-qa） | HTTP 2xx 且 `{"ok":true,"written":1}`；404 `{"error":"not_found"}` = 接线未生效见 §5.1；5xx 见 §5.2 | — | 待执行 |
| A2 | 事件写入 D1（变更验收「事件写入 D1」/任务验收「D1 写入证据」） | `GET /api/_site/events?recent=25` | HTTP 2xx 且 events 数组含本次 `session=qa-evt-<run>`、`name=page_view` 事件行 | — | 待执行 |
| A3 | 无效负载返回 4xx | 非法 name → 400；非法 JSON → 400；DELETE → 405（契约边界） | 均为 4xx JSON `{"ok":false,…}` | — | 待执行 |
| A4 | GET 行为按修复后契约 | `GET /api/_site/events` | 修复后契约（index.js）无参 GET → 2xx 健康 JSON；任务文本「GET 返回 not_found JSON」系修复前症状引用（§1.1），实测仍 404 not_found 判 FAIL | — | 待执行 |
| A5 | 回归：/indexnow-key.txt 200、首页可访问 | `GET /indexnow-key.txt`（=基线密钥）+ `GET /` + 12 条核心页 + /sitemap.xml 全量本域 `<loc>` | 每条 HTTP 200，逐行记录于 §4.1 | — | 待执行 |
| A6 | QA 全部通过 | 汇总行 | `RESULT PASS` 且 failures 为空数组 | — | 待执行 |

### 1.1 关于「GET 返回 not_found JSON」的口径说明

任务描述中的「GET 返回 not_found JSON」与变更摘要「浏览器真实 POST 与直接 GET 均确认，GET 返回 {"error":"not_found"}」逐字一致，是**修复前 bug 症状**的引用：修复前 Worker 对 /api/_site/events 无分支，GET/POST 同落 JSON not_found 兜底（diagnosis.md §1）。修复接线在 Worker 内同一分支同时处理 GET/POST（functions README §2），接线生效后 GET 必然不再 404——若把「GET not_found」按字面写成通过条件，将与同句「POST 有效事件返回 2xx」及 index.js 修复后契约直接矛盾。故本任务按修复后契约断言（A4：GET → 2xx）；GET 实测 404 not_found 即接线未生效 → FAIL，并按 §5.1 给出精确定位。

## 2. 仓库级静态证据（基线 c609104b1456 快照核对）

| 证据项 | 快照中的事实 | 支撑 |
|---|---|---|
| 事件接口契约 | functions/api/_site/events/index.js：POST 校验后写 D1 表 `site_events`（有效→`{"ok":true,"written":N}`，无效→400，方法不允许→405，仅存储不可用→503 JSON）；GET 无参→2xx 健康 JSON；GET ?recent=N(1..100)→最近事件查询；表不存在自愈建表；同时导出 onRequestGet/onRequestPost 与 Workers 模块 `default.fetch` | A1–A4 判定基准 |
| 接线前提 | functions/api/_site/events/README.md §2 与同目录 notes.md §2/§4：Workers 带 `main` 不自动挂载 `functions/`，需 worker/worker.js 在 JSON not_found 兜底之前显式挂载 `/api/_site/events`；worker/ 不在本任务 Readable/Writable，接线是否已随修复分支落地以 A1/A4 实测为最终判据 | 失败定位 §5.1 |
| IndexNow 密钥 | public/indexnow-key.txt = `9f2c81d3e07b4a6c5de1b8a37f40c297`（32 位 hex，按设计公开非机密）；package.json `build` 末段显式 `copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')` | A5 内容基准 |
| 运行环境 | wrangler.toml：`main = "worker/worker.js"`、routes `tattooletter.site/*` 与 `www.*`、`run_worker_first = true`、`[assets] directory ./dist`、D1 binding `DB`、KV `RATELIMIT`；package.json `dev` = `wrangler dev`（本地 D1 模拟、site_events 自愈建表） | 本地/预览执行环境 |
| 页面回归基准 | build-evidence/r138-acceptance.json regression：首页 + 12 页此前全部 200（脚本核心清单来源）；其余现有页面经 /sitemap.xml 全量核对 | A5 清单 |

## 3. 执行协议

```bash
# 仓库根目录（回填相对路径依赖 CWD=仓库根）
npm run build        # 确保 dist 含 indexnow-key.txt 与全部页面
npm run dev          # wrangler dev 本地模式，http://127.0.0.1:8787
python3 build-evidence/events404-qa.py
# 可选：预览域复跑（与线上同一 Worker 产物）
# python3 build-evidence/events404-qa.py https://tattoo-lettering-app.dennis-donght.workers.dev
```

脚本断言（编号与输出一致）：
1. `GET /indexnow-key.txt` → 200 且 body trim = 基线密钥；
2. `GET /` → 200；
3. `GET /api/_site/events` → 2xx 健康 JSON（404 not_found 即接线未生效 → FAIL）；
4. `POST /api/_site/events` → 2xx `{"ok":true,"written":1}`；
5. `GET /api/_site/events?recent=25` → 2xx 且含断言 4 写入的事件行（D1 写入证据）；
6. `POST` 非法 name → 400；7. `POST` 非法 JSON → 400；8. `DELETE` → 405（契约边界，4xx JSON）；
9. 12 条核心页逐条 GET → 200；
10. `GET /sitemap.xml` → 200，并对其全部本域 `<loc>` 路径逐条 GET → 200。

机器可读汇总：stdout 末段 `RESULT_JSON {...}`（含 result、passed/checks、failures、逐条 detail 与本次 session 标记），供运行时记录与 §4.1 回填。

## 4. 实测结果回填区（由脚本执行时自动写入）

### 4.1 本地/预览 QA（build-evidence/events404-qa.py）

<!-- QA RESULTS BEGIN -->
（待运行时 / CI 执行 build-evidence/events404-qa.py 后自动回填：
逐条实测状态码与响应证据、PASS/FAIL、`RESULT PASS/FAIL (n/n)` 汇总；
回填前本区保持占位，任何人工预填实测值都视为自报、无效。）
<!-- QA RESULTS END -->

### 4.2 生产实测（build-evidence/events404-live-check.py，上线后复跑）

<!-- LIVE-CHECK RESULTS BEGIN -->
（待上线后由运行时 / CI 复跑 build-evidence/events404-live-check.py 回填；
覆盖变更摘要中的生产断言（key 200 / GET 健康 2xx / POST 2xx / 页面回归），
回填前本区保持占位。）
<!-- LIVE-CHECK RESULTS END -->

## 5. 失败定位顺序（任一 FAIL 时）

1. 断言 3/4 返回 404 JSON `{"error":"not_found"}`：worker 接线未生效（notes.md §4 既有 blocker 未解除）——需授权 `worker/worker.js` 的任务按 notes.md §2 / functions README §2 在 JSON not_found 兜底之前加一行挂载，随后重跑本脚本。
2. 断言 5 无命中行或 503 JSON：路由已在但 D1 不可用/写入失败——按 functions README §3 与 events-and-indexnow-qa/runbook.md §6.2 查 `DB` 绑定与 `site_events` 表（实现自愈建表）。
3. `GET /indexnow-key.txt` 非 200 或内容不符：构建产物缺文件——先 `npm run build` 再重跑（package.json build 已显式复制）。
4. 页面非 200：与 build-evidence/r138-acceptance.json 回归清单对比该页资源，仅回退修复，不夹带新改动；修复后重跑本脚本。
5. 本地通过、预览域失败：预览域与生产为同一 Worker 产物，按部署日志核对部署版本是否含接线提交。

## 6. 边界与诚实声明

- worker/worker.js 与 scripts/build.mjs 全文不在本任务可读快照中；接线是否已落地以断言 3/4 实测为唯一权威判据，静态推断不替代实测。
- 写入表名澄清：实现写入 **`site_events`**（index.js 顶部 `TABLE` 常量）；变更文本中的 "shipsite_events" 为表述笔误（notes.md §3 已澄清），按「不动其他功能」不改表名；断言 5 经接口 `?recent=` 查询核验本地 D1 写入，远程库直查可选 runbook §3.2（`--remote`），不在本脚本断言范围。
- 本任务交付为脚本与本文件，不触碰 functions/、wrangler.toml、package.json 逻辑；未执行、也未声称任何构建、部署、提交或合并已完成。
- 生产站变更验收（浏览器真实 POST 2xx + D1 写入）由上线后的 §4.2 生产实测与 deploy-verification.md §3 协议覆盖；本文件 §4.1 覆盖本地/预览确定性验证，二者共同构成 QA 证据。
- repository CI check 结果为权威判定；本文件与脚本输出均为其输入证据，不替代 CI 记录。
