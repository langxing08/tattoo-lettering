// r102-e2e.mjs — R10.2 runtime acceptance: legal pages + 390w overflow + console errors + modal license row.
// Drives system Chromium over raw CDP (no playwright lib). Serves dist/ statically.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
// Node ≥22 ships a native WebSocket client — no ws dependency needed.

const DIST = new URL('../dist/', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8931;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/markdown', '.txt': 'text/plain', '.xml': 'application/xml' };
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
  '--user-data-dir=/tmp/r102-chrome-' + Date.now(), 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 10000); // hard cap even if stderr parse fails
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0].replace(/[^ -~]/g, ''); clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL no chrome ws url'); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

const results = [];
const consoleErrors = [];

async function withTab(fn) {
  const mk = (url) => {
    const ws = new WebSocket(url);
    const handlers = {};
    let queue = []; let open = false;
    ws.addEventListener('message', e => { const f = handlers.message; if (f) f(e.data); else queue.push(e.data); });
    ws.addEventListener('open', () => { open = true; });
    return {
      ws,
      onMessage(f) { handlers.message = f; const q = queue; queue = []; for (const m of q) f(m); },
      ready: () => new Promise(res => { if (open) return res(); ws.addEventListener('open', () => res()); }),
      send: d => ws.send(d),
      close: () => ws.close(),
    };
  };
  const ws = mk(wsUrl);
  await ws.ready();
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onMessage(d => {
    const msg = JSON.parse(d);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result || msg.error); pending.delete(msg.id); }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 120));
    if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push('EXC ' + (msg.params.exceptionDetails.text || '').slice(0, 120));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const s = mk(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId); // page-level session
  await s.ready();
  let sid = 0; const spending = new Map();
  const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); s.send(JSON.stringify({ id: i, method, params })); });
  s.onMessage(d => {
    const msg = JSON.parse(d);
    if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 120));
    if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push('EXC ' + (msg.params.exceptionDetails.text || '').slice(0, 120));
  });
  await psend('Runtime.enable');
  await psend('Page.enable');
  // block external requests (site only calls GA/googletagmanager when GA_ID configured) — keep console clean
  await psend('Network.enable');
  await psend('Network.setBlockedURLs', { urls: ['*://googletagmanager.com/*', '*://google-analytics.com/*', '*://fonts.googleapis.com/*', '*://fonts.gstatic.com/*'] });
  const out = await fn(psend);
  await send('Target.closeTarget', { targetId });
  ws.close(); s.close();
  return out;
}

const PAGES = ['/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/', '/old-english-tattoo-lettering/', '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/tattoo-font-generator-copy-and-paste/', '/about/', '/privacy/', '/terms/', '/contact/'];

const data = await withTab(async (send) => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const rows = [];
  for (const p of PAGES) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${p}` });
    await new Promise(r => setTimeout(r, 500));
    const r = await send('Runtime.evaluate', { expression: `JSON.stringify({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})`, returnByValue: true });
    if (!r || !r.result || r.result.value === undefined) throw new Error('eval failed @' + p + ': ' + JSON.stringify(r).slice(0, 200));
    const m = JSON.parse(r.result.value);
    rows.push({ page: p, overflow_px: m.sw - m.cw });
  }
  // modal license row test on home
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  await new Promise(r => setTimeout(r, 2500));
  const modalTest = await send('Runtime.evaluate', {
    expression: `(() => { try {
      const btn = document.querySelector('.card .zoom');
      btn.click();
      const lic = document.querySelector('.modal .lic');
      return JSON.stringify({
        modalOpen: !!document.querySelector('.modal'),
        licText: lic ? lic.textContent.trim().slice(0, 140) : null,
        licLink: lic ? lic.querySelector('a').getAttribute('href') : null,
      });
    } catch (e) { return JSON.stringify({ error: String(e) }); } })()`, returnByValue: true });
  const mdFetch = await send('Runtime.evaluate', { expression: `fetch('/fonts/license-manifest.md').then(r => r.status)`, returnByValue: true, awaitPromise: true });
  return { rows, modal: JSON.parse(modalTest.result.value), manifestStatus: mdFetch.result.value };
});

for (const r of data.rows) results.push(`${r.overflow_px === 0 ? 'PASS' : 'FAIL'} overflow ${r.overflow_px}px @390 ${r.page}`);
results.push(`${data.modal.licText && data.modal.licText.includes('SIL Open Font License 1.1') ? 'PASS' : 'FAIL'} modal license line: ${JSON.stringify(data.modal.licText)}`);
results.push(`${data.modal.licLink === '/fonts/license-manifest.md' ? 'PASS' : 'FAIL'} modal manifest link: ${data.modal.licLink}`);
results.push(`${data.manifestStatus === 200 ? 'PASS' : 'FAIL'} license-manifest.md reachable (HTTP ${data.manifestStatus})`);
results.push(`${consoleErrors.length === 0 ? 'PASS' : 'FAIL'} console errors: ${consoleErrors.length === 0 ? '0' : JSON.stringify(consoleErrors.slice(0, 5))}`);

console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(failed === 0 ? '\nE2E ALL PASS' : `\n${failed} E2E FAILURES`);

chrome.kill('SIGKILL');
server.close();
process.exit(failed === 0 ? 0 : 1);
