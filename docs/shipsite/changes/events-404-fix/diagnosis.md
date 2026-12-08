# events-404-fix — 线上 404 根因诊断与修复方案

- 任务：task_7a54129eee5a4966a4f0（只读分析，风险 low）
- 变更：修复线上事件接口与 IndexNow 密钥文件 404（chg_01802ca3974d425baabd）
- 基准提交：32cba2365c0f
- 生产域名：https://tattooletter.site
- 症状：POST /api/_site/events 与 GET /indexnow-key.txt 在正式站均 404，尽管对应代码/文件已在仓库中且 shipsite-check 构建通过。

## 1. 部署形态判定（诊断前提）

wrangler.toml 表明本站部署为 **Cloudflare Workers（带静态资产绑定）**，不是 Pages 项目：

- `name = "tattoo-lettering-app"`，`main = "worker/worker.js"` —— 指定了 Workers 入口模块；
- `[assets] binding = "ASSETS"`，`directory = "./dist"`，`not_found_handling = "404-page"`；
- `run_worker_first = true` —— 所有请求先经 Worker，命中不了路由才落资产层；
- `routes = tattooletter.site/*` 与 `www.tattooletter.site/*`。

关键结论：**指定了 `main` 的 Workers 部署不会自动挂载 `functions/` 目录**。`functions/api/**` 的
`onRequestGet/onRequestPost` 导出是 Cloudflare Pages Functions 的目录约定，只在 Pages 形态
（wrangler.toml 无 `main`、部署目标是 Pages 项目）下生效。在 Workers 形态下，这些导出
不被运行时读取，`functions/` 下的代码若未被 `worker/worker.js` 显式 import，就根本不在线上产物里。

## 2. 根因一：事件接口 404 —— functions 路由从未接线进 Worker

证据链：

1. `functions/api/_site/events/index.js` 实现完整（健康 GET、POST 校验写 D1、批量、自愈建表、503 兜底），
   且同时导出了 Workers 模块约定的 `default.fetch`。
