# QA 验收证据 — 装上站点事件记录接口与 IndexNow 密钥文件

- 任务：task_0b179b85af3c4f98bc80「回归验证与验收证据」
- 变更：events-and-indexnow（change 分支 shipsite/change-chg-01802ca3974d425baabd-v1）
- 验证基线：8350067e7c4da9ecc7853f97b568d491ef2ae0ed（本文件静态证据逐项核对该基线快照）
- 生产域名：https://tattooletter.site

## 0. 证据口径（先读）

- 本文件承载两类证据：(1) 仓库级静态证据——对基线快照逐项核对所得，见 §2；(2) 实测程序与判定口径——可复现命令见 runbook.md。
- 生产环境实测（HTTP 状态码、D1 落库、真实浏览器动作、三页回归）由确定性运行时与 repository CI (full suite) 执行并记录；Agent 不得自报，故 §1 的「实际结果」在回填前保持「—」、状态为「待执行」。

## 1. 验收标准 → 验证方式映射

| # | 验收标准 | 验证方式 | 判定口径 | 实际结果 | 状态 |
|---|---|---|---|---|---|
| A1 | 生产 /api/_site/events 健康检查 2xx | runbook §1 | HTTP 2xx，无 4xx/5xx | — | 待执行 |
| A2 | 有效事件提交 2xx | runbook §2 | HTTP 2xx；模板字段 4xx 按契约修正重发，契约通过即计 | — | 待执行 |
| A3 | 真实浏览器首页复制/下载后事件可观测 | runbook §3 | Network 见 POST /api/_site/events（2xx）且 D1 出现对应 action 行 | — | 待执行 |
| A4 | /indexnow-key.txt 返回 200 且内容可用 | runbook §4 | HTTP 200，响应体 trim 后 = 基线密钥 | — | 待执行 |
| A5 | 首页、/cursive-tattoo-lettering/、/tattoo-font-generator-copy-and-paste/ 无回退 | runbook §5 | 三页清单全过；无新增 console error；埋点失败不影响页面功能 | — | 待执行 |

## 2. 仓库级静态证据（基线 8350067e7c4d 快照核对）

| 证据项 | 快照中的事实 | 支撑 |
|---|---|---|
| 事件接口实现 | functions/api/_site/events/index.js 存在于快照文件索引（URL /api/_site/events 对应该路径） | A1/A2 前提 |
| 客户端埋点库 | src/lib/site-events.ts 存在；页面入口 src/instrumentation/index.ts 仅 import '../lib/site-events'，注释明确：自举 page_view 上报、委托复制/下载动作上报、window 旗标去重防重复加载、非浏览器上下文直接返回 | A3 链路存在 |
| IndexNow 密钥文件 | public/indexnow-key.txt 存在，内容为 32 位十六进制密钥 `9f2c81d3e07b4a6c5de1b8a37f40c297`（该文件按设计公开供搜索引擎核验，非机密） | A4 内容基准 |
| 部署绑定 | wrangler.toml：routes tattooletter.site/* 与 www.*；D1 binding DB（事件落库载体）；KV binding RATELIMIT；[assets] directory ./dist、run_worker_first = true；vars BASE_URL = https://tattooletter.site | A1–A5 运行环境 |
| 域名单源 | src/site.config.js baseUrl = https://tattooletter.site，与 wrangler routes 一致 | QA URL 基准 |

## 3. 结果回填与权威判定

- 实测输出（状态码、响应体、D1 行、console/网络记录）由运行时与 CI 执行后回填 §1；repository CI (full suite) 的结果为权威判定，本文件不替代 CI。
- 任一项失败时按 runbook §6 定位并只修复对应项，不夹带新改动；修复后重跑对应小节并更新本表状态。

## 4. 风险与注意

- 接口接线：wrangler main = worker/worker.js 且 run_worker_first = true；worker/ 不在本任务可读范围（Readable: public/**、app/**、src/**、functions/**），A1/A2 实测是接线的最终判据；接线修复需另行授权，勿静默扩权。
- D1 表名/字段名以 functions/api/_site/events/index.js 实现为准（该文件内容未随本次快照载入），runbook 先列 sqlite_master 再查行。
- 构建产物：assets 目录为 ./dist，密钥文件源在 public/；A4 失败时先确认构建输出含 indexnow-key.txt。
