// r117-verify.mjs — R11.7 runtime acceptance over raw CDP (pattern from r116-verify.mjs).
// Zoom modal must stay closable on short viewports: owner measured .modal 802px tall
// vs 633px viewport → header (ESC ✕ close) clipped off-screen. Fix = max-height
// 100dvh-2rem (100svh fallback) + overflow:auto + safe center + sticky .mhead.
// Dispatch assertions (d): at 320×568 and 390×844, .x fully inside viewport
// (top≥0 AND bottom≤vh). Also verifies: modal opens, hint line present, sticky
// header after inner scroll, desktop 1280 regression (modal not squashed).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../../build-evidence/r117-modal-verify.json', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8938;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = join(DIST, p.replace(/^\//, ''));
  if (existsSync(fp)) { res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' }); res.end(readFileSync(fp)); }
  else { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(PORT, r));

const chrome = spawn(CHROME, [
  `--remote-debugging-port=0`, '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r117-chrome-${Date.now()}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 10000);
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL no chrome ws url'); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise(res => ws.addEventListener('open', res));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result ?? msg.error); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(res => ps.addEventListener('open', res));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
});
await psend('Runtime.enable');
await psend('Page.enable');
await psend('Network.enable');
await psend('Network.setBlockedURLs', { urls: ['*://googletagmanager.com/*', '*://google-analytics.com/*'] });

// open the zoom modal from the first card, measure modal + close button geometry,
// scroll inside the modal, re-measure, read the Copy-row hint, then close via .x
const MEASURE = `JSON.stringify((() => {
  const zoom = document.querySelector('.card .mini.zoom');
  if (!zoom) return { error: 'no zoom button' };
  zoom.click();
  const modal = document.querySelector('.overlay .modal');
  if (!modal) return { error: 'modal did not open' };
  const vh = window.innerHeight;
  const g = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), h: +r.height.toFixed(1), w: +r.width.toFixed(1),
      sticky: s.position, overflow: s.overflow, maxHeight: s.maxHeight, align: getComputedStyle(document.querySelector('.overlay')).alignItems }; };
  const x = modal.querySelector('.mhead .x');
  const mhead = modal.querySelector('.mhead');
  const before = { modal: g(modal), x: g(x), mhead: g(mhead), vh };
  // scroll the modal to its bottom — the sticky header must keep .x visible
  modal.scrollTop = modal.scrollHeight;
  const after = { x: g(x), mhead: g(mhead), scrollTop: modal.scrollTop, scrollHeight: modal.scrollHeight };
  const hint = modal.querySelector('.row .hint');
  const hintOk = hint ? /plain text/.test(hint.textContent) && /PNG\\/SVG/.test(hint.textContent) : false;
  const closed = (() => { x.click(); return !document.querySelector('.overlay .modal'); })();
  return { before, after, hintOk, closedByX: closed };
})())`;

async function measure(path, w, h, mobile) {
  await psend('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
  await psend('Page.navigate', { url: `http://127.0.0.1:${PORT}${path}` });
  await new Promise(r => setTimeout(r, 1200));
  const r = await psend('Runtime.evaluate', { expression: MEASURE, returnByValue: true });
  return { path, viewport: `${w}x${h}`, ...JSON.parse(r.result.value) };
}

const results = [];
for (const [w, h] of [[320, 568], [390, 844], [360, 640], [1280, 800]]) results.push(await measure('/', w, h, w < 800));
results.push(await measure('/chicano-tattoo-lettering/', 320, 568, true));
results.push(await measure('/tattoo-font-generator-copy-and-paste/', 390, 844, true)); // no cards → expect skip via error

writeFileSync(OUT, JSON.stringify(results, null, 2));

let fails = 0;
const log = (pass, msg) => { console.log((pass ? 'PASS' : 'FAIL') + ' ' + msg); if (!pass) fails++; };
for (const r of results) {
  const tag = `${r.path} ${r.viewport}`;
  if (r.error) { console.log(`SKIP ${tag} (${r.error})`); continue; }
  const { before, after, hintOk, closedByX } = r;
  // dispatch assertion (d): .x fully inside viewport — top≥0 AND bottom≤vh
  log(before.x.top >= 0, `${tag}: close .x top ${before.x.top} ≥ 0 (was -84 pre-fix on short vh)`);
  log(before.x.bottom <= before.vh, `${tag}: close .x bottom ${before.x.bottom} ≤ vh ${before.vh}`);
  // modal itself capped inside viewport
  log(before.modal.top >= -0.5 && before.modal.bottom <= before.vh + 0.5, `${tag}: modal box [${before.modal.top},${before.modal.bottom}] inside vh ${before.vh} (h=${before.modal.h})`);
  log(/calc|px$/.test(before.modal.maxHeight) && before.modal.maxHeight !== 'none', `${tag}: .modal max-height=${before.modal.maxHeight} (computed; calc resolves to px)`);
  log(before.modal.overflow === 'auto', `${tag}: .modal overflow=${before.modal.overflow}`);
  log(before.mhead.sticky === 'sticky', `${tag}: .mhead position=${before.mhead.sticky}`);
  // after scrolling to modal bottom, sticky header still pins .x at the top of view
  log(after.x.top >= 0 && after.x.bottom <= before.vh, `${tag}: after inner scroll .x still in view [${after.x.top},${after.x.bottom}]`);
  log(after.scrollTop > 0 || before.modal.h <= before.vh, `${tag}: modal scrolls internally (scrollTop ${after.scrollTop})`);
  log(hintOk, `${tag}: Copy-row hint present ("plain text … PNG/SVG")`);
  log(closedByX, `${tag}: modal closes via .x click`);
  if (r.viewport.startsWith('1280')) log(before.modal.h > 700, `${tag}: desktop modal not squashed (h=${before.modal.h})`);
}
console.log(fails === 0 ? '\nR11.7 ALL CDP CHECKS PASSED' : `\n${fails} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(fails ? 1 : 0);
