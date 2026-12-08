-- 0001_shipsite_events.sql — shipsite_events：站点事件记录（change: 统计装到正式站）
-- 依据 read_plan('owner-accounts.md') 'Events'：访问与关键动作经 POST /api/_site/events
-- （worker.js handleSiteEvent）逐条落库——id = 'evt_' + 16 hex（crypto 随机），
-- occurred_at = 服务端 ISO 8601 UTC（不信任客户端时钟）。
-- wrangler 默认 migrations 目录即 migrations/，无需改 wrangler.toml。
-- 应用（wrangler d1 migrations apply tattoo-lettering-db --remote）同时覆盖
-- preview（workers.dev）与 production（tattooletter.site）：两环境共用同一 D1 库。
CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY,   -- 'evt_' + 16 hex（crypto 随机）
  name        TEXT NOT NULL,      -- 事件名（^[a-z0-9_]{1,64}$，如 page_view）
  path        TEXT NOT NULL,      -- 事件发生页路径（'/' 开头，无空白）
  props       TEXT,               -- JSON 对象字符串（可空）
  occurred_at TEXT NOT NULL       -- ISO 8601 UTC（服务端时钟）
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_time ON shipsite_events(occurred_at);
