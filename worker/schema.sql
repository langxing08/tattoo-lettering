-- schema.sql — P0 D1: waitlist 单表 (moshu-backend-architecture-v0 §4.1)
-- R18 (t_44b1dba5): feature 列 — 分功能需求信号（枚举 TEXT，白名单归 worker/统计脚本；'
-- legacy_unknown' = feature 机制上线前的存量行，由下方迁移回填）。
CREATE TABLE IF NOT EXISTS waitlist (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL,
  source_page TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'active',
  feature     TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);

-- ===== R18 迁移（幂等，可重复执行；先加列、再回填存量）=====
-- 1) 加列（D1 ALTER TABLE ADD COLUMN 无 IF NOT EXISTS；列已存在时报错 → 忽略该错误即可）
--    ALTER TABLE waitlist ADD COLUMN feature TEXT;
-- 2) 存量回填：feature 机制上线前的行统一 legacy_unknown
--    UPDATE waitlist SET feature = 'legacy_unknown' WHERE feature IS NULL;
--
-- 迁移执行记录（若已执行）见 mojie-r18-waitlist-feature-v0.md §2。
-- 本地/新环境重建时上面的 CREATE TABLE 已含 feature 列，无需迁移。
