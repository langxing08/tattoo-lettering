# events-404-fix — 第二轮线上 404 根因诊断（只读）

- 任务：task_0e17a96625654b9d9585（只读诊断，风险 low）
- 变更：修复线上站点事件接口仍返回 404（chg_828c5039152149b69cd2）
- 基准提交：635f302ef2c1
- 生产域名：https://tattooletter.site
- 背景：上一轮改动 chg_01802ca3974d425baabd 已上线，`/indexnow-key.txt` 已返回 200（修复有效）；
  但 `POST /api/_site/events`（浏览器真实 POST）与 `GET /api/_site/events`（直连 GET）在正式站仍 404。
- 本轮新事实：**GET 也返回 404，且响应体是 JSON `{"error":"not_found"}`**。

## 1. 关键新证据：404 是 Worker 自己返回的 JSON，不是资产层 404 页

wrangler.toml 中 assets 段声明 `not_found_handling = "404-page"`——若请求落到了静态资产回退，
线上应返回 404-page HTML。而实测返回的是 JSON `{"error":"not_found"}`，且 `run_worker_first = true`
保证所有请求先经 Worker。两者结合可推出：

1. Worker 正常运行（`run_worker_first` 生效，部署链路无整体故障）；
2. Worker 内部存在一段 **`/api/**` 的路由分发/兜底逻辑**，对未匹配的 API 路径返回 JSON 404；
3. `/api/_site/events` 不在这段路由表内（或匹配条件写错），因此 GET 与 POST 双双命中
   同一个 JSON catch-all → 404 `{"error":"not_found"}`。

这与上一轮「functions 从未接线进 Worker」的推断一致，并且把责任收窄到了 Worker 源码的路由表本身。

## 2. 部署形态判定（不变，仍是 Workers 非 Pages）

wrangler.toml：`main = "worker/worker.js"`、`[assets] binding = "ASSETS" directory = "./dist"`、
`run_worker_first = true`、`routes = tattooletter.site/* 与 www.tattooletter.site/*`（zone routes）。
指定了 `main` 的 Workers 部署**不会自动挂载 `functions/` 目录**——`onRequestGet/onRequestPost`
导出是 Pages Functions 约定，在 Workers 形态下运行时不读取。

## 3. 三种假设逐一排查（本轮任务要求的覆盖面）

### 3.1 假设 A：_routes.json 路由排除 —— **排除，证据充分**

