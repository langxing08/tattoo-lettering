// r116-verify.mjs — R11.6 runtime acceptance over raw CDP (pattern from r102-e2e.mjs).
// 390×844 all card pages: Copy/Zoom visible text, height diff <2px, aria-label, ≥44px tall, overflow 0.
// 360×740 stress + 1280×900 desktop regression (label "⤢ Zoom" unchanged, no icon-collapse).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../build-evidence/r116-cdp.json', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8936;
const PAGES = ['/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/',
  '/old-english-tattoo-lettering/', '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/',
  '/tattoo-font-generator-copy-and-paste/'];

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
  `--user-data-dir=/tmp/r116-chrome-${Date.now()}`, 'about:blank',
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

const MEASURE = `JSON.stringify((() => {
  const out = { cards: 0, copyText: 0, zoomText: 0, ariaLabels: 0, heightDiffs: [], overflows: 0,
    copyH: null, zoomH: null, copyW: null, zoomW: null, zoomLabel: '', zoomFont: null, copyFont: null,
    docOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  for (const card of document.querySelectorAll('.card')) {
    const cr = card.getBoundingClientRect();
    const copy = card.querySelector('.mini.copy'), zoom = card.querySelector('.mini.zoom');
    if (!copy || !zoom) continue;
    out.cards++;
    const cs = getComputedStyle(copy), zs = getComputedStyle(zoom);
    const cText = copy.textContent.trim(), zText = zoom.textContent.trim();
    if (cText && cs.fontSize !== '0px' && cs.display !== 'none') out.copyText++;
    if (zText && zs.fontSize !== '0px' && zs.display !== 'none') out.zoomText++;
    if ((zoom.getAttribute('aria-label') || '').trim()) out.ariaLabels++;
    const ch = copy.getBoundingClientRect().height, zh = zoom.getBoundingClientRect().height;
    out.heightDiffs.push(Math.abs(ch - zh));
    out.copyH = ch; out.zoomH = zh;
    out.copyW = copy.getBoundingClientRect().width; out.zoomW = zoom.getBoundingClientRect().width;
    out.zoomLabel = zText; out.zoomFont = zs.fontSize; out.copyFont = cs.fontSize;
    for (const b of [copy, zoom]) {
      const br = b.getBoundingClientRect();
      if (br.right > cr.right + 0.5 || br.left < cr.left - 0.5) out.overflows++;
    }
  }
  out.maxHeightDiff = out.heightDiffs.length ? Math.max(...out.heightDiffs) : 0;
  return out;
})())`;

async function measure(path, w, h, mobile) {
  await psend('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
  await psend('Page.navigate', { url: `http://127.0.0.1:${PORT}${path}` });
  await new Promise(r => setTimeout(r, 900));
  const r = await psend('Runtime.evaluate', { expression: MEASURE, returnByValue: true });
  return { path, viewport: `${w}x${h}`, ...JSON.parse(r.result.value) };
}

const results = [];
for (const p of PAGES) results.push(await measure(p, 390, 844, true));
results.push(await measure('/', 360, 740, true));
results.push(await measure('/', 1280, 900, false));

writeFileSync(OUT, JSON.stringify(results, null, 2));

let fails = 0;
const log = (pass, msg) => { console.log((pass ? 'PASS' : 'FAIL') + ' ' + msg); if (!pass) fails++; };
for (const r of results) {
  if (r.cards === 0) { console.log(`SKIP ${r.path} ${r.viewport} (no cards)`); continue; }
  log(r.docOverflowX === 0, `${r.path} ${r.viewport}: page overflow-x ${r.docOverflowX}px`);
  if (r.viewport.startsWith('1280')) {
    log(r.zoomLabel === '⤢ Zoom', `${r.path} ${r.viewport}: desktop Zoom label "${r.zoomLabel}" unchanged`);
    log(r.overflows === 0, `${r.path} ${r.viewport}: desktop button overflow ${r.overflows}`);
    continue;
  }
  log(r.copyText === r.cards, `${r.path} ${r.viewport}: Copy visible text ${r.copyText}/${r.cards}`);
  // R11.9 supersedes R11.6 at <=360px: Zoom visually collapses to the ⤢ glyph
  // (font-size:0 + ::before), aria-label keeps the accessible name — checked in
  // r119-verify.mjs. Text-label assertions here only apply to 361-860px.
  if (!r.viewport.startsWith('360')) log(r.zoomText === r.cards, `${r.path} ${r.viewport}: Zoom visible text ${r.zoomText}/${r.cards} (label "${r.zoomLabel}")`);
  if (!r.viewport.startsWith('360')) log(r.copyFont === r.zoomFont, `${r.path} ${r.viewport}: same font-size (Copy ${r.copyFont}, Zoom ${r.zoomFont})`);
  log(r.ariaLabels === r.cards, `${r.path} ${r.viewport}: Zoom aria-label ${r.ariaLabels}/${r.cards}`);
  log(r.maxHeightDiff < 2, `${r.path} ${r.viewport}: height diff ${r.maxHeightDiff.toFixed(2)}px < 2px (Copy ${r.copyH.toFixed(1)}×${r.copyW.toFixed(1)}, Zoom ${r.zoomH.toFixed(1)}×${r.zoomW.toFixed(1)})`);
  log(r.copyH >= 43.5 && r.zoomH >= 43.5, `${r.path} ${r.viewport}: both ≥44px tall`);
  log(r.overflows === 0, `${r.path} ${r.viewport}: button overflow ${r.overflows}`);
}
console.log(fails === 0 ? '\nR11.6 ALL CDP CHECKS PASSED' : `\n${fails} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(fails ? 1 : 0);
