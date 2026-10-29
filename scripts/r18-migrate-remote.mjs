#!/usr/bin/env node
// r18-migrate-remote.mjs — R18 迁移步骤 2：存量回填 feature='legacy_unknown'（幂等）
import { execFileSync } from 'node:child_process';
const W = '/usr/local/lib/node_modules/wrangler/bin/wrangler.js';
const run = (sql) => JSON.parse(execFileSync('node', [W, 'd1', 'execute', 'tattoo-lettering-db',
  '--remote', '--json', '--command', sql], { encoding: 'utf8', timeout: 120000 }))[0];
const upd = run("UPDATE waitlist SET feature = 'legacy_unknown' WHERE feature IS NULL");
const sel = run("SELECT feature, COUNT(*) AS n FROM waitlist GROUP BY feature");
console.log('rows_written:', upd.meta.rows_written);
console.log(sel.results.map(r => `${r.feature}: ${r.n}`).join('\n'));
