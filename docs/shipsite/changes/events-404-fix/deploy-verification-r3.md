# 发布后验证（r3）— events-404-fix 部署后线上实测

- 变更：chg_7e178d7fe47b4d4b9e10「正式站事件接口上线后仍 404：让 Worker 真正带上 /api/_site/events」
- 任务：task_c6d391ed20e24892a0e7「发布后线上实测验证事件接口可写与站点健康」
- 仓库基线快照：9198f6feef49（本文件与 build-evidence/events404-live-check.py 扩展由该任务产出）
- 证据文件：build-evidence/events404-postdeploy-r3.json（脚本运行时生成，非手工编造）

## 1. 背景

前两轮修复合并上线（当时线上 tag `c9ef2f0ffc8`，对话记录 15:38 生效）后，正式站浏览器多次实测（至 15:50）仍：
POST/GET `/api/_site/events` 与 `/api/health` 均返回 404 `{"error":"not_found"}`；页面 HTML 中无任何
`/api` 引用；`/indexnow-key.txt` 200、首页正常。怀疑正式 Worker 未随合并真正重新部署，或路由表未含
`/api/*`。本轮仓库侧部署配置已补齐（见 `wrangler.toml`）：

- 路由显式列出 `tattooletter.site/api/*` 与 `www.tattooletter.site/api/*`（同指本 Worker），
  防止站点级 pattern 被误收窄时 API 掉出 Worker；
- `[assets] run_worker_first = true`：API 请求先进 Worker，不被静态资产层直接回退成 404 页；
- D1 绑定 `binding = "DB"`（database `tattoo-lettering-db`）；
- Worker 入口对 `/api/_site/events` 的接线代码与本地 wrangler dev 验证步骤见
  `functions/api/_site/events/README.md`。

## 2. 验证方法（确定性脚本，可复跑）

```bash
python3 build-evidence/events404-live-check.py
```

脚本仅用标准库 urllib（GET 非 HEAD），对 https://tattooletter.site 逐条实测：

1. POST `/api/_site/events` 有效事件（本次运行唯一 session 标记）→ 2xx 且 `{"ok":true,"written":1}`
2. GET `/api/_site/events?recent=50` → events 命中本次 session 标记行（= D1 写入确认，非仅 2xx）
3. GET `/api/_site/events` → 2xx 健康 JSON（诊断；404 = 接线仍未生效）
4. GET `/api/health` → 200
5. GET `/indexnow-key.txt` → 200 且等于基线密钥
6. GET `/` → 200 且关键内容存在（`<html`、`</html>`、tattoo 字样）
7. 12 条核心页 + `/sitemap.xml` 全量本域 `<loc>` 逐条 → 200（现有页面回归）

输出：stdout 逐条 PASS/FAIL 与 RESULT（权威）；全量证据（时间戳 + 响应摘要 + 部署标识）写入
`build-evidence/events404-postdeploy-r3.json`；结论回填本文件 §4 标记块（尽力而为）。

## 3. 部署标识

- 前一轮线上 tag：`c9ef2f0ffc8`（对话记录：15:38 生效）；本轮验证对象是其后的重新部署产物
  （本次合并上线触发），不再以 c9ef2f0ffc8 的行为为验收对象。
- 部署 SHA：HTTP 响应无法直接读取 Workers 部署版本；脚本运行时会尽力执行 `git rev-parse HEAD`
  取执行环境仓库 SHA，写入 JSON 的 `deploy.sha` 并随结论回填 §4；正式 tag 以发布记录为准。

## 4. 验证结论（脚本运行后回填；未执行前本报告不声称通过）

<!-- DEPLOY-VERIFICATION R3 BEGIN -->
（待执行：python3 build-evidence/events404-live-check.py；运行后本块回填逐条实测与 RESULT）
<!-- DEPLOY-VERIFICATION R3 END -->

## 5. 判定与诚实声明

- 判定以线上实测为准：全部断言通过 → PASS；任一失败（含事件接口或 `/api/health` 仍 404、D1 写入
  未命中）→ **未通过（FAIL）**，本文件标记块与 JSON 均如实标注，不以「构建/合并通过」代替线上实测。
- 本任务不改页面与文案；首页、核心页、`/indexnow-key.txt`、`/sitemap.xml` 仅作回归断言。
- 本文件标记块与 JSON 由脚本在部署后运行时写入/回填；任务输出不含任何手工编造的实测数值。
