# d1-events-fix — 事件接口 503 storage_unavailable 根因与修复（notes）

- 任务：task_25f08a70232b4a989cb9「修复事件接口 D1 存储与生产表结构」
- 变更：上线回验补漏——事件接口 D1 存储（POST /api/_site/events 线上 503 {"error":"storage_unavailable"}）
- 基准提交：e8c052bf4c1cbf13a85ecaf85f3d391d0b3d9465
- 生产域名：https://tattooletter.site
- 关联：functions/api/_site/events/index.js（存储层重写）、migrations/0001_shipsite_events.sql（补 sid 列）、.github/workflows/shipsite-deploy.yml（新增生产 D1 迁移步骤）、wrangler.toml（binding 注释）
- 平行任务说明：首页 Clarity 标签/CSP 属另一任务（授权页面与 CSP 路径），本任务未触碰任何页面、文案与统计标签文件。

## 1. 事实链与根因

1. 正式站 POST /api/_site/events 返回 503 JSON（而非 404 not_found）：说明 events-404 四轮修复的入口分流已生效（functions/api/_middleware.js 精确分支出场），请求确实进入了 functions/api/_site/events/index.js 的 handlePost——503 是该实现自身「仅存储不可用时返回」的受控 JSON。
2. binding 名称核对：wrangler.toml `[[d1_databases]] binding = "DB"` 与 index.js 引用的 `env.DB` 一致；绑定缺失确实是 handlePost 首个 503 分支（`!env.DB`），但绑定声明在部署配置中存在且由 shipsite-deploy.yml 随 `wrangler deploy` 下发——除非线上 Worker 产物早于绑定声明（该情形随下一次流水线部署自动消除）。
3. 存储层缺陷（主根因，代码级）：上一版 ensureTable 用 `d1.exec()` 执行多行 CREATE TABLE。D1 客户端 API 契约：`exec()` 把输入按换行拆成逐条语句（文档明示 exec 仅用于一次性/开发用途），多行建表被拆成「CREATE TABLE IF NOT EXISTS site_events (」等逐行碎片 → 语法错误 → 写入路径每次抛错 → 统一 503 storage_unavailable。该路径在 404 修复落地前从未被执行过（此前线上是路由 404），503 正是路由打通后第一次真实触达存储层暴露的缺陷。
4. 表结构契约缺口：plan 契约与 migrations/0001_shipsite_events.sql 定义的是 shipsite_events（id='evt_'+16hex、props、occurred_at、occurred_at 索引），而上一版实现写的是另一张自愈表 site_events（自增 id、session/meta/ts）；且部署流水线此前没有任何 d1 migrations apply 步骤，迁移从未应用到生产 D1。

## 2. 本轮修复

1. functions/api/_site/events/index.js 存储层重写：
   - 建表/建索引/清理全部改用 `prepare(...).run()` 单语句（不再用 exec），与迁移文件同构；
   - 表改为契约的 shipsite_events（id/name/path/props/occurred_at/sid），id 服务端生成 'evt_'+16 hex，occurred_at 服务端 ISO（不信任客户端时钟）；
   - 保留自愈：表不存在 → 重建；旧表缺 sid 列 → ALTER TABLE ADD COLUMN 后重试；
   - 请求兼容：session→sid、meta→props 旧别名照收；?recent= 返回行附 session/meta/ts/created_at 别名，既有 QA 脚本（build-evidence/events404-*.py 按 session 标记断言）不断链；
   - checkout_started/checkout_completed/purchase/refund 一律 400 不落库（plan 契约：这四个事件只由 Worker 内部代码直写 D1，id 以 evs_ 开头）；
   - 每访客每分钟限流（x-shipsite-qa-visit 头优先，KV RATELIMIT，120/分钟）与 90 天保留清理均尽力而为、失败放行，绝不把限流/清理故障表现为 503。
2. migrations/0001_shipsite_events.sql 补 sid 列（plan 契约：session 模式且访客同意后携带，其余为空），并注明本迁移此前从未被流水线应用过、故直接修订本文件而非新增 0002；若某环境已按旧版建表，接口自愈 ALTER 兜底。
3. .github/workflows/shipsite-deploy.yml 在 deploy 之前新增 "Apply D1 migrations to production" 步骤：`npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote`（凭据仍走既有 Secrets，与部署同一 wrangler 版本），落实任务验收「部署流水线包含生产 D1 迁移应用」。
4. wrangler.toml 仅补注释：binding "DB" ↔ env.DB 一致、迁移目录与流水线步骤指引（零行为变更）。

## 3. 验证口径（由运行时 / repository CI 执行记录，本文件不自报）

本地 miniflare（wrangler dev，127.0.0.1:8787）：

```bash
npm run build && npm run dev
# 有效事件 → 2xx {"ok":true,"written":1}
curl -sS -i -X POST http://127.0.0.1:8787/api/_site/events \
  -H 'Content-Type: application/json' \
  --data '{"name":"page_view","path":"/","sid":"qa-local","props":{"style":"gothic"}}'
# 落库复核 → events[0].name=page_view（旧行别名 session/meta/ts/created_at 同在）
curl -sS 'http://127.0.0.1:8787/api/_site/events?recent=1'
# 契约边界：非法 name → 400；保留事件名 checkout_completed → 400；DELETE → 405
curl -sS -o /dev/null -w '%{http_code}\n' -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' --data '{"name":"bad name!"}'
curl -sS -o /dev/null -w '%{http_code}\n' -X POST http://127.0.0.1:8787/api/_site/events -H 'Content-Type: application/json' --data '{"name":"checkout_completed"}'
curl -sS -o /dev/null -w '%{http_code}\n' -X DELETE http://127.0.0.1:8787/api/_site/events
```

- 迁移直验（可选）：`npx wrangler d1 migrations apply tattoo-lettering-db --local` 后重复上面 POST；自愈建表使未跑迁移的库同样 2xx。
- 生产：合并后 shipsite-deploy.yml 先 `d1 migrations apply --remote` 再 `deploy`，随后既有 Post-deploy live QA（build-evidence/events404-qa.py）断言 POST 2xx + ?recent 命中；线上回验由运行时/CI 记录。

## 4. 边界与诚实声明

- 本任务未执行、也未声称任何 wrangler dev/curl/迁移/部署/提交已完成；§3 为执行协议，实测由运行时 / repository CI 执行并记录。
- 正式站「binding 是否已在现网生效」无法从仓库断言：若线上 Worker 产物早于绑定声明，503 会持续到下一次流水线部署；仓库侧（wrangler.toml + workflow）已保证下一次部署带上绑定与迁移。
- D1 `exec()` 按换行拆分语句的结论依据 D1 客户端 API 文档契约；即使某运行时对该多行语句恰好宽容，prepare().run() + 迁移同构也是本任务验收（契约表 + 可应用迁移）的必要改动。
- 旧表 site_events 与其历史行不会被本改动删除（无破坏性迁移）；上一轮文档（events-404-fix/**、functions README）中「site_events 为最终表名」的结论被本任务按 plan 契约推翻，以本文件与迁移为准；同目录 README.md 不在本任务 Writable，未同步修订。
- package.json 与 build-evidence/ 的 QA 脚本均不在本任务 Writable/可读快照，兼容性以文档断言为准并保留旧字段别名兜底；workflow 的 Post-deploy live QA 属 deploy 后步骤，不在「repository CI build check」范围内。
- wrangler.jsonc 不存在于仓库，任务文本中的「wrangler.toml 或 wrangler.jsonc」按 wrangler.toml 处理。
