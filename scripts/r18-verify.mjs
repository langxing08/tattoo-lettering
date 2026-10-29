// r18-verify.mjs — R18 (t_44b1dba5) runtime acceptance over raw CDP.
// Dispatch hard requirements:
//   - four viewports 320/390/768/1280 × waitlist modal open → overflowX = 0
//   - modal shows the feature line ("You are waiting for" semantics: feature name + why)
//   - POST /api/waitlist body carries feature (fetch intercepted — no network)
//   - all three opener paths verified: footer signal link (data-feature),
//     style-detail modal button (data-control), ladder CTA (generic)
//   - legal page (about) footer signal opens the modal too (tool.js now shipped there)
// Screenshots (DPR2) to build-evidence/r18-cdp/.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r18-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8962;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.md': 'text/plain' };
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
  `--user-data-dir=/tmp/r18-chrome-${Date.now()}`, 'about:blank',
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
  else console.error('screenshot failed:', name);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = async (psend, code) => (await psend('Runtime.evaluate', { expression: code, returnByValue: true })).result.value;

const VIEWPORTS = [
  ['m320', 320, 568], ['m390', 390, 844], ['t768', 768, 1024], ['d1280', 1280, 900],
];

for (const [vpName, W, H] of VIEWPORTS) {
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: W < 800 });
  const label = vpName;

  // ---------- home: footer signal link (data-feature=hi_res) ----------
  await psend('Page.navigate', { url: `http://localhost:${PORT}/` });
  await sleep(1000);
  for (let w = 0; w < 20; w++) { if (await ev(psend, `!!document.querySelector('footer [data-cta=waitlist][data-feature=hi_res]')`)) break; await sleep(150); }

  // intercept fetch before any submit
  await ev(psend, `window.__r18fetch = []; window.fetch = (u, o) => { window.__r18fetch.push({ u: String(u), body: o && o.body }); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) }); };`);

  const sigOk = await ev(psend, `(() => { const a = document.querySelector('footer [data-cta=waitlist][data-feature=hi_res]'); if (!a) return 'no-link'; a.click(); return 'clicked'; })()`);
  await sleep(250);
  let d = await ev(psend, `(() => { const m = document.querySelector('.modal.wl'); const f = document.getElementById('wl-feature'); return { open: !!m, feat: f ? f.textContent : null, head: m ? m.querySelector('.nm').textContent : null, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth }; })()`);
  ok(sigOk === 'clicked' && d.open, `${label}: footer signal hi_res opens waitlist modal`);
  ok(d.feat && d.feat.includes('Hi-res, no watermark'), `${label}: modal feature line shows "Hi-res, no watermark" (got=${JSON.stringify(d.feat)})`);
  ok(d.head === 'Join the waitlist', `${label}: modal mhead = Join the waitlist (got=${d.head})`);
  ok(d.overflowX === 0, `${label}: overflowX=0 with modal open (got=${d.overflowX})`);
  if (W === 390 || W === 1280) await shot(psend, `r18-home_${vpName}_footer-hires.png`);

  // submit → captured body carries feature=hi_res（requestSubmit 触发表单原生
  // submit 处理器；dispatchEvent(Event) 不会——而 Production 代码正是 requestSubmit）
  await ev(psend, `(() => { const m = document.querySelector('.modal.wl'); m.querySelector('input[name=email]').value = 'r18-cdp@example.com'; const f = m.querySelector('form'); if (f.requestSubmit) f.requestSubmit(); else f.querySelector('button[type=submit]').click(); })()`);
  await sleep(300);
  const body = await ev(psend, `(() => { const hit = (window.__r18fetch || []).find(x => String(x.u).indexOf('/api/waitlist') >= 0); return hit ? JSON.parse(hit.body) : null; })()`);
  ok(body && body.feature === 'hi_res' && body.source_page === '/', `${label}: POST body feature=hi_res source_page=/ (got=${JSON.stringify(body)})`);

  await ev(psend, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(150);

  // ---------- home: style-detail modal button (data-control=true_size_svg) ----------
  await ev(psend, `(() => { const z = document.querySelector('.card .zoom'); if (z) z.click(); })()`);
  await sleep(300);
  const styleOpened = await ev(psend, `!!document.querySelector('.modal:not(.wl)')`);
  ok(styleOpened, `${label}: style detail modal opens from card zoom`);
  await ev(psend, `(() => { const b = document.querySelector('.modal [data-act=waitlist][data-control=true_size_svg]'); if (b) b.click(); })()`);
  await sleep(250);
  d = await ev(psend, `(() => { const m = document.querySelector('.modal.wl'); const f = document.getElementById('wl-feature'); return { open: !!m, feat: f ? f.textContent : null, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth }; })()`);
  ok(d.open && d.feat && d.feat.includes('True-size SVG'), `${label}: style-detail waitlist btn shows "True-size SVG" (got=${JSON.stringify(d.feat)})`);
  ok(d.overflowX === 0, `${label}: overflowX=0 with waitlist modal over style modal`);
  if (W === 390 || W === 1280) await shot(psend, `r18-home_${vpName}_style-truesize.png`);
  await ev(psend, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(150);

  // ---------- home: ladder CTA → generic ----------
  await ev(psend, `(() => { const a = document.querySelector('[data-cta=waitlist][data-source=ladder]'); if (a) a.click(); })()`);
  await sleep(250);
  d = await ev(psend, `(() => { const m = document.querySelector('.modal.wl'); const f = document.getElementById('wl-feature'); return { open: !!m, feat: f ? f.textContent : null, head: m ? m.querySelector('.nm').textContent : null }; })()`);
  ok(d.open && d.feat && d.feat.includes('Print-ready files'), `${label}: ladder CTA → generic feature line (got=${JSON.stringify(d.feat)})`);
  ok(d.head === 'Print-ready files', `${label}: generic modal mhead stays "Print-ready files" (got=${d.head})`);
  await ev(psend, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(150);

  // ---------- culture page (celtic): photo_mockup row exists in style modal ----------
  await psend('Page.navigate', { url: `http://localhost:${PORT}/celtic-tattoo-lettering/` });
  await sleep(1000);
  await ev(psend, `window.__r18fetch = []; window.fetch = (u, o) => { window.__r18fetch.push({ u: String(u), body: o && o.body }); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) }); };`);
  await ev(psend, `(() => { const z = document.querySelector('.card .zoom'); if (z) z.click(); })()`);
  await sleep(300);
  const pmRow = await ev(psend, `(() => { const b = document.querySelector('.modal [data-act=waitlist][data-control=photo_mockup]'); if (!b) return null; b.click(); return true; })()`);
  await sleep(250);
  d = await ev(psend, `(() => { const f = document.getElementById('wl-feature'); return f ? f.textContent : null; })()`);
  ok(pmRow === true && d && d.includes('On-skin photo preview'), `${label}: photo_mockup (B2 信号) row + feature line on celtic (got=${JSON.stringify(d)})`);
  await ev(psend, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(150);

  // ---------- legal page (about): footer signal opens modal (tool.js shipped) ----------
  await psend('Page.navigate', { url: `http://localhost:${PORT}/about/` });
  await sleep(1000);
  const aboutOpened = await ev(psend, `(() => { const a = document.querySelector('footer [data-cta=waitlist][data-feature=photo_mockup]'); if (!a) return 'no-link'; a.click(); return 'clicked'; })()`);
  await sleep(250);
  d = await ev(psend, `(() => { const m = document.querySelector('.modal.wl'); const f = document.getElementById('wl-feature'); return { open: !!m, feat: f ? f.textContent : null, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth }; })()`);
  ok(aboutOpened === 'clicked' && d.open && d.feat && d.feat.includes('On-skin photo preview'), `${label}: about footer signal photo_mockup opens modal (got=${JSON.stringify(d.feat)})`);
  ok(d.overflowX === 0, `${label}: about overflowX=0 with modal open`);
  if (W === 390 || W === 1280) await shot(psend, `r18-about_${vpName}_footer-photomockup.png`);
}

chrome.kill('SIGKILL');
server.close();
console.log(failures === 0 ? `\nALL R18 CDP CHECKS PASSED (${VIEWPORTS.length} viewports × 4 opener paths)` : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
