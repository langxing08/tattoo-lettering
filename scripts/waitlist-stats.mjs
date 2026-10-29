#!/usr/bin/env node
// waitlist-stats.mjs — R18 (t_44b1dba5): waitlist 分功能需求仪表盘。
// 从 D1 (tattoo-lettering-db) 读 waitlist 表，按 feature 计数（本周 +M / 累计 N /
// Top 排名），生成 Telegram 周报文本并推送到老板群 TG topic 64。
//
// cron 由墨帅配置（每周一晨）；本脚本可重复执行（幂等只读 + 一次性推送）。
//
// 用法:
//   node scripts/waitlist-stats.mjs            # 拉数 + 生成报告文本（stdout，不推送）
//   WAITLIST_STATS_TELEGRAM=1 node scripts/waitlist-stats.mjs   # 生成并推送 TG
//
// 环境变量（推送时必需；缺省只出文本）:
//   TELEGRAM_BOT_TOKEN  — 墨帅配置到 cron 的 secret，脚本不落盘
//   TELEGRAM_CHAT_ID    — 老板群 chat id
//   TELEGRAM_TOPIC_ID   — 缺省 64（派工指定）
//   CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN — wrangler d1 execute 所需
//     （沿用站点既有部署凭据；D1 database_id 见 wrangler.toml）
//
// 判距口径（PRD v1.2 §8.2 P1 触发判据）: waitlist 累计 ≥300 → 距 P1 的进度百分比。
// legacy_unknown = feature 机制上线前的存量行，单列不进 Top 排名。

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WRANGLER = '/usr/local/lib/node_modules/wrangler/bin/wrangler.js';
const DB_NAME = 'tattoo-lettering-db';
const DB_ID = (() => {
  const toml = readFileSync(join(ROOT, 'wrangler.toml'), 'utf8');
  const m = toml.match(/database_id\s*=\s*"([^"]+)"/);
  if (!m) throw new Error('wrangler.toml: database_id not found');
  return m[1];
})();

// feature ID ↔ 展示名（必须与 worker.js FEATURE_WHITELIST 逐字对齐 — verify.mjs §11c 守卫）
const FEATURES = {
  true_size_svg:  'True-size SVG',
  stencil_outline:'Stencil outline',
  mirror_transfer:'Mirror / transfer flip',
  hi_res:         'Hi-res, no watermark',
  photo_mockup:   'On-skin photo preview (B2 信号)',
  b2_ai_image:    'AI photo preview (B2 预留)',
  generic:        '未指定功能（页面级 CTA）',
};
const P1_THRESHOLD = 300; // PRD v1.2 §8.2

function q(sql) {
  // --json 输出单行 JSON 数组；-remote 只读生产 D1
  const out = execFileSync('node', [WRANGLER, 'd1', 'execute', DB_NAME,
    '--remote', '--json', '--command', sql], { encoding: 'utf8', timeout: 120000 });
  const j = JSON.parse(out);
  return j[0].results || [];
}

const rows = q('SELECT feature, created_at FROM waitlist');
const now = new Date();
// 本周 = 最近 7 个完整天（今天 00:00 UTC 起往前 7 天，周一口径由 cron 调度保证）
const dayMs = 86400000;
const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
const weekStart = todayStart - 7 * dayMs;

const total = { all: rows.length, week: 0, legacy: 0 };
const agg = {}; // feature → {total, week}
for (const f of Object.keys(FEATURES)) agg[f] = { total: 0, week: 0 };
for (const r of rows) {
  const f = r.feature;
  const created = r.created_at ? Date.parse(r.created_at) : NaN;
  const inWeek = !Number.isNaN(created) && created >= weekStart;
  if (inWeek) total.week++;
  if (!f || f === 'legacy_unknown') { total.legacy++; continue; }
  if (!agg[f]) agg[f] = { total: 0, week: 0 }; // 未知枚举（不应出现）也计数展示
  agg[f].total++;
  if (inWeek) agg[f].week++;
}

const ranked = Object.entries(agg).filter(([, c]) => c.total > 0 || c.week > 0)
  .sort((a, b) => (b[1].total - a[1].total) || (b[1].week - a[1].week));
const knownTotal = ranked.reduce((s, [, c]) => s + c.total, 0);

const pct = Math.min(100, Math.round((total.all / P1_THRESHOLD) * 100));
const dateStr = now.toISOString().slice(0, 10);
const top5 = ranked.slice(0, 5).map(([f, c], i) =>
  `${i + 1}. ${FEATURES[f] || f} — 累计 ${c.total}${c.week ? `（本周 +${c.week}）` : ''}`).join('\n');

const report =
`📋 Waitlist 需求仪表盘 · ${dateStr}

累计提交 ${total.all} 条（本周 +${total.week}）
距 P1 触发判据（waitlist ≥${P1_THRESHOLD}）：${total.all >= P1_THRESHOLD ? '✅ 已达标' : `${total.all}/${P1_THRESHOLD}（${pct}%）`}

功能 Top${Math.min(5, ranked.length)}：
${top5 || '（暂无分功能数据）'}

${total.legacy ? `存量未分类 ${total.legacy} 条（feature 机制上线前，legacy_unknown）\n` : ''}口径：按 D1 waitlist 表 feature 列统计；generic = 无功能上下文的入口。`;

console.log(report);

// --- Telegram 推送（opt-in）---
if (process.env.WAITLIST_STATS_TELEGRAM === '1') {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const topicId = process.env.TELEGRAM_TOPIC_ID || '64';
  if (!token || !chatId) {
    console.error('\n[waitlist-stats] WAITLIST_STATS_TELEGRAM=1 但缺 TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID — 只输出文本，未推送。');
    process.exit(2);
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      message_thread_id: Number(topicId),
      text: report,
      disable_web_page_preview: true,
    }),
  });
  const j = await res.json();
  if (!res.ok || !j.ok) {
    console.error(`[waitlist-stats] Telegram 推送失败: HTTP ${res.status} ${JSON.stringify(j)}`);
    process.exit(3);
  }
  console.log(`\n[waitlist-stats] 已推送 Telegram chat=${chatId} topic=${topicId} message_id=${j.result.message_id}`);
}
