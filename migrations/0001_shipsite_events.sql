-- 0001_shipsite_events.sql — shipsite_events：站点事件记录（change: 统计装到正式站）
-- 依据 read_plan('owner-accounts.md') 'Events'：访问与关键动作经 POST /api/_site/events
-- 逐条落库——id = 'evt_' + 16 hex（服务端 crypto 随机，不由客户端提交），
-- occurred_at = 服务端 ISO 8601 UTC（不信任客户端时钟）。checkout_started /
-- checkout_completed / purchase / refund 只由 Worker 内部代码（结账路由与支付 webhook）
-- 直写本表（id 以 evs_ 开头），事件路由对这四个名字一律 400 且不落库。
-- wrangler 默认 migrations 目录即 migrations/，无需改 wrangler.toml。
-- 生产应用：.github/workflows/shipsite-deploy.yml 在 deploy 前执行
--   npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote
-- 同一 D1 库同时覆盖 preview（workers.dev）与 production（tattooletter.site）。
-- d1-events-fix（task_25f08a70232b4a989cb9）：补 sid 列——plan 契约：session 模式且访客
-- 同意后由页面携带的访问 id，其余为空。本迁移此前从未被任何流水线应用过（旧端点实现写的是
-- 另一张自愈表 site_events，且 workflow 无迁移步骤），故直接修订本文件而非新增 0002；
-- 若某环境已按旧版建过本表（无 sid 列），接口自愈逻辑会在写入报错时 ALTER TABLE 补列重试。
CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY,   -- 'evt_' + 16 hex（crypto 随机）
  name        TEXT NOT NULL,      -- 事件名（^[a-z][a-z0-9_]{1,39}$，如 page_view）
  path        TEXT NOT NULL,      -- 事件发生页路径（'/' 开头，无空白）
  props       TEXT,               -- JSON 对象字符串（少量短标量，可空）
  occurred_at TEXT NOT NULL,      -- ISO 8601 UTC（服务端时钟）
  sid         TEXT                -- 访问 id（session 模式且同意后携带；其余为空）
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_time ON shipsite_events(occurred_at);
