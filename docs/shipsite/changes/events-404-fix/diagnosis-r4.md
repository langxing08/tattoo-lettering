# events-404-fix — 第四轮线上 404 根因诊断（只读，聚焦 Worker 入口与部署配置）

- 任务：task_4c1980114e5041a09709「读入口与部署配置，定位 /api/* 404 根因」（只读分析，风险 low）
- 变更：事件接口第四轮——修复 Worker 路由让 /api/_site/events 真正命中（chg_c7f68644762846b4b984）
- 基准提交：70d357e910e3
- 生产域名：https://tattooletter.site；预览域：workers.dev（wrangler.toml `workers_dev = true`、`preview_urls = true`）
- 前序：同目录 diagnosis.md（第二轮）、diagnosis-r3.md（第三轮：部署通道缺失）、notes.md、functions/api/_site/events/README.md、deploy-verification.md、deploy-verification-r3.md、qa-evidence.md
- 本轮已读材料：wrangler.toml 全文、package.json、.github/workflows/shipsite-deploy.yml、.github/workflows/shipsite-check.yml、build-evidence/events404-qa.py、build-evidence/events404-live-check.py、functions/api/_site/events/**、同目录历史诊断。

## 0. 结论速览

| 问题 | 结论 | 关键证据 |
|---|---|---|
| assets / not_found_handling 是否把 /api/* 当静态路径吞掉 | **排除** | wrangler.toml `[assets]` 段 `run_worker_first = true`：所有请求（含 /api/*）先进 Worker；`not_found_handling` 只在请求落入 `env.ASSETS.fetch` 回退时生效，且返回 404-page **HTML**。线上/预览返回的是 JSON `{"error":"not_found"}` → 404 由 Worker 代码产生，不是资产层 |
| zone 路由是否漏掉 /api/* | **排除** | wrangler.toml `routes` 显式含 `tattooletter.site/api/*` 与 `www.tattooletter.site/api/*`（叠加站点级 `/*`）；JSON 404 本身即证明流量进了 Worker |
| 预览 Worker 同样 404 说明什么 | **是代码问题，不是部署延迟** | 预览域与正式域运行**同一个 Worker 脚本**（同一 `main` + 同一次 deploy 产物）；两边行为一致 → 部署已生效、代码本身没有接住 /api/* |
| chg_c7f68644762846b4b984 的接线为何没生效 | **接线不是有效分发**（见 §3） | shipsite-deploy.yml pre-deploy guard 用 `grep -q "/api/_site/events" worker/worker.js` 守门；上线成功 → 该字符串确在 worker.js 里。但 grep 不区分注释/字符串与可执行代码，也不校验分支位置——三种失效形态均与线上表现自洽（§3） |

**一句话根因：`worker/worker.js` 里虽然存在 `/api/_site/events` 字符串（否则 pre-deploy guard 会拒绝上线），但它不是「在 JSON `not_found` 兜底之前对 `/api/_site/events` 做可执行分发」的代码——字符串以注释/文档片段形式存在，或分支位于 `/api/**` JSON 兜底之后被抢先匹配，或匹配条件（路径/方法）写错。请求始终落入 Worker 现有的 `/api/**` JSON `not_found` catch-all，返回 404。**

## 1. 本轮新事实

chg_c7f68644762846b4b984 已合并并上线（owner 记录：线上 16:42 切到新版本）后：

1. 正式站 `POST /api/_site/events` 仍返回 404 `{"error":"not_found"}`；
2. **该改动自己的预览 Worker 上同样 404**——预览域与正式域是同一 Worker 产物，排除「部署没生效 / 旧版本仍在跑」（这正是 r3 的根因，已被本轮的部署通道修复消除）；
3. `/indexnow-key.txt` 200、首页正常（本快照与前几轮一致，未回退）。

2 是本轮最强的判别证据：部署链路已被 r3 修复打通（shipsite-deploy.yml 现在会在 main 更新时真实 `wrangler deploy`），而新版本上线后行为不变，说明 **404 不再是「代码没到线上」的问题，而是「线上代码本来就没有接住 /api/*」**。

## 2. 入口与部署配置逐行核对（本轮任务要求的第一步）

### 2.1 入口是 `worker/worker.js`，不存在 src/index.ts、也不是 functions 自动挂载

- wrangler.toml **L2**：`main = "worker/worker.js"` —— Worker 入口唯一，就是 `worker/worker.js`（仓库无 `src/index.ts`）；
- 带 `main` 的 Cloudflare Workers 部署**不会自动挂载 `functions/` 目录**：`functions/api/_site/events/index.js` 的 `onRequestGet/onRequestPost/onRequest` 是 Pages Functions 约定，Workers 运行时不读取（diagnosis.md §2 结论不变）；该文件已额外导出 Workers 模块约定的 `default.fetch`，专为入口显式挂载准备（index.js 文件头注释、README.md §2）。

### 2.2 assets 配置：`run_worker_first = true` 使「资产层吞掉 /api/*」不可能

wrangler.toml **L24–32**：

```toml
[assets]
binding = "ASSETS"
directory = "./dist"
not_found_handling = "404-page"
html_handling = "auto-trailing-slash"
# …注释…
run_worker_first = true
```

- `run_worker_first = true`（L32）：**所有**请求（含 `/api/*`）先进入 Worker 脚本；资产层不会在 Worker 之前截胡任何路径。变更摘要里的疑点「静态资源 binding / assets 优先」据此排除。
- `not_found_handling = "404-page"`（L27）只在两条路径下生效：① `run_worker_first` 未启用；② Worker 主动调用 `env.ASSETS.fetch()` 且资产未命中时的回退。两种情况下返回的都是 404-page **HTML**；而线上与预览实测是 JSON `{"error":"not_found"}` —— 响应体形态直接证明 404 来自 **Worker 代码内部的 `/api/**` JSON 兜底**（diagnosis.md §1 行为证据链在本轮依然成立且被预览域复现）。

### 2.3 zone 路由：/api/* 已显式覆盖

wrangler.toml **L14–18**：`routes` 四条 pattern（站点级 `tattooletter.site/*`、`www.tattooletter.site/*`，外加显式 `…/api/*` 两条，同指本 Worker）。`/api/*` 流量确定进入 Worker；若路由没接住，表现应是 Cloudflare 层错误或资产 404，而非 Worker 的 JSON 兜底。

### 2.4 部署守卫：「字符串存在」≠「分发有效」

.github/workflows/shipsite-deploy.yml `Pre-deploy guard` 步骤：

```bash
if ! grep -q "/api/_site/events" worker/worker.js; then … exit 1; fi
```

- 本轮上线成功 → guard 通过 → **`worker/worker.js` 文件里确实含有 `/api/_site/events` 字符串**；
- 但 `grep -q` 是纯文本匹配，不区分：可执行分发分支 / 注释 / 字符串常量；也不校验分支在路由顺序中的位置。
- 高概率情形：接线片段（README.md §2 / functions index.js 头注释里的同款伪代码 `if (url.pathname === '/api/_site/events') …`）被以**注释形式**带入 worker.js，guard 文本命中、运行时不生效。
- 旁证：同 workflow 的 `Post-deploy live QA` 步骤运行 `python3 build-evidence/events404-qa.py https://tattooletter.site`，其断言 4（POST → 2xx）在现状必 FAIL 并使该次 workflow 变红——可在 Actions 运行记录核对这次合并触发的部署 run 是否红色（注意：QA 在 deploy 步骤之后，变红不会回滚已上线版本，与「16:42 已切新版本但仍 404」自洽）。

## 3. 确切根因

`worker/worker.js` 的 `/api/_site/events` 接线**不是有效分发**，三种具体形态之一（读全文即可一锤定音）：

1. **仅存在于注释/字符串**：README §2 的伪代码片段以注释形式进了文件，无任何 `import` + 分发语句；
2. **分支位置在 JSON `not_found` 兜底之后**：worker.js 存在 `/api/**` 的 catch-all（返回 `{"error":"not_found"}`），若 events 分支排在其后或同层级匹配顺序靠后，请求被 catch-all 抢先返回 404；
3. **匹配条件写错**：如只匹配 GET、路径比较用了未 trim 的 pathname、或误写成 `startsWith('/api/')` 交给兜底等。

排除项（本轮用配置行确认）：assets 优先（§2.2，`run_worker_first = true`）、not_found_handling 吞 API（§2.2，且 404 是 JSON 非 HTML）、zone 路由漏 /api/*（§2.3）、部署未生效（§1.2 预览同现 404 + r3 已建立真实部署通道）、D1/KV 绑定（wrangler.toml L34–37 `binding = "DB"`、L39–41 `RATELIMIT` 声明完好；绑定问题表现 500/503 而非干净 JSON 404）。

## 4. 确切修复点

1. **唯一必要的代码改动**：`worker/worker.js`（不在本任务 Readable/Writable；修复任务须先读全文确认路由实际形状）：
   - 在 `fetch(request, env)` 内、**任何 `env.ASSETS.fetch(...)` 回退与现有 `/api/**` JSON `not_found` 兜底之前**，加入可执行分发（非注释）：

     ```js
     const url = new URL(request.url);
     if (url.pathname === '/api/_site/events') {
       return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
     }
     ```

   - `env` 必须透传（`env.DB` D1 绑定按 wrangler.toml 生效）；import 相对路径以 worker.js 实际位置为准；分支精确匹配 `/api/_site/events`，其余路径照旧（GET/POST/HEAD 由 index.js `default.fetch` 内部分派，DELETE → 405）。
2. **部署守卫加固（防第五轮复发，建议随同落地）**：shipsite-deploy.yml 的 pre-deploy guard 不能只 `grep -q` 路径字符串——改为断言可执行形态（如同时匹配 `import` 与 `default.fetch` 的分发行），或在 deploy 前跑本地 `wrangler dev` + `curl POST` 断言 2xx（deploy-verification.md §2 preflight 协议已有定义）。否则注释片段可以无限次骗过 guard。
3. **不需要改动**：wrangler.toml（§2.2/§2.3 各项配置正确，改动反而引入风险）、functions/api/_site/events/index.js（实现完好，已导出 `default.fetch`）、package.json build（indexnow-key.txt 链路正常）、shipsite-check.yml。

## 5. `/indexnow-key.txt` 与首页不受影响的说明

- `/indexnow-key.txt`：由 package.json `build` 末段 `copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')` 复制进 `[assets] directory = "./dist"`；请求经 `run_worker_first` 进 Worker 后走 Worker 原有分发/`ASSETS` 静态命中，返回 200。修复点只新增 `/api/_site/events` 一个精确分支，不改 Worker 对静态路径的分发与回退，该文件路径行为不变。
- 首页 `/` 与其余静态页面：同样经 Worker 原有分发命中 `ASSETS`（或直接由 Worker 服务），修复分支不触及非 `/api/_site/events` 路径；此前各轮接线方案均以「其余请求照旧走原有分发与 ASSETS 回退」为约束（README.md §2 要点）。回归断言由既有脚本覆盖（§6）。

## 6. 验证口径（不由本任务自报，由运行时/CI 实测记录）

1. **预览 Worker 先实测**：`python3 build-evidence/events404-qa.py <预览域>`（或 wrangler dev 本地 127.0.0.1:8787）——POST `/api/_site/events` → 2xx `{"ok":true,"written":1}`，`GET ?recent=25` 命中本次 session 标记行（D1 写入证据），`/indexnow-key.txt` 200、首页与 sitemap 全量页面 200；
2. **合并上线后正式站实测**：`python3 build-evidence/events404-live-check.py`（POST 2xx + recent 命中 + GET 健康 2xx + `/api/health` + key 200 + 首页/核心页/sitemap 回归），RESULT PASS；
3. shipsite-deploy.yml 的 Post-deploy live QA 步骤由红转绿即为生效的 CI 侧记录。

## 7. 诚实边界

- `worker/worker.js` 全文**不在本任务可读快照中**（r1–r4 一贯如此，该路径从未被授予 Readable/Writable）；本文件对其失效形态（§3 三选一）不做唯一裁定，依据是：上线成功 + guard 通过 ⇒ 字符串在文件内；正式站与预览同现 JSON 404 ⇒ 分发不可达/无效。修复任务读取全文后以其真实路由形状为准，不必拘泥本报告伪代码。
- 本任务无命令执行与网络访问能力；未执行、也未声称任何 wrangler dev、curl、部署、提交或合并已发生。「线上/预览 404、16:42 切版本」引用 owner 会话记录；「QA 步骤应已变红」为基于 workflow 定义的推断，需以 Actions 运行记录核实。
- 本任务交付为纯文档（本文件）；未触碰 wrangler.toml、workflows、package.json、functions 逻辑、worker 代码与任何页面/文案，`/indexnow-key.txt` 产物链路不受影响。
