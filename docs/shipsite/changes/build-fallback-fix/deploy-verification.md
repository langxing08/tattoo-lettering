# build-fallback-fix — 平台验证记录（CI 构建与部署后线上检查）

- 平台任务: task_91628a73dffe48128a01（Pangu 盘古 run #1，风险 low）
- 变更: build-fallback-fix（chg-fc1af59bc2734a85ba68）
- 修复任务: task_defa1fb018af45789637（scripts/build.mjs，commit 121ac4ca2155）
- 审查任务: task_2e36795e7fb54267af35（qa-evidence.md，commit 55485b6db853）
- 集成分支: shipsite/change-chg-fc1af59bc2734a85ba68-v1
- 本记录基准提交: 9d73369c1e41

> 诚实边界：本文件由平台验证 Agent 在只读快照上产出，该 Agent 无命令执行
> 与网络访问能力。shipsite-check 正式构建由仓库 CI 工作流在补丁集成后自动
> 执行并回传判定（本仓库不得自报该判定），部署由平台的部署代理用短时效
> Cloudflare 凭据执行。本文件固化验证口径与可静态核验的证据，实测退出码、
> HTTP 状态码与 API 返回以 shipsite-check 运行记录和平台部署记录为准，不
> 在此代为宣称『已通过』。

## 1. CI 正式构建（shipsite-check）

- 工作流: .github/workflows/shipsite-check.yml（Build check job，非 session）
- 验证对象: 集成分支密封源（sealed source），不是本 checkout；只构建、跑
  无障碍与后端检查、回传判定，不部署、不写本仓库。
- 通过判据: check job 判定为通过，即 `npm run build`（= scripts/r102-gen-manifest.mjs
  && node scripts/build.mjs）在干净环境（无 ../design-mockups 与 ../legal-pages）
  退出码 0，构建日志含回退 warning：
  - `[build] warning: ../design-mockups/mockup-home.html not found …`
  - `[build] warning: ../legal-pages/<name>.md not found …`
  且 dist/ 完整产出（index.html、全部 style/culture/hub/placement 页、
  404.html、robots.txt、sitemap.xml、fonts/、tool.js 等客户端脚本）。
- 静态核验（本快照，已确认）: scripts/build.mjs 对两份仓库外源均为可选读取——
  mockup 经 existsSync(MOCK_HOME) 守卫，缺失时用 FALLBACK_BASE_CSS；4 个法律
  页经 legalSource() 逐文件 existsSync 守卫，缺失时输出自述占位页。全文
  扫描无其他仓库外读取路径；package.json 的 fonts/manifest 两个脚本未列入
  `npm run build`，不在构建链路上。
- 已知产物差异（与 qa-evidence.md §6 一致，非阻塞）: CSS 为 flash-sheet
  token 重建稿（非逐字节一致，未含 .wl 弹层样式）；4 个法律路由正文为占位
  说明页。页面内容、文案与功能代码不变。

## 2. 部署后线上检查

部署目标: Cloudflare Worker（wrangler.toml，routes = tattooletter.site 与
www 子域，assets 目录 ./dist，run_worker_first = true）。检查项与判据：

| # | 检查项 | 判据 |
| --- | --- | --- |
| 1 | GET https://tattooletter.site/indexnow-key.txt | HTTP 200，内容为 IndexNow key 文本 |
| 2 | POST /api/_site/events（有效事件） | HTTP 2xx |
| 3 | GET https://tattooletter.site/ | HTTP 200，页面正常渲染 |
| 4 | GET /old-english-tattoo-lettering/ | HTTP 200，页面正常渲染 |
| 5 | GET /cursive-tattoo-lettering/ | HTTP 200，页面正常渲染 |

- 静态核验（本快照，已确认）: build.mjs 从 public/ 以 /^[0-9a-f]{32}\.txt$/
  选取 key 文件并复制进 dist 根目录（key 为可选，缺失时跳过复制而非失败）；
  事件端点与 waitlist 等后端路由由 worker/worker.js 提供，其行为不随本次
  仅构建脚本的修复改动。
- 实测状态码与响应以平台部署记录为准；本文件不填写具体返回值。
- 附加回归口径（QA 矩阵，判据同上）: 首页、全部 style/culture 页、
  /lettering-styles/、/writing-systems/、/tattoo-size-chart/ 及 8 个 placement
  子页、/random-tattoo-placement-generator/、/rune-tattoo-meanings/、
  /celtic-tattoo-meanings/、/tattoo-font-generator-copy-and-paste/ 均 200；
  /about/ /privacy/ /terms/ /contact/ 200 且为 §1 所述占位页（诚实差异）。

## 3. 验收对照

- CI 正式构建通过: 由 shipsite-check 执行并回传判定（本仓库不自报），口径见 §1
- 线上 indexnow-key.txt 200、events API 2xx、现有页面正常访问: 口径见 §2，实测以平台部署记录为准
- 本验证记录写入 docs/shipsite/changes/build-fallback-fix/deploy-verification.md: 已完成（本文件）

## 4. 恢复路径

逐字节恢复最近一次成功上线版本的唯一途径仍是把 ../design-mockups 与
../legal-pages 提交进仓库；提交后 build.mjs 的 existsSync 守卫自动让位于真源，
无需再改脚本。在源恢复前，本变更不应回滚——回滚会重新引入 CI/生产构建
对从未提交目录的无条件读取并再次使正式构建失败。
