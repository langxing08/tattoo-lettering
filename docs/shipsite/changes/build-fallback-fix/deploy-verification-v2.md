# build-fallback-fix — 平台验证记录 v2（合并上线 + 线上页面核验）

- 平台任务: task_c264fd827b4a4e11abba「合并上线并验证线上页面」（Pangu 盘古 run #1，风险 medium）
- 变更: build-fallback-fix（重跑对象 chg_1bc7793738544bb191bd；变更分支 shipsite/change-chg-828d2510175c44c1ad80-v1）
- 上游任务分支: shipsite/task-44c1ad80-46adaa78-a1（→ bf1783f2ec1d）、shipsite/task-44c1ad80-4716be89-a1（→ b1534c3aadfa）、shipsite/task-44c1ad80-486fa7b1-a1（→ 7f288e97d396，本记录基准提交）
- 质检依据: 同目录 qa-evidence-v2.md（task_db67a31fd13b486fa7b1）

> 诚实边界: 本文件由平台验证 Agent 在只读快照上产出，该 Agent 无命令执行与
> 网络访问能力，不能合并分支、触发部署或访问线上 URL。合并到 main、
> shipsite-deploy 流水线执行、上线后 HTTP 实测均由确定性运行时 /
> repository CI 完成并记录；本文件固化部署链路与线上核验的判据和可静态核
> 验的证据，实测结果回填 §4 标记区，回填前本文件不宣称『已上线 / 已通过』。

## 1. 部署链路（shipsite-deploy，静态证据）

- 工作流: .github/workflows/shipsite-deploy.yml，`on: push → branches: [main]`（另支持
  workflow_dispatch），concurrency group `production-worker-deploy` 不互相取消。
- 步骤链（与本次上线相关）:
  1. 缺密钥快速失败（CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID 未配置则直接红，不伪造部署）；
  2. Pre-deploy guard: worker/worker.js 必须含 /api/_site/events 接线分支，否则拒绝上线；
  3. `npm run build`（= r102-gen-manifest && build.mjs && 拷贝 indexnow-key.txt）——本变更
     核心即此步在无 ../legal-pages/ 的干净 CI 环境下成功产出全部页面（见 qa-evidence-v2.md §1）；
  4. `npx wrangler@4.129.1 deploy`（Worker + ./dist assets + D1/KV 绑定 + tattooletter.site 与
     www 路由，见 wrangler.toml）；
  5. `wrangler deployments list` 留档部署证据；
  6. 部署后 live QA: `python3 build-evidence/events404-qa.py https://tattooletter.site`——
     events API 2xx、健康检查、indexnow-key.txt 200、首页与 sitemap 全量页面 200，任一失败即红。
- 必检项 shipsite-deploy 即本工作流的判定，由 GitHub Actions 记录，本仓库不自报。

## 2. 线上核验判据（合并上线后，https://tattooletter.site）

| # | 检查项 | 判据 |
| --- | --- | --- |
| 1 | GET https://tattooletter.site/ | HTTP 200，首页正常打开渲染 |
| 2 | GET /old-english-tattoo-lettering/ | HTTP 200；正文为做实内容：`What is old english tattoo lettering?` 答句 + `.prose` 内多个 section 小节 + FAQ 明细条目（非占位空壳；口径同 qa-evidence-v2.md §3.2 表项 1） |
| 3 | 该页页脚徽章 | 渲染 HTML 大小写不敏感 grep `saaslineup` 命中（覆盖 SaaSLineup / SaaS Lineup 变体）；记录徽章元素、锚文本与 href |
| 4 | 徽章整站一致性 | 首页 `/` 与 `/about/` 页脚同一徽章可见（徽章随整站 footer 渲染） |
| 5 | 回归 | /sitemap.xml 200；/about/ /privacy/ /terms/ /contact/ 200（无 ../legal-pages/ 时为仓库内正式站公开文案回退稿，判据见 qa-evidence-v2.md §1.2 逐页 grep 表）；预览域 noindex 行为不回退 |

线上复验逐项套用 qa-evidence-v2.md §3.2 同表（该表定义于预览部署阶段，
合并上线后在生产域 https://tattooletter.site 重复执行）。

## 3. 验收对照（task_c264fd827b4a4e11abba）

| # | 任务验收 | 证据位置 | 状态 |
| --- | --- | --- | --- |
| 1 | main 分支部署流水线成功 | §1 链路 + shipsite-deploy 运行记录（不自报） | 待运行时回填 §4.1 |
| 2 | 线上首页、/old-english-tattoo-lettering/、页脚徽章全部可访问 | §2 判据，实测回填 §4.2 | 待运行时回填 |
| 3 | deploy-verification-v2.md 记录线上验证证据 | 本文件（判据与回填区已固化） | 已完成（本文件） |

## 4. 实测回填区（运行时 / CI 执行后写入）

### 4.1 shipsite-deploy 运行记录

<!-- DEPLOY-V2 PIPELINE BEGIN -->
（待运行时回填：合并 commit、shipsite-deploy 运行 URL / 判定、wrangler deploy 版本 ID。回填前保持占位。）
<!-- DEPLOY-V2 PIPELINE END -->

### 4.2 线上页面核验

<!-- DEPLOY-V2 LIVE BEGIN -->
（待运行时按 §2 表逐项回填：各 URL HTTP 状态码、OE 页 section/FAQ 计数、徽章 grep 结果与 href、法律四路由状态。回填前保持占位，人工预填实测值视为自报、无效。）
<!-- DEPLOY-V2 LIVE END -->

## 5. 边界与备注

- 本文件不声称任何合并、部署或线上检查已发生；shipsite-deploy 判定以
  GitHub Actions 运行记录为权威，HTTP 实测以部署代理 / 运行时记录为权威。
- 若 §2 表项 2/3 在线上不达标（OE 页占位空壳或页脚无 saaslineup 徽章），
  按 qa-evidence-v2.md §3.1 的边界结论：该项验收不通过，需实现任务补落，
  本验证记录不代改实现。
- 无 ../legal-pages/ 的环境下法律四路由使用仓库内正式站公开回退文案，
  构建不因缺文件失败；本地恢复 ../legal-pages/ 后回退自动让位、输出与
  修复前一致（qa-evidence-v2.md §1/§2）。
