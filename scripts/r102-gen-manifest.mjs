#!/usr/bin/env node
// r102-gen-manifest.mjs — regenerate fonts/license-manifest.md from LICENSE_MANIFEST
// (src/fonts.js source of truth, C2 白名单 all OFL-1.1 via Google Fonts).
// The R8 fetch-time manifest had 24 rows vs 36 in code; build now reconciles from code.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LICENSE_MANIFEST } from '../src/fonts.js';

const ROOT = join(dirname(dirname(fileURLToPath(import.meta.url))));
const FONTS_DIR = join(ROOT, 'fonts');

const TODAY = new Date().toISOString().slice(0, 10);
const specUrl = (f) => 'https://fonts.google.com/specimen/' + encodeURIComponent(f);
const licRef = 'https://openfontlicense.org/open-font-license-official-faq/';

const lines = [];
lines.push('# fonts/license-manifest.md — tattoo-lettering-generator 字体许可清单（墨盾 C2 白名单制 / PRD §7.4）');
lines.push('');
lines.push(`下载日期：2026-10-08（原始获取）· 本清单构建时由 src/fonts.js LICENSE_MANIFEST 再生成（R10.2，${TODAY}）· 子集：latin (woff2, self-hosted) · 全部命中白名单第 1 类（OFL-1.1 via Google Fonts）`);
lines.push('');
lines.push('| 字体 | 来源 URL | License | 下载日期 | License 文件 |');
lines.push('| --- | --- | --- | --- | --- |');
for (const r of LICENSE_MANIFEST) {
  lines.push(`| ${r.family} | ${specUrl(r.family)} | ${r.license} | 2026-10-08 | ${licRef} |`);
}
lines.push('');
lines.push('规则落地：');
lines.push('');
lines.push('- 仅自托管 woff2 渲染预览与导出 PNG/SVG（OFL 安全路径）；**不提供任何 .ttf/.otf 原文件下载**（含未来付费层，PRD §7.3）。');
lines.push('- 只用原字重、不分发修改版字体文件，无 RFN 冲突。');
lines.push('- 若日后引入付费商用字体包，回墨盾增补授权核验后再入此清单。');
lines.push('- 每个风格详情弹窗（tool.js style detail modal）逐字体标注 License（OFL-1.1 + 本清单链接）；About 页公开来源口径。');

const out = join(FONTS_DIR, 'license-manifest.md');
const prev = readFileSync(out, 'utf8');
const next = lines.join('\n') + '\n';
if (prev !== next) { writeFileSync(out, next); console.log(`license-manifest.md regenerated: ${LICENSE_MANIFEST.length} font rows`); }
else console.log(`license-manifest.md up to date: ${LICENSE_MANIFEST.length} font rows`);
