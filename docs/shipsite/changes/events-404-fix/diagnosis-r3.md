# events-404-fix — 第三轮线上 404 根因诊断（只读，聚焦部署环节）

- 任务：task_e3d1975ad0c14c6393c2「诊断正式 Worker 部署产物缺失事件路由/绑定的根因」（只读分析，风险 low）
- 变更：正式站事件接口上线后仍 404（chg_7e178d7fe47b4d4b9e10）
- 基准提交：c9ef2f0ffc8f43771a8b36e092491de038c26af7（owner 会话记录的线上版本 tag 与此一致，标注 15:38 生效）
- 生产域名：https://tattooletter.site
- 前序：同目录 diagnosis.md（第二轮：收窄到 Worker 路由表未接线）、notes.md、functions/api/_site/events/README.md、deploy-verification.md、qa-evidence.md
- 本轮输入材料：wrangler.toml、package.json、.github/workflows/shipsite-check.yml、build-evidence/r173-deploy-output.txt、functions/api/_site/events/**（worker/worker.js 全文不在本任务可读快照，见 §6 诚实边界）

## 0. 结论速览（逐项回答任务验收）

| 问题 | 结论 | 关键证据 |
|---|---|---|
| 正式部署产物是否含 `/api/_site/events` 路由 | **不含（由线上行为 + 部署证据反推，高置信）**。r173 那次 wrangler 部署**失败且从未产出新版本**（§2），线上 Worker 仍是接线合入前的旧手工部署产物 | r173-deploy-output.txt 的 wrangler ERROR；线上 GET/POST 均为 Worker 兜底 JSON `404 {"error":"not_found"}`（diagnosis.md §1） |
| 正式部署产物是否含 D1 `DB` 绑定 | **仓库配置含绑定且正确**（wrangler.toml `[[d1_databases]] binding = "DB"`）；但绑定随部署生效，失败的部署没有更新线上任何东西。404 发生在进入函数逻辑**之前**（干净的 JSON 兜底而非 500/503），与绑定无关（diagnosis.md §3.3 结论维持） | wrangler.toml；diagnosis.md §3.3 |
| 部署路径（workflow vs 手工） | **无任何自动部署通道**：仓库唯一 workflow shipsite-check.yml 明确「never deploys、never writes here」；package.json 无 deploy 脚本。上线只能靠手工/平台部署代理执行 wrangler，而最近一次有留档的执行（r173）**因缺 `CLOUDFLARE_API_TOKEN` 报错退出** | .github/workflows/ 文件索引（仅 shipsite-check.yml）；package.json scripts；r173-deploy-output.txt |

**一句话根因：前两轮修复都只改了仓库代码，仓库里没有任何东西会在合并后把 Worker 重新部署到 Cloudflare；唯一的部署留档显示 wrangler 因缺少 API 凭据直接失败。正式站跑的是旧版 Worker（不含 `/api/_site/events` 分支），所以无论合并多少轮修复，线上都是同一个 404。**

## 1. 「上线」的证据链与矛盾点

1. owner 会话记录称「线上 tag=c9ef2f0ffc8，15:38 生效」「Worker tattoo-lettering-app was deployed by hand; no workflow deploys」——即发布证据本身承认正式 Worker 是**手工部署、无 workflow 部署**。
2. 仓库内唯一的部署留档 `build-evidence/r173-deploy-output.txt` 内容是 wrangler 4.129.1 的**ERROR**：`In a non-interactive environment, it's necessary to set a CLOUDFLARE_API_TOKEN environment variable…`，日志时间戳 `2026-10-12_13-40-17`。这不是一次成功部署的输出，而是一次**认证失败、未产出任何版本**的失败记录。
3. 因此「c9ef2f0ffc8 已上线」的标注不能由仓库内证据支持：要么发布流程在别处另行部署（但无 workflow、无脚本、无成功部署输出留档），要么这次上线标注本身就是把一次失败的 wrangler 运行误记为发布。无论哪种情况，**正式产物缺少事件路由的现状（线上持续 JSON 404）与「产物从未随合并更新」完全自洽**。
4. 线上事实（owner 至 15:50 多次浏览器实测）：`GET`/`POST /api/_site/events` 与 `/api/health` 均 404 `{"error":"not_found"}`，页面 HTML 无任何 `/api` 引用；`/indexnow-key.txt` 200、首页正常。JSON 兜底 404 证明请求进了 Worker 且 Worker 在正常运行（run_worker_first 生效、静态资产链路完好）——「部署链路整体故障」被排除，剩下的解释就是**旧版 Worker 代码**。
5. `/api/health` 同样 404 佐证：Worker 内 `/api/**` 兜底对新旧 API 路径一视同仁返回 `not_found`，说明线上版本的路由表停在事件接口接线合入之前的状态。

## 2. wrangler 部署失败的具体机制（r173）

- wrangler 在非交互（CI/无 TTY）环境必须显式拿到 `CLOUDFLARE_API_TOKEN`（以及通常还有 `CLOUDFLARE_ACCOUNT_ID`）才能执行 `deploy`；报错信息明确指向这一点。
- 错误发生在认证阶段，早于任何配置解析/上传——所以这次运行**连 wrangler.toml 都没被消费**，既没有新版本，也没有对路由、绑定、assets 的任何改动落到 Cloudflare。
- 正确形态（部署执行者持有凭据时）：

```bash
npm run build                 # 产出 dist/（含 indexnow-key.txt 与全部页面）
export CLOUDFLARE_API_TOKEN=...   # 仓库外短时效凭据，不进仓库
export CLOUDFLARE_ACCOUNT_ID=...
npx wrangler deploy           # 按 wrangler.toml 部署 Worker + assets + 绑定 + 路由
```

- 部署后核验版本真实生效：`npx wrangler deployments list`（应看到新 deployment 及其来源），再跑 §5 线上验证。

## 3. 仓库侧排查：为什么「合并上线」没有触发部署

1. **workflows**：`.github/workflows/` 仅 shipsite-check.yml。该文件自述「It runs on this repository's Actions, never deploys and never writes here」——check job 构建密封源并回传判定；session/read-session job 是平台工程师/部署代理的工作副本容器，不构成推送式部署。**不存在 push/tag 触发的 deploy workflow。**
2. **package.json**：scripts 仅有 fonts / manifest / build / verify / dev（`wrangler dev` 是本地开发，不是部署）。**无 `deploy` 脚本**，`npm` 层面没有任何会执行 `wrangler deploy` 的入口。
3. **wrangler.toml**：配置本身完好且无需改动——`main = "worker/worker.js"`、zone routes 覆盖 `tattooletter.site/*` 与 `www.*`（`/api/*` 已在 `*` 内，路由表不是问题）、`run_worker_first = true`、`[assets] directory ./dist`、`[[d1_databases]] binding = "DB"`、`[[kv_namespaces]] RATELIMIT`。**问题不在配置文件，而在「没有任何自动化机制在合并后带着凭据执行 `wrangler deploy`」。**
4. 由此，前两轮（chg_01802ca3974d425baabd 的接线交付准备、chg_828c5039152149b69cd2 的文档/QA/部署清单）即使全部合入仓库，也只在 Git 里存在——除非有人手工带着凭据跑 `wrangler deploy`，否则不会到达 Cloudflare。

## 4. 三个假设的最终裁定

- **A. 正式 Worker 未随合并重新部署（手工部署且无自动部署通道 + 最近一次部署因缺凭据失败）——成立，是本轮 404 的直接根因。**
- **B. Worker 路由表缺 `/api/*`**——「路由表」要分两层说：wrangler.toml 的 zone routes 已含 `tattooletter.site/*`（流量确实进了 Worker，JSON 404 即证据），此层不缺；缺的是 **Worker 代码内部分发**中 `/api/_site/events` 分支——而那正是旧产物缺接线的结果（diagnosis.md §4 根因不变），修复代码已在仓库，只是没被部署。另外 `worker/worker.js` 全文不在本快照，接线分支是否已随前两轮合入 `main` 无法从本任务材料直接确认，需部署前读全文核对（§5 步骤 0）。
- **C. D1 `DB` 绑定缺失**——排除（wrangler.toml 声明完好；且绑定问题表现为 500/503，线上是干净 JSON 404）。但注意：绑定随部署生效，**重部署后**应通过 §5 的 D1 写入断言确认远程绑定真实可用。

## 5. 可执行修复方案（具体文件与配置项；实施由授权对应路径的后续任务/运行时落地）

按优先级排序，全部为最小改动：

1. **重跑一次真实部署（立即解除 404，无需改任何仓库文件）**：由持有 Cloudflare 凭据的部署执行方（平台部署代理经 read-session，或 owner 手工）按 §2 命令执行 `npm run build && npx wrangler deploy`，凭据经环境变量注入、绝不写入仓库。部署前先做步骤 0：
   - **步骤 0（前置核对）**：读取 `worker/worker.js` 全文，确认 `/api/_site/events` 分支已在 JSON `not_found` 兜底之前挂载（代码见 functions/api/_site/events/README.md §2：`if (url.pathname === '/api/_site/events') return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);`，`env` 必须透传）。若分支缺失，先由授权 `worker/**` 的任务补上再部署，否则部署的是仍旧 404 的新版本。
2. **package.json 增加 deploy 脚本**（把「构建 + 部署」固化成一条命令，降低手工步骤遗漏）：

   ```json
   "deploy": "npm run build && wrangler deploy"
   ```

   部署执行方只需 `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` 在环境中存在后运行 `npm run deploy`。
3. **可选：新增 `.github/workflows/deploy.yml`**（push 到主干/打 tag 时用 `cloudflare/wrangler-action@v3` 执行 `wrangler deploy`，凭据走 GitHub Secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`），使合并后自动部署、消除「手工部署漂移」。注意两点：需 owner 在仓库 Settings → Secrets 配置上述密钥；若坚持 ShipSite 部署代理人工把关的现有模式，本项可不做，仅保留 §2 的人工流程并强制留档成功输出。
4. **发布留档要求（防再次误判「已上线」）**：每次部署必须把 wrangler **成功**输出（含新版本 ID 与 deployment 记录）写入 build-evidence/，失败输出必须显式标注 FAILED；r173 这种纯 ERROR 的文件今后不得作为「上线证据」引用。
5. **发布后验证（验收口径「非仅构建通过」）**：部署完成后复跑 `python3 build-evidence/events404-live-check.py`（覆盖 POST /api/_site/events 2xx、GET 健康 2xx、`/indexnow-key.txt` 200、首页与 sitemap 全量页面 200），判定 `RESULT PASS`；D1 写入证据用 `GET /api/_site/events?recent=25` 命中本次 session 行（qa-evidence.md §4.2 标记块回填）。任一 404 JSON `not_found` 复现 → 按步骤 0 复查接线；503 → 查远程 D1 绑定（wrangler d1 info tattoo-lettering-db）。

## 6. 诚实边界

- `worker/worker.js` 全文不在本任务可读快照中，本文件对其「是否含接线分支」不做断言，只给出部署前必须核对的前置条件（§5 步骤 0）与核对代码；线上 JSON 404 行为强烈暗示线上产物不含该分支，但线上产物内容最终以部署记录与实测为准。
- 本任务无命令执行与网络访问能力，未执行也未声称任何部署、curl、wrangler 命令或页面请求已发生；「线上 404/200」全部引用 owner 会话的浏览器实测记录，wrangler 失败来自仓库内留档文件原文。
- 「c9ef2f0ffc8 15:38 生效」的上线标注与 r173 失败留档的矛盾（§1.3）本文件只陈述证据，不裁定平台发布记录的真实性；若平台确有另一次成功部署，其成功输出应留档于 build-evidence/ 而当前没有。
- 本任务交付为纯文档（本文件）；未触碰 wrangler.toml、package.json、workflows、functions 逻辑、worker 代码与任何页面/文案，`/indexnow-key.txt` 产物链路不受影响。
