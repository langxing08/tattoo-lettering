// r119-verify.mjs — R11.9 runtime acceptance over raw CDP (pattern from r116-verify.mjs).
// 320×568 all card pages: Zoom collapsed to ⤢ glyph (font-size:0 + ::before 12px),
// aria-label intact, both buttons ≥44×44, button overflow vs card frame = 0, page overflow-x = 0.
// 360×740 boundary (still collapsed) + 390×844 / 1280×900 regression (label "⤢ Zoom" restored).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../build-evidence/r119-cdp.json', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8939;
const PAGES = ['/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/',
  '/old-english-tattoo-lettering/', '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/tattoo-font-generator-copy-and-paste/'];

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
  `--user-data-dir=/tmp/r119-chrome-${Date.now()}`, 'about:blank',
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
  const out = { cards: 0, copyText: 0, ariaLabels: 0, glyphShown: 0, overflows: 0, under44: 0,
    heightDiffs: [], docOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    zoomFont: null, zoomBeforeContent: '', zoomBeforeFont: null, zoomLabel: '', copyW: null, zoomW: null, copyH: null, zoomH: null };
  for (const card of document.querySelectorAll('.card')) {
    const cr = card.getBoundingClientRect();
    const copy = card.querySelector('.mini.copy'), zoom = card.querySelector('.mini.zoom');
    if (!copy || !zoom) continue;
    out.cards++;
    const cs = getComputedStyle(copy), zs = getComputedStyle(zoom);
    const zb = getComputedStyle(zoom, '::before');
    if (copy.textContent.trim() && cs.fontSize !== '0px') out.copyText++;
    if ((zoom.getAttribute('aria-label') || '').trim()) out.ariaLabels++;
    if (zb.content && /⤢/.test(zb.content)) out.glyphShown++;
    out.heightDiffs.push(Math.abs(copy.getBoundingClientRect().height - zoom.getBoundingClientRect().height));
    for (const b of [copy, zoom]) {
      const br = b.getBoundingClientRect();
      if (br.right > cr.right + 0.5 || br.left < cr.left - 0.5) out.overflows++;
      if (br.width < 43.5 || br.height < 43.5) out.under44++;
      if (b === copy) { out.copyW = br.width; out.copyH = br.height; }
      else { out.zoomW = br.width; out.zoomH = br.height; }
    }
    out.zoomFont = zs.fontSize; out.zoomBeforeContent = zb.content; out.zoomBeforeFont = zb.fontSize;
    out.zoomLabel = zoom.textContent.trim();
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
for (const p of PAGES) results.push(await measure(p, 320, 568, true));
results.push(await measure('/', 360, 740, true));   // boundary: still collapsed
results.push(await measure('/', 390, 844, true));   // regression: label restored
results.push(await measure('/', 1280, 900, false)); // desktop regression

writeFileSync(OUT, JSON.stringify(results, null, 2));

let fails = 0;
const log = (pass, msg) => { console.log((pass ? 'PASS' : 'FAIL') + ' ' + msg); if (!pass) fails++; };
for (const r of results) {
  if (r.cards === 0) { console.log(`SKIP ${r.path} ${r.viewport} (no cards)`); continue; }
  const collapsed = r.viewport.startsWith('320') || r.viewport.startsWith('360');
  log(r.docOverflowX === 0, `${r.path} ${r.viewport}: page overflow-x ${r.docOverflowX}px`);
  log(r.overflows === 0, `${r.path} ${r.viewport}: button-outside-card-frame ${r.overflows}/${r.cards * 2}`);
  log(r.ariaLabels === r.cards, `${r.path} ${r.viewport}: Zoom aria-label ${r.ariaLabels}/${r.cards}`);
  if (!r.viewport.startsWith('1280')) log(r.under44 === 0, `${r.path} ${r.viewport}: Copy/Zoom hit area ≥44px (violations ${r.under44})`);
  log(r.maxHeightDiff < 2, `${r.path} ${r.viewport}: Copy/Zoom height diff ${r.maxHeightDiff.toFixed(2)}px (Copy ${r.copyH.toFixed(1)}×${r.copyW.toFixed(1)}, Zoom ${r.zoomH.toFixed(1)}×${r.zoomW.toFixed(1)})`);
  if (collapsed) {
    log(r.zoomFont === '0px', `${r.path} ${r.viewport}: Zoom text node hidden (font-size ${r.zoomFont})`);
    log(r.glyphShown === r.cards, `${r.path} ${r.viewport}: ⤢ glyph via ::before ${r.glyphShown}/${r.cards} (before font ${r.zoomBeforeFont})`);
    log(r.zoomW <= 60, `${r.path} ${r.viewport}: collapsed Zoom width ${r.zoomW.toFixed(1)}px ≤ 60px`);
  } else {
    log(r.zoomLabel === '⤢ Zoom', `${r.path} ${r.viewport}: Zoom label "${r.zoomLabel}" restored, font ${r.zoomFont}`);
    log(r.zoomFont !== '0px', `${r.path} ${r.viewport}: no icon-collapse above 360px`);
  }
}
console.log(fails === 0 ? '\nR11.9 ALL CDP CHECKS PASSED' : `\n${fails} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(fails ? 1 : 0);
