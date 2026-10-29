// r25-verify-viewport.mjs — R25g (t_3b0a2d6b) runtime viewport acceptance over raw CDP.
// Born from the R25e rework item 6 + suggestion #3: verify.mjs had NO viewport
// assertion, so the /rune-tattoo-meanings/ mobile overflow (24 .rune-mean tables
// inheriting table{min-width:640px}) shipped through. This script is spawned by
// verify.mjs so `node scripts/verify.mjs` now fails loudly on any viewport overflow.
// Plumbing derived from r162-verify-viewport.mjs.
// Checks: 7 R25-cluster pages × 3 viewports (320×568 / 390×844 / 1280×900):
//   - documentElement.scrollWidth − clientWidth === 0 (no horizontal overflow)
//   - rune page: 24 .rune-mean tables, computed min-width === '0px'
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r25g-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8953;

const PAGES = ['/rune-tattoo-meanings/', '/celtic-tattoo-meanings/', '/viking-tattoo-generator/',
  '/kanji-tattoo-generator/', '/chinese-tattoo-generator/', '/celtic-tattoo-lettering/', '/writing-systems/',
  // R27c (t_74caf335): new tool pages + home (nav N1 widened the Writing Systems
  // dropdown site-wide; home carries the chip grid the batch must NOT appear in)
  '/korean-tattoo-generator/', '/greek-tattoo-generator/', '/'];
const VIEWPORTS = [
  ['mobile320', 320, 568], ['mobile390', 390, 844], ['desktop1280', 1280, 900],
];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = join(DIST, p.replace(/^\//, ''));
  if (existsSync(fp)) { res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' }); res.end(readFileSync(fp)); }
  else { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(PORT, r));

if (!existsSync(CHROME)) {
  console.log('FAIL r25 viewport: chrome binary missing at ' + CHROME);
  server.close();
  process.exit(1);
}

const chrome = spawn(CHROME, [
  '--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r25g-chrome-${Date.now()}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 15000);
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL r25 viewport: no chrome ws url'); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise(res => ws.addEventListener('open', res));
let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, { res, rej });
  ws.send(JSON.stringify({ id: i, method, params }));
});
ws.addEventListener('message', ev => {
  let msg; try { msg = JSON.parse(ev.data); } catch { return; }
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id).res(msg.result ?? msg.error); pending.delete(msg.id); }
});

let failures = 0;
let checks = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); checks++; if (!cond) failures++; };
const results = [];

async function newTab() {
  const r = await send('Target.createTarget', { url: 'about:blank' });
  const { targetId } = r;
  const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
  await new Promise(res => ps.addEventListener('open', res));
  let sid = 0; const spending = new Map();
  const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
  ps.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
  });
  return { targetId, ps, psend };
}

for (const [vpName, W, H] of VIEWPORTS) {
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: W < 800 });
  for (const path of PAGES) {
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 1200));
    const { result } = await psend('Runtime.evaluate', { expression: `(() => {
      const de = document.documentElement;
      const runeTables = [...document.querySelectorAll('table.rune-mean')].map(t => ({
        minW: getComputedStyle(t).minWidth, w: Math.round(t.getBoundingClientRect().width),
        overflow: Math.round(t.scrollWidth - t.clientWidth),
      }));
      return { overflowX: de.scrollWidth - de.clientWidth, scrollW: de.scrollWidth, clientW: de.clientWidth, runeTables };
    })()`, returnByValue: true });
    const d = result.value;
    const label = `${vpName} ${path}`;
    ok(d.overflowX === 0, `r25 viewport ${label}: scrollWidth−clientWidth=0 (got ${d.scrollW}−${d.clientW}=${d.overflowX})`);
    if (path === '/rune-tattoo-meanings/') {
      ok(d.runeTables.length === 24, `r25 viewport ${label}: 24 .rune-mean tables (got ${d.runeTables.length})`);
      const allReset = d.runeTables.every(t => t.minW === '0px');
      ok(allReset, `r25 viewport ${label}: every .rune-mean computed min-width=0px`);
      const noneWide = d.runeTables.every(t => t.w <= d.clientW);
      ok(noneWide, `r25 viewport ${label}: no .rune-mean wider than viewport (max ${d.runeTables.length ? Math.max(...d.runeTables.map(t => t.w)) : 0}px vs ${d.clientW}px)`);
    }
    results.push({ vp: vpName, path, ...d });
  }
  await send('Target.closeTarget', { targetId: tab.targetId });
}

writeFileSync(join(OUTDIR, 'r25g-viewport-results.json'), JSON.stringify(results, null, 2));
console.log(`r25 viewport: ${checks - failures}/${checks} checks over ${PAGES.length} pages × ${VIEWPORTS.length} viewports`);
console.log(failures === 0 ? 'r25 viewport ALL PASS' : `r25 viewport ${failures} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(failures === 0 ? 0 : 1);
