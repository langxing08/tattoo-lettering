-- 0003_shipsite_settings.sql — site_settings：站点设置存储迁移（Clarity 项目 id）
-- （change: 统计装到正式站, task_101c78a870944add9cd6）
-- Change 约定：Shipsite 不在本仓库管理 lib/site-config.json，官方提供的分析 id 存进
-- 站点自己的设置——即 Worker 已绑定的 D1（wrangler.toml [[d1_databases]]
-- binding = "DB"，database_name = "tattoo-lettering-db"）。本迁移与 0001/0002 同目录，
-- 由 .github/workflows/shipsite-deploy.yml 的 "Apply D1 migrations" 步骤在 deploy 前应用
-- （npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote）；
-- wrangler 默认 migrations 目录即 migrations/，无需改 wrangler.toml。
-- 表：site_settings —— 站点级键值设置（key 主键，value 字符串值），与
-- 0002_shipsite_clarity.sql 的建表逐字同构。只建表/upsert 设置行，不含任何删除或清理逻辑。
-- 行：clarity_id = 'zm54q263kj'（Shipsite settings 的 analyticsTags.clarity，
-- Microsoft Clarity 项目 id）。幂等：CREATE TABLE IF NOT EXISTS + ON CONFLICT DO
-- UPDATE——重复应用安全、与 0002 的应用先后顺序无关（最终状态一致），绝不产生重复行。
-- 读取方：GET /api/_site/settings（worker/worker.js 的 handleSiteSettings）经同一
-- binding（env.DB）SELECT key, value FROM site_settings 后以 JSON 提供给页面；
-- 客户端分析装载器初始化 Clarity 时用 settings.clarity_id，不依赖打包配置文件。
CREATE TABLE IF NOT EXISTS site_settings (
  key   TEXT PRIMARY KEY,   -- 设置键，如 'clarity_id'
  value TEXT NOT NULL       -- 设置值（此处为 Clarity 项目 id）
);

INSERT INTO site_settings (key, value) VALUES ('clarity_id', 'zm54q263kj')
ON CONFLICT(key) DO UPDATE SET value = excluded.value;
