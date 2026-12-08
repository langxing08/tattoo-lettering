# 发布后验证（r4）— events-404-fix 部署后正式站实测

- 变更：事件接口第四轮：修复 Worker 路由让 /api/_site/events 真正命中（chg_c7a7b0c66f7c492aa582）
- 任务：task_567ffbe48c574f17911e「验证预览与正式站事件接口及静态路径」
- 仓库基线快照：a8c1b024c923（含第四轮修复：wrangler.toml `main = "functions/api/_middleware.js"`）
- 证据文件：build-evidence/events404-r4-result.json（脚本运行时生成/合并，runs.live；非手工编造）
- 预览阶段证据：docs/shipsite/changes/events-404-fix/qa-evidence-r4.md §4.1（合并/部署前先行实测）

## 1. 背景

前三轮定位链：r2 确认 Worker 路由表未接线（diagnosis.md）；r3 确认部署通道缺失、线上跑旧版（diagnosis-r3.md，后已建立真实部署通道）；r4 确认 chg_c7f68644762846b4b984 上线后预览与正式站同现 404 `{"error":"not_found"}`——worker/worker.js 内的 `"/api/_site/events"` 仅为无效文本，请求落入其 `/api/**` JSON 兜底（diagnosis-r4.md）。本轮修复（chg_c7a7b0c66f7c492aa582）不改 worker/worker.js：wrangler.toml main 改指 functions/api/_middleware.js，在入口最前精确分流 `/api/_site/events`（挂载 functions/api/_site/events/index.js 的 `default.fetch`，`env` 透传，先于任何静态资源 fallback 与 `/api/**` JSON 兜底），其余全部请求逐字委托既有 worker/worker.js。

## 2. 验证方法（确定性脚本，可复跑）

```bash
# 预览阶段（合并/部署前）：
python3 build-evidence/events404-r4-verify.py https://<preview-host> --phase preview
# 正式阶段（合并部署后；本文件验收对象）：
python3 build-evidence/events404-r4-verify.py https://tattooletter.site --phase live
```

脚本对目标站逐条实测（两阶段同套断言）：

1. GET `/indexnow-key.txt` → 200 且 body trim = 基线密钥
2. GET `/` → 200 且 HTML 关键内容存在（`<html`、`</html>`、tattoo 字样）
3. GET `/api/_site/events` → 2xx 健康 JSON（诊断；404 `{"error":"not_found"}` = 分流仍未生效）
4. POST `/api/_site/events` 有效事件（本次运行唯一 session 标记）→ 2xx 且 `{"ok":true,"written":1}`
5. GET `/api/_site/events?recent=50` → 命中本次 session 行，显式记录 D1 `id`/`ts`/`created_at`（写入确认，非仅 2xx）
6. POST 非法 name → 400；7. POST 非法 JSON → 400；8. DELETE → 405（契约边界）
9. 12 条核心页 → 200（静态路径回归）
10. GET `/sitemap.xml` → 200，全量本域 `<loc>` 逐条 → 200（其余静态路径回归）

输出：stdout 逐条 PASS/FAIL 与 RESULT（权威）；全量证据（时间戳 + 响应摘要 + 部署标识 + d1_written）合并写入
build-evidence/events404-r4-result.json（runs.live）；结论回填本文件 §4 标记块（尽力而为）。

## 3. 部署标识

- 部署 SHA：HTTP 无法直接读取 Workers 部署版本；脚本运行时尽力执行 `git rev-parse HEAD` 取执行环境仓库 SHA，写入 result JSON 的 `deploy.sha` 并随结论回填 §4；正式 tag 以发布记录为准。
- 验收对象：合并 chg_c7a7b0c66f7c492aa582 后的新部署产物（预览 Worker 与正式域为同一 Worker 产物）；预览阶段（qa-evidence-r4.md）通过是合并前提，但不以预览结果代替正式站实测。

## 4. 验证结论（脚本运行后回填；未执行前本报告不声称通过）

<!-- DEPLOY-VERIFICATION R4 BEGIN -->
（待执行：python3 build-evidence/events404-r4-verify.py https://tattooletter.site --phase live；
运行后本块回填逐条实测、D1 写入行 id/ts/created_at 与 RESULT。）
<!-- DEPLOY-VERIFICATION R4 END -->

## 5. 判定与诚实声明

- 判定以线上实测为准：全部断言通过 → PASS；任一失败（含事件接口 404 JSON `not_found`、D1 写入未命中、key/首页/核心页回退）→ **未通过（FAIL）**，本文件标记块与 result JSON 均如实标注，不以「构建/合并通过」代替线上实测。
- 失败定位：404 `{"error":"not_found"}` → 分流未生效（核对部署版本 wrangler.toml main 与 functions/api/_middleware.js 源码）；503 → D1 绑定/表（site_events 自愈建表）；key 非 200 → 构建产物缺文件（先 npm run build）。
- 本任务不改页面与文案、不改 wrangler.toml / functions / worker 逻辑；首页、核心页、`/indexnow-key.txt`、`/sitemap.xml` 仅作回归断言。
- 本文件标记块与 result JSON 由脚本在部署后运行时写入/回填；任务输出不含任何手工编造的实测数值。
- 若 tattooletter.site 域名解析仍有变数（NS 切换），workers.dev 预览域先行验证不构成正式验收；正式验收以 tattooletter.site 实测为准。
