// r15-verify-viewport.mjs — R15 culture cluster runtime acceptance over raw CDP.
// Four viewports (320/360/390/1280): overflowX=0, chips ≥44px touch targets on mobile,
// arabic RTL computed direction, verified bar presence, home chips grouping layout,
// ambigram rotate interaction. Screenshots per culture page (mobile 390 + desktop 1280).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r15-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8937;
const CULTURE = ['/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/arabic-tattoo-generator/',
  '/viking-tattoo-generator/', '/ambigram-tattoo-generator/', '/tribal-tattoo-lettering/'];
const VIEWPORTS = [
  ['mobile320', 320, 700], ['mobile360', 360, 740], ['mobile390', 390, 844], ['desktop1280', 1280, 900],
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

const chrome = spawn(CHROME, [
  '--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r15-chrome-${Date.now()}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 15000);
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL no chrome ws url'); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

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
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };
const results = [];

// r116 pattern: page-level WebSocket per tab
async function newTab() {
  const r = await send('Target.createTarget', { url: 'about:blank' });
  if (!r || !r.targetId) { console.error('createTarget failed:', JSON.stringify(r)); process.exit(1); }
  const { targetId } = r;
  const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
  await new Promise(res => ps.addEventListener('open', res));
  let sid = 0; const spending = new Map();
  const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
  ps.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
  });
  // network events arrive on this socket (no sessionId in envelope)
  ps._netLog = [];
  ps.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    if (msg.method === 'Network.requestWillBeSent') ps._netLog.push(msg.params.request.url);
  });
  return { targetId, ps, psend };
}
const shot = async (psend, name) => {
  const r = await psend('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (r && r.data) writeFileSync(join(OUTDIR, name), Buffer.from(r.data, 'base64'));
  else console.error('screenshot failed:', name, JSON.stringify(r).slice(0, 200));
};

for (const [vpName, W, H] of VIEWPORTS) {
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Network.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: W < 800 });
  for (const path of ['/', ...CULTURE]) {
    const slug = path === '/' ? 'home' : path.replaceAll('/', '').replaceAll('-tattoo-generator', '').replaceAll('-tattoo-lettering', '');
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 1400));
    const { result } = await psend('Runtime.evaluate', { expression: `(() => {
      const de = document.documentElement;
      const overflowX = de.scrollWidth - de.clientWidth;
      const chips = [...document.querySelectorAll('.chip')].map(c => ({ t: c.textContent.trim(), h: Math.round(c.getBoundingClientRect().height), w: Math.round(c.getBoundingClientRect().width) }));
      const rtlSamps = [...document.querySelectorAll('.samp.rtl')].map(s => getComputedStyle(s).direction);
      const verified = !!document.querySelector('.verified');
      const glabels = [...document.querySelectorAll('.glabel')].map(g => g.textContent.trim());
      return { overflowX, chips, rtlSamps, verified, glabels, title: document.title };
    })()`, returnByValue: true });
    const data = result.value;
    const label = `${vpName} ${path}`;
    ok(data.overflowX === 0, `${label}: overflowX=0 (got ${data.overflowX})`);
    if (W < 800) {
      const shortChips = data.chips.filter(c => c.h < 44);
      ok(shortChips.length === 0, `${label}: all chips ≥44px touch target${shortChips.length ? ' — SHORT: ' + shortChips.map(c => c.t).join(',') : ''}`);
    }
    if (path === '/arabic-tattoo-generator/') {
      ok(data.rtlSamps.length >= 6 && data.rtlSamps.every(d => d === 'rtl'), `${label}: arabic samp computed direction=rtl ×${data.rtlSamps.length}`);
      ok(data.verified, `${label}: verified bar present`);
    }
    if (['/chinese-tattoo-generator/', '/kanji-tattoo-generator/'].includes(path)) ok(data.verified, `${label}: verified bar present`);
    if (path === '/') {
      ok(data.glabels.includes('Lettering Styles') && data.glabels.includes('Writing Systems'), `${label}: group labels rendered [${data.glabels.join('|')}]`);
      ok(data.chips.length === 15, `${label}: 15 chips (R15.6: All + Lettering 8 incl. Tribal + Writing 5; got ${data.chips.length})`);
    }
    results.push({ vp: vpName, path, ...data });
    // screenshots: one mobile (390) + one desktop (1280) per culture page + home
    if (W === 390 || W === 1280) await shot(psend, `r15-${slug}_${vpName}.png`);
  }
  await send('Target.closeTarget', { targetId: tab.targetId });
}

// ambigram rotate interaction (390 + 1280)
{
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await psend('Page.navigate', { url: `http://localhost:${PORT}/ambigram-tattoo-generator/` });
  await new Promise(r => setTimeout(r, 1400));
  const { result } = await psend('Runtime.evaluate', { expression: `(() => {
    const btn = [...document.querySelectorAll('button')].find(b => /Rotate 180/.test(b.textContent));
    if (!btn) return { found: false };
    btn.click();
    const v = document.querySelector('.amb-view .flipwrap');
    const before = v ? getComputedStyle(v).transform : null;
    return { found: true, transform: v ? getComputedStyle(v).transform : null, before };
  })()`, returnByValue: true });
  const clicked = result.value;
  ok(clicked.found, 'ambigram@390: rotate button found');
  ok(clicked.transform && clicked.transform !== 'none', `ambigram@390: rotate applies transform (got ${clicked.transform})`);
  await send('Target.closeTarget', { targetId: tab.targetId });
}

// runtime: no fonts.googleapis.com request across pages (大陆禁令) — collected via page socket net log
{
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Network.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const path of ['/', ...CULTURE]) {
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 1000));
  }
  await new Promise(r => setTimeout(r, 500));
  const gfonts = tab.ps._netLog.filter(u => /fonts\.googleapis\.com/.test(u));
  ok(gfonts.length === 0, `runtime: zero fonts.googleapis.com requests (got ${gfonts.length})${gfonts.length ? ' — ' + gfonts.slice(0, 3).join(' ,') : ''}`);
  await send('Target.closeTarget', { targetId: tab.targetId });
}

writeFileSync(join(OUTDIR, 'r15-cdp-data.json'), JSON.stringify(results, null, 2));
console.log(failures === 0 ? '\nR15 CDP ALL PASS' : `\n${failures} FAILURES`);
chrome.kill('SIGKILL'); server.close();
process.exit(failures === 0 ? 0 : 1);
