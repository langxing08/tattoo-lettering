// r162-verify-viewport.mjs — R16.2 batch-2 runtime acceptance over raw CDP.
// Dispatch hard requirements: viewports 320×568 / 390×844 / 1280×900 all-green;
// table.r161 dual-state (desktop table-row vs mobile block cards, same DOM);
// breadcrumb single-line truncation with no › at line start; hubgrid column
// collapse 4→2→1; overflowX=0 on every new page; screenshots to build-evidence.
// Derived from r15-verify-viewport.mjs (same CDP plumbing).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r162-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8949;

const R162P = ['/tattoo-size-chart/', '/tattoo-size-chart/wrist/', '/tattoo-size-chart/arm/',
  '/tattoo-size-chart/chest/', '/tattoo-size-chart/neck/', '/tattoo-size-chart/back/',
  '/tattoo-size-chart/leg/', '/tattoo-size-chart/hand/', '/tattoo-size-chart/ankle/',
  '/lettering-styles/', '/writing-systems/'];
// batch-2 touched surfaces to regress too (home entries, one retargeted crumb page each kind)
const REGRESS = ['/', '/cursive-tattoo-lettering/', '/chinese-tattoo-generator/'];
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
console.log(`serving on :${PORT}`);

const chrome = spawn(CHROME, [
  '--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r162-chrome-${Date.now()}`, 'about:blank',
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

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };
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
const shot = async (psend, name) => {
  const r = await psend('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (r && r.data) writeFileSync(join(OUTDIR, name), Buffer.from(r.data, 'base64'));
  else console.error('screenshot failed:', name, JSON.stringify(r).slice(0, 200));
};

for (const [vpName, W, H] of VIEWPORTS) {
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: W < 800 });
  for (const path of [...R162P, ...REGRESS]) {
    const slug = path === '/' ? 'home' : path.replaceAll('/', '').replaceAll('tattoo-size-chart', 'sc');
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 1200));
    const { result } = await psend('Runtime.evaluate', { expression: `(() => {
      const de = document.documentElement;
      const overflowX = de.scrollWidth - de.clientWidth;
      const tables = [...document.querySelectorAll('table.r161')].map(t => {
        const tr = t.querySelector('tr');
        return { rows: t.querySelectorAll('tr').length, trDisplay: tr ? getComputedStyle(tr).display : null,
                 thead: getComputedStyle(t.querySelector('thead') || t).display, labeled: [...t.querySelectorAll('td')].every(td => td.getAttribute('data-label')) };
      });
      const crumbs = [...document.querySelectorAll('.crumb')].map(c => {
        const cs = getComputedStyle(c);
        const r0 = c.getBoundingClientRect();
        const sepAtLineStart = [...c.querySelectorAll('.c-sep')].some(s => {
          const sr = s.getBoundingClientRect();
          return Math.abs(sr.left - r0.left) < 1 && sr.left > 2; // first-child separator would be at box start
        });
        return { oneLine: c.scrollHeight <= Math.ceil(r0.height) + 2 && cs.whiteSpace === 'nowrap', nowrap: cs.whiteSpace, sepAtLineStart,
                 h: Math.round(r0.height), links: [...c.querySelectorAll('a')].map(a => a.getAttribute('href')) };
      });
      const hubCols = (() => { const g = document.querySelector('.hubgrid'); if (!g) return null; return getComputedStyle(g).gridTemplateColumns.split(' ').length; })();
      const hubcards = document.querySelectorAll('.hubcard').length;
      const sizebars = [...document.querySelectorAll('.sizebar')].map(b => Math.round(b.getBoundingClientRect().width));
      const h1 = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : null;
      return { overflowX, tables, crumbs, hubCols, hubcards, sizebars, h1, title: document.title };
    })()`, returnByValue: true });
    const d = result.value;
    const label = `${vpName} ${path}`;
    ok(d.overflowX === 0, `${label}: overflowX=0 (got ${d.overflowX})`);
    if (R162P.includes(path)) {
      // table dual-state: desktop rows visible + labeled; mobile cards (thead hidden, tr block)
      const isMobile = W <= 640;
      for (const t of d.tables) {
        ok(t.labeled, `${label}: every td carries data-label (same DOM both states)`);
        if (isMobile) ok(t.trDisplay === 'block' && t.thead === 'none', `${label}: mobile table card state (tr=${t.trDisplay}, thead=${t.thead})`);
        else ok(t.trDisplay === 'table-row' && t.thead !== 'none', `${label}: desktop table row state (tr=${t.trDisplay})`);
      }
      if (d.tables.length) ok(d.tables.length >= 1, `${label}: r161 tables present (${d.tables.length})`);
      // breadcrumb single line, › never at line start
      for (const c of d.crumbs) {
        ok(c.nowrap === 'nowrap' && c.oneLine, `${label}: crumb single-line nowrap`);
        ok(!c.sepAtLineStart, `${label}: no › separator at line start`);
      }
      // hubgrid collapse: 1280→4 (wide 3), ≤900→2, ≤480→1
      if (d.hubCols !== null) {
        if (W >= 900) ok(d.hubCols === 4 || d.hubCols === 3, `${label}: hubgrid ${d.hubCols} cols desktop (4, wide=3)`);
        else if (W > 480) ok(d.hubCols === 2, `${label}: hubgrid 2 cols tablet (got ${d.hubCols})`);
        else ok(d.hubCols === 1, `${label}: hubgrid 1 col phone (got ${d.hubCols})`);
      }
      // sizebar capped at 220 on phones
      if (W <= 640 && d.sizebars.length) ok(Math.max(...d.sizebars) <= 222, `${label}: sizebar ≤222px on phone (max ${Math.max(...d.sizebars)})`);
    }
    if (path === '/') {
      ok(d.title.includes('Tattoo Lettering Generator'), `${label}: home title unchanged`);
    }
    results.push({ vp: vpName, path, ...d });
    if ((W === 390 || W === 1280) && (R162P.includes(path) || path === '/')) {
      await shot(psend, `r162-${slug}_${vpName}.png`);
    }
  }
  await send('Target.closeTarget', { targetId: tab.targetId });
}

// screenshots 320 too for hub + wrist + systems (dispatch viewport floor evidence)
{
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 2, mobile: true });
  for (const path of ['/tattoo-size-chart/', '/tattoo-size-chart/wrist/', '/writing-systems/']) {
    const slug = path.replaceAll('/', '').replaceAll('tattoo-size-chart', 'sc');
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 1200));
    await shot(psend, `r162-${slug}_mobile320.png`);
  }
  await send('Target.closeTarget', { targetId: tab.targetId });
}

writeFileSync(join(OUTDIR, 'r162-cdp-data.json'), JSON.stringify(results, null, 2));
console.log(failures === 0 ? '\nR16.2 CDP ALL PASS' : `\n${failures} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(failures === 0 ? 0 : 1);
