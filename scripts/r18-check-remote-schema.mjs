#!/usr/bin/env node
// r18-check-remote-schema.mjs — 确认远程 D1 waitlist 表列（R18 迁移是否已执行）
import { execFileSync } from 'node:child_process';
const out = execFileSync('node', ['/usr/local/lib/node_modules/wrangler/bin/wrangler.js',
  'd1', 'execute', 'tattoo-lettering-db', '--remote', '--json', '--command',
  'SELECT name, type FROM pragma_table_info("waitlist")'], { encoding: 'utf8', timeout: 120000 });
const j = JSON.parse(out);
console.log(j[0].results.map(r => `${r.name}:${r.type}`).join('\n'));
