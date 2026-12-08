# QA 验证证据（r4）— 预览与正式站事件接口及静态路径实测协议

- 任务：task_567ffbe48c574f17911e「验证预览与正式站事件接口及静态路径」（Houyi 后羿，风险 low）
- 变更：事件接口第四轮：修复 Worker 路由让 /api/_site/events 真正命中（chg_c7a7b0c66f7c492aa582）
- 验证基线：a8c1b024c923（含第四轮修复：wrangler.toml `main = "functions/api/_middleware.js"`，入口最前精确分流 /api/_site/events）
- 生产域名：https://tattooletter.site；预览 Worker：平台 preview 域 / workers.dev（wrangler.toml `workers_dev = true`、`preview_urls = true`，实际 URL 以运行时给出的预览部署为准，经脚本第一参数或 `EVENTS_R4_BASE` 传入）
- 第四轮验证脚本：build-evidence/events404-r4-verify.py（本任务新增；基于 events404-qa.py 与 events404-live-check.py 扩展，preview/live 两阶段同套断言）
- 机器可读结果：build-evidence/events404-r4-result.json（脚本运行时生成/合并：runs.preview 与 runs.live）
- 前序：同目录 diagnosis-r4.md（第四轮根因：worker.js 内 "/api/_site/events" 仅为无效文本）、qa-evidence.md（r1 协议）、deploy-verification-r3.md（r3 线上实测协议）

## 0. 证据口径（先读）

- 本文件由 QA Agent 在只读快照上产出，无命令执行与网络访问能力；全部实测（HTTP 状态码、响应体、D1 写入行 id/ts/created_at）由确定性运行时 / repository CI 执行 build-evidence/events404-r4-verify.py 后记录并自动回填 §4.1，Agent 不自报。回填前 §4.1 保持占位，任何人工预填实测值视为无效。
- 回填失败时脚本 stdout 为权威输出（逐条 PASS/FAIL 与 `RESULT PASS/FAIL (n/n)` 汇总）。
- 预览阶段通过判据：退出码 0、RESULT PASS、failures 为空数组，且 §4.1 回填块含有效 POST 2xx、D1 写入证据（显式 id/ts/created_at）、`/indexnow-key.txt` 200、首页 200，无「失败」行。
- 正式站阶段（A2）在合并部署后执行，结论回填 deploy-verification-r4.md 标记块；两阶段运行记录均汇总于 build-evidence/events404-r4-result.json。

## 1. 任务验收 → 断言映射

| # | 任务/变更验收 | 脚本断言（events404-r4-verify.py） | 判定口径 | 实际结果 | 状态 |
|---|---|---|---|---|---|
| A1 | 预览 Worker POST /api/_site/events 实测 2xx 且 D1 写入证据（记录 ID/时间戳）入档 | preview 阶段断言 4（POST → 2xx `{"ok":true,"written":1}`，唯一 session 标记）+ 断言 5（GET ?recent=50 命中本次行，显式记录 id/ts/created_at 入回填块与 result JSON） | HTTP 2xx；命中行含 id 与时间戳 | — | 待执行 |
| A2 | 正式站 POST /api/_site/events 实测 2xx 入档 | live 阶段断言 4 + 断言 5（合并部署后执行） | HTTP 2xx；404 `{"error":"not_found"}` = 分流仍未生效 → FAIL | — | 待执行 |
| A3 | /indexnow-key.txt 与首页实测 200 入档 | 两阶段断言 1（key 200 且 = 基线密钥）+ 断言 2（首页 200 且 HTML 关键内容） | 均 200 | — | 待执行 |
| A4 | 静态路径回归（任务标题「静态路径」） | 断言 9（12 条核心页逐条 200）+ 断言 10（/sitemap.xml 200 及全部本域 `<loc>` 逐条 200） | 均 200，无新增 4xx/5xx | — | 待执行 |
| A5 | 事件接口契约边界不回退（诊断项） | 断言 3（GET 健康 2xx）+ 断言 6/7/8（非法 name → 400、非法 JSON → 400、DELETE → 405） | 与 functions/api/_site/events/index.js 契约一致 | — | 待执行 |

## 2. 仓库级静态证据（基线 a8c1b024c923 快照核对）

