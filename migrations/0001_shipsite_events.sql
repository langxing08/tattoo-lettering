-- 0001_shipsite_events.sql — events-api：站点事件记录表
-- 约定（docs/owner-accounts.md "Events"）：id = 'evt_' + 16 hex；
-- name = page_view / read_plan 关键事件；path = 事件发生页面路径；
-- props = 事件属性 JSON 文本；occurred_at = 事件发生时刻（ISO 8601）。
-- 幂等，可重复执行（预览与生产均适用）：
--   npx wrangler d1 migrations apply DB --local    # 本地/预览（wrangler dev）
--   npx wrangler d1 migrations apply DB --remote   # 生产
CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  path        TEXT,
  props       TEXT,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events(occurred_at);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name ON shipsite_events(name);