2. 该文件头注释自证了风险并给出接线示例：
   「本文件按 Functions 约定导出 onRequestGet/onRequestPost/onRequest，同时提供默认 fetch 便于
   worker/worker.js 直接挂载（如平台不自动挂载 functions/api/_site/**，一行接线即可）」——
   即作者已预见：若 Worker 不显式挂载，此接口不可达。
3. 线上实测 404（而非 405/503/4xx JSON）与该判断吻合：请求到达 Worker 后没有任何
   `/api/_site/events` 分支处理，落到静态资产回退（`not_found_handling = "404-page"`）返回 404 HTML。
   若代码已接线，即使 D1 异常也应返回 503 JSON、非法 payload 返回 400 JSON，不会是 404。
4. `worker/worker.js` 本身不在本任务可读范围（Readable 仅 functions/**、public/indexnow-key.txt、
   package.json、workflows、docs/**），无法直接读到其路由表；但上述 1–3 已足够定责：
   **要么 worker.js 没有该分支，要么有分支但 import 路径/导出方式不对。修复时读全文即可确认。**
5. shipsite-check（.github/workflows/shipsite-check.yml）只对密封源做 `npm run build` + QA，
   不部署也不验证 API 路由可达，因此「构建修复上线成功」与「接口 404」互不矛盾。

## 3. 根因二：/indexnow-key.txt 404 —— 文件名不匹配构建复制规则，未进 dist

证据链：

1. 源文件存在且内容正确：`public/indexnow-key.txt` = `9f2c81d3e07b4a6c5de1b8a37f40c297`
   （32 位十六进制，IndexNow 密钥，按设计公开非机密）。
2. 上线产物的静态审计记录（docs/shipsite/changes/build-fallback-fix/deploy-verification.md §2）明确：
   **scripts/build.mjs 从 public/ 以正则 `/^[0-9a-f]{32}\.txt$/` 选取 key 文件复制进 dist 根目录**
   （且该复制为可选：不匹配即跳过而非失败）。
3. 仓库文件名是 `indexnow-key.txt`，不匹配 `[32 个十六进制字符].txt` 的模式 →
   **构建产物 dist/ 中不存在 indexnow-key.txt** → 线上 GET /indexnow-key.txt 经
   worker（未命中路由）→ ASSETS → dist 无此文件 → 404-page。
4. 该正则的语义本是为 IndexNow 标准约定服务（密钥文件名 = 密钥本身，如
   `/<key>.txt`）；而本次改动的验收口径是 `GET /indexnow-key.txt` 返回 200，
   两种命名约定并存，构建脚本只覆盖了前者。
5. 同根因一的旁证：复制「失败」是静默跳过，构建照常退出 0，CI 全绿，404 只有上线后才暴露。

## 4. 修复方案（最小改动）

### 4.1 worker/worker.js —— 挂载事件接口（修改现有文件）

在 Worker 入口的路由分发处（`fetch(request, env)` 内、落 ASSETS 回退之前）加入一行接线，
采用 functions 文件头注释里已给出的形态：

```js
const url = new URL(request.url);
if (url.pathname === '/api/_site/events') {
  return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
}
```

要点：

- 使用 `default.fetch`（Workers 模块导出），不依赖 onRequest* 约定；
- `env` 透传，使 `env.DB`（D1）与 `env.RATELIMIT`（KV）绑定按 wrangler.toml 生效；
- import 相对路径按 worker/ 在仓库根下一级推断为 `../functions/...`，修复时以 worker.js
  实际位置为准调整；Workers 打包支持动态 import 同项目模块。

### 4.2 scripts/build.mjs —— 把 indexnow-key.txt 复制进 dist（修改现有文件）

在现有 public/ → dist 的复制段（32 位 hex key 复制逻辑旁边）追加一条显式复制：

- 若 `public/indexnow-key.txt` 存在（`existsSync` 守卫，与现有可选复制风格一致），
  复制为 `dist/indexnow-key.txt`；
- 保留既有 `/^[0-9a-f]{32}\.txt$/` 复制逻辑不动（`/<key>.txt` 的 IndexNow 标准命名
  与 `/indexnow-key.txt` 同时提供，互不影响，搜索引擎两种核验方式都可用）；
- 复制缺失时沿用「warn + 跳过」而非失败，保持干净构建不炸。

### 4.3 无需改动的部分（明确排除）

- `wrangler.toml`：`run_worker_first = true`、assets、D1/KV 绑定、routes 均正确，保持不动；
  不应删除 `main` 改走 Pages——那是更大的形态变更，超本改动范围且会影响现有 Worker 路由。
- `functions/api/_site/events/index.js`：实现与契约完好，不动。
- `.github/workflows/shipsite-check.yml`：只构建不部署，与本 404 无关，不动。
- `public/indexnow-key.txt`：内容已是合法密钥，不动。

## 5. 需要修改/新增的文件清单

| # | 文件 | 操作 | 说明 | 与本任务范围的关系 |
|---|---|---|---|---|
| 1 | `worker/worker.js` | 修改 | 增加 `/api/_site/events` 分支，import functions 模块 `default.fetch` 接线 | 在本任务 Readable/Writable 之外，需修复任务授权该路径 |
| 2 | `scripts/build.mjs` | 修改 | 增加 public/indexnow-key.txt → dist/ 的显式可选复制 | 同上（本任务仅据 deploy-verification.md 的静态审计记录推断其现状，修复时先读全文） |
| 3 | `docs/shipsite/changes/events-404-fix/diagnosis.md` | 新增 | 本诊断报告 | 本任务已完成写入 |

后续回归验证沿用 docs/shipsite/changes/events-and-indexnow-qa/runbook.md §1/§2/§4/§5：
GET /api/_site/events 2xx、POST 有效事件 2xx 且 D1 落库、/indexnow-key.txt 200 且内容
trim 后等于基线密钥、三页/首页回归无回退。实测由运行时与 repository CI 执行记录，此处不自报。

## 6. 诚实边界

- `worker/worker.js` 与 `scripts/build.mjs` 全文不在本任务可读快照中；§2/§3 对二者的现状判断
  分别来自 functions 文件头自述 + 线上 404 行为反推，以及 build-fallback-fix 部署验证记录的
  静态审计结论。修复任务读取全文后若发现事实出入（例如 worker.js 已有分支但路径错误），
  应以全文为准修正接线，而不是重复本报告的假设。
- `scripts/r102-gen-manifest.mjs` 亦不可读；若它也涉及 public/ 复制需一并核对，但据 package.json
  与既有审计记录，密钥复制责任在 build.mjs。
