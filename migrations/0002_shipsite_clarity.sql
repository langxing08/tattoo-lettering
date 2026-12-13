-- 0002_shipsite_clarity.sql — site_settings：站点设置表 + Clarity 项目 id 回填
--（change: 统计装到正式站, task_0e66d778ce934852ba28）
-- Change 约定：Shipsite 不在本仓库管理 lib/site-config.json，官方提供的分析 id 存进
-- 站点自己的设置——即 Worker 已绑定的 D1（wrangler.toml [[d1_databases]]
-- binding = "DB"，database_name = "tattoo-lettering-db"）。本迁移与 0001 同目录，
-- 由 .github/workflows/shipsite-deploy.yml 的 "Apply D1 migrations" 步骤在 deploy 前
-- 应用（npx -y wrangler@4.129.1 d1 migrations apply tattoo-lettering-db --remote）；
-- wrangler 默认 migrations 目录即 migrations/，无需改 wrangler.toml。
-- 表：site_settings —— 站点级键值设置（key 主键，value 字符串值）。只建表/upsert
-- 设置行，不含任何删除或清理逻辑。
-- 行：clarity_id = 'zm54q263kj'（Shipsite settings 的 analyticsTags.clarity，
-- Microsoft Clarity 项目 id）。upsert 语义：重复应用安全；日后换 id 时以最新值
-- 覆盖同一行（ON CONFLICT DO UPDATE），绝不产生重复行。
-- 读取方：GET /api/_site/settings（worker/worker.js 的 handleSiteSettings）把本表
-- 以 JSON 提供给页面；客户端分析装载器 components/AnalyticsTags.tsx 初始化 Clarity
-- 时用 settings.clarity_id，不依赖打包配置文件。
CREATE TABLE IF NOT EXISTS site_settings (
  key   TEXT PRIMARY KEY,   -- 设置键，如 'clarity_id'
  value TEXT NOT NULL       -- 设置值（此处为 Clarity 项目 id）
);

INSERT INTO site_settings (key, value) VALUES ('clarity_id', 'zm54q263kj')
ON CONFLICT(key) DO UPDATE SET value = excluded.value;