- 仓库文件索引中**不存在任何 `_routes.json`**（本任务 Readable 覆盖了 functions/api/_site/events/**、
  workflows、package.json、build-evidence/**、public/**，均无此文件；`_routes.json` 本身是
  Pages 专属机制，对本 Workers 部署无效）。
- wrangler.toml 的 `routes` 是 zone 级 Workers 路由（`pattern + zone_name`），控制的是
  「哪些域名流量进 Worker」，而非「Worker 内部路径分发」。tattooletter.site/* 已包含 API 路径，
  流量确实进了 Worker（第 1 节的 JSON 404 即证明）。
- 结论：404 与路由排除无关。

### 3.2 假设 B：构建产物未包含该 function —— **成立，是根因的承载机制**

- Workers 部署的代码产物 = 从 `main = worker/worker.js` 出发可静态/动态 import 到的模块集合，
  **不 import 就不打包、不部署**。`functions/api/_site/events/index.js` 没有被任何已上线入口
  import（见第 4 节），因此它根本不在部署产物里。
- 旁证（package.json）：本轮 `"build"` 脚本末尾已内联 `copyFileSync('public/indexnow-key.txt','dist/indexnow-key.txt')`——
  这正是 indexnow 文件 200 的原因（文件进入了 assets 的 dist）；但 build 产物对 `functions/`
  目录**没有任何复制或打包动作**，事件接口代码没有等价的进入产物的通道。
- 结论：产物缺 function 是事实，但它是「Worker 未 import」的结果而非独立根因；
  即使把它硬塞进 dist 也没用（资产层只会当静态文件，POST 仍不可路由）。

### 3.3 假设 C：函数绑定（D1/KV）缺失 —— **排除**

- wrangler.toml 已声明 `[[d1_databases]] binding = "DB"`（database_id b944260e-…）与
  `[[kv_namespaces]] binding = "RATELIMIT"`，绑定配置完好且属顶层 Worker，透传 env 即可用。
- 行为佐证：绑定缺失/初始化失败会让请求在函数内部抛错，表现为 500/503（events/index.js 自身
  还设计了 D1 异常时 503 JSON 兜底、非法 payload 400 JSON）；而线上是干净的 404 JSON，
  说明请求**在进入函数逻辑之前**就被路由层拒绝了——与绑定无关。
- 结论：绑定不是 404 的原因；修复后接线上线无需改 wrangler.toml 绑定。

## 4. 确切根因

**`worker/worker.js` 的 API 路由表没有 `/api/_site/events` 分支（或匹配路径写错），
未命中时落入 JSON `not_found` 兜底；同时该 Worker 从未 import
`functions/api/_site/events/index.js`，该函数代码不在部署产物中。**

证据链汇总：
1. 线上 GET/POST 均返回 JSON `{"error":"not_found"}` → 来自 Worker 路由 catch-all（第 1 节）；
2. 部署形态为 Workers+assets，functions 约定不生效（第 2 节）；
3. functions/api/_site/events/index.js 存在且实现完好（健康 GET、POST 校验写 D1、自愈建表、
   503 兜底，并导出 Workers 约定的 `default.fetch`），其文件头注释自证「若平台不自动挂载，
   需 worker 显式接线」——即当前 404 是预期内的未接线状态；
4. 同改动里 indexnow-key.txt 通过 build 显式复制后即恢复 200，反向证明「进产物才可达」，
   而 functions 代码没有任何进入产物的路径。

## 5. 修复建议（最小改动，供修复任务执行）

修改 `worker/worker.js`（不在本任务可读/可写范围，修复任务需先读全文确认路由表实际形状）：
在 API 分发段、**JSON `not_found` 兜底之前**加入分支：

```js
if (url.pathname === '/api/_site/events') {
  return (await import('../functions/api/_site/events/index.js')).default.fetch(request, env);
}
```

要点：
- 用 `default.fetch`（该文件已按 Workers 模块约定导出），不依赖 onRequest* 约定；
- `env` 透传，`env.DB`（D1，写 shipsite_events 表）与 `env.RATELIMIT`（KV）按 wrangler.toml 生效；
- import 相对路径按 worker/ 位于仓库根下一级推断为 `../functions/api/_site/events/index.js`，
  修复时以 worker.js 实际位置与打包配置为准；分支必须放在现有 `/api/**` JSON 兜底之前，
  否则仍会被 catch-all 抢先返回 404；
- **不需要改动**：wrangler.toml（绑定/run_worker_first/routes 均正确）、functions/api/_site/events/**、
  package.json build（indexnow 已恢复）、workflows。

## 6. 验证口径（不由本任务自报，由运行时/CI 实测记录）

- 正式站 `POST /api/_site/events` 提交有效事件返回 2xx，D1 表 `shipsite_events` 出现该行；
- `GET /api/_site/events` 健康检查 2xx（不再 404）；
- 首页及既有页面（/ 等）回归 200 无回退；
- `/indexnow-key.txt` 保持 200（本次改动不得触碰 build 脚本，避免回退）。

## 7. 诚实边界

- `worker/worker.js` 全文不在本任务可读快照中；第 1/4 节对其路由结构的描述来自线上 JSON 404
  行为 + wrangler.toml + functions 文件自述的反推。修复任务读取全文后若发现实际路由形状不同
  （例如已有分支但路径匹配错误、或 `not_found` JSON 兜底在别处），应以全文为准修正接线位置，
  不必拘泥本报告的伪代码形态。
- 本任务未做任何线上请求实测；「浏览器 POST/GET 返回 JSON 404」来自 owner 会话记录的线上事实。