| 证据项 | 快照中的事实 | 支撑 |
|---|---|---|
| 第四轮修复接线 | wrangler.toml `main = "functions/api/_middleware.js"`（注释自述：入口最前精确分流 /api/_site/events——先于任何静态资源 fallback 与 /api/** JSON 兜底；其余全部请求逐字委托既有 worker/worker.js，worker.js 文件零改动）；functions/api/_site/events/README.md「第四轮更新」同口径 | A1/A2 判定基准 |
| 事件接口实现 | functions/api/_site/events/index.js 本轮未改：GET 无参 → 2xx 健康 JSON；GET ?recent=N → 最近事件；POST 校验后写 D1 表 site_events（有效 → `{"ok":true,"written":N}`，无效 → 400，方法不允许 → 405，仅存储不可用 → 503 JSON）；导出 Workers 模块 `default.fetch` 供入口挂载 | A1/A2/A5 判定基准 |
| 资产层配置 | wrangler.toml `[assets] run_worker_first = true`、`directory = "./dist"`、`not_found_handling = "404-page"`（diagnosis-r4 §2.2：资产层不会在 Worker 前截胡 /api/*；落入资产回退的 404 是 HTML，而修复前症状是 JSON） | A1/A2 失败定位 |
| 静态路径链路 | package.json `build` 末段 `copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')`；首页/核心页/sitemap 由 dist 静态资产提供，修复分支不触及非 /api/_site/events 路径 | A3/A4 |
| D1/KV 绑定 | wrangler.toml `[[d1_databases]] binding = "DB"`（database tattoo-lettering-db）、`[[kv_namespaces]] RATELIMIT`；绑定按 wrangler.toml 生效并经入口 `env` 透传 | A1 D1 写入 |
| 中间件源码 | functions/api/_middleware.js 全文不在本任务可读快照（Readable 仅 functions/api/_site/events/** 与 build-evidence/events404-*.py）；其分流行为以 wrangler.toml 注释与 functions README「第四轮更新」为据，最终以脚本实测为唯一权威判据 | 诚实边界 §6 |

## 3. 执行协议（确定性脚本，可复跑）

```bash
# 预览阶段（合并/部署前，对 change 分支预览 Worker 实测；wrangler dev 本地亦可）
python3 build-evidence/events404-r4-verify.py https://<preview-host> --phase preview
# 非 tattooletter.site 域名自动判为 preview，--phase 可省略；亦可 EVENTS_R4_BASE=<preview-host> 环境变量传入

# 正式阶段（合并部署后）
python3 build-evidence/events404-r4-verify.py https://tattooletter.site --phase live
```

脚本断言（编号与输出一致；两阶段同套）：
1. `GET /indexnow-key.txt` → 200 且 body trim = 基线密钥；
2. `GET /` → 200 且 `<html`/`</html>`/tattoo 关键内容存在；
3. `GET /api/_site/events` → 2xx 健康 JSON（404 not_found = 分流未生效 → FAIL）；
4. `POST /api/_site/events` → 2xx `{"ok":true,"written":1}`（唯一 session 标记 r4p-/r4l-evt-<hex>）；
5. `GET /api/_site/events?recent=50` → 2xx 且命中本次 session 行，显式记录 `id`/`ts`/`created_at`（D1 写入证据）；
6. `POST` 非法 name → 400；7. `POST` 非法 JSON → 400；8. `DELETE` → 405（契约边界，4xx JSON）；
9. 12 条核心页逐条 GET → 200；
10. `GET /sitemap.xml` → 200，并对其全部本域 `<loc>` 路径逐条 GET → 200。

机器可读汇总：stdout 末段 `RESULT_JSON {...}`（含 result、passed/checks、failures、d1_written、deploy.sha）；证据 JSON 合并写入 build-evidence/events404-r4-result.json（runs.preview / runs.live），结论回填本文件 §4.1（preview）或 deploy-verification-r4.md §4（live）。

## 4. 实测结果回填区（由脚本执行时自动写入）

### 4.1 预览 Worker 实测（preview 阶段）

<!-- R4 PREVIEW QA BEGIN -->
（待运行时 / CI 对预览 Worker 执行 `python3 build-evidence/events404-r4-verify.py <preview-host> --phase preview`
后自动回填：逐条实测状态码与响应证据、D1 写入行 id/ts/created_at、PASS/FAIL、RESULT 汇总；
回填前本区保持占位，任何人工预填实测值都视为自报、无效。）
<!-- R4 PREVIEW QA END -->

### 4.2 正式站实测（live 阶段）

结论回填 deploy-verification-r4.md §4 标记块（本文件不重复留档）；两阶段运行记录均汇总于
build-evidence/events404-r4-result.json（runs.preview / runs.live）。

## 5. 失败定位顺序（任一 FAIL 时）

1. 断言 3/4 返回 404 JSON `{"error":"not_found"}`：`/api/_site/events` 分流未生效——部署产物 main 未指向 functions/api/_middleware.js、或中间件分流分支失效（不在 JSON 兜底之前/条件写错）。核对部署版本 wrangler.toml 与 middleware 源码后重跑。
2. 断言 5 无命中行或 503 JSON：分流已在但 D1 不可用/写入失败——按 functions/api/_site/events/README.md §3 查 `DB` 绑定与 `site_events` 表（实现自愈建表）。
3. 断言 1 非 200 或内容不符：构建产物缺文件——先 `npm run build` 再重跑（package.json build 已显式复制）。
4. 断言 9/10 页面非 200：与 build-evidence/r138-acceptance.json 回归清单对比该页资源，仅回退修复，不夹带新改动。
5. 预览通过、正式站失败：核对正式部署版本是否含本修复提交（deploy-verification-r4.md §3 部署标识与发布记录比对）。

## 6. 边界与诚实声明

- 本任务交付为第四轮验证脚本与本文件、deploy-verification-r4.md（含占位标记块）；不触碰 wrangler.toml、functions/、worker/、package.json 与任何页面/文案。
- 未执行、也未声称任何 wrangler dev、HTTP 实测、D1 写入、构建、部署、提交或合并已完成；§4.1 全部为脚本执行协议与占位，实测由确定性运行时 / repository CI 执行并记录。
- functions/api/_middleware.js 与 worker/worker.js 全文不在本任务可读快照；修复有效性以脚本对预览/正式两阶段的实测为唯一权威判据，静态推断不替代实测。
- 正式站实测（A2）只能在合并部署后进行；合并前该验收保持「待执行」，不提前声称。
- repository CI check 结果为权威判定；本文件与脚本输出为其输入证据，不替代 CI 记录。
