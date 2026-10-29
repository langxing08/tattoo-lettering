// r116-shot.mjs — capture 390px home screenshot (evidence for owner review)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../../build-evidence/r116-mobile-390.png', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8937;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = join(DIST, p.replace(/^\//, ''));
  if (existsSync(fp)) { res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' }); res.end(readFileSync(fp)); }
  else { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(PORT, r));
const chrome = spawn(CHROME, [`--remote-debugging-port=0`, '--headless=new', '--no-sandbox', '--disable-gpu', `--user-data-dir=/tmp/r116-shot-${Date.now()}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => { const t = setTimeout(res, 10000); chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } }); });
const ws = new WebSocket(wsUrl);
await new Promise(res => ws.addEventListener('open', res));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(res => ps.addEventListener('open', res));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && spending.has(m.id)) { spending.get(m.id)(m.result ?? m.error); spending.delete(m.id); } });
await psend('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await psend('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
await new Promise(r => setTimeout(r, 2500));
// scroll the first card row into view
await psend('Runtime.evaluate', { expression: `document.querySelector('.grid').scrollIntoView(); window.scrollBy(0, 40)` });
await new Promise(r => setTimeout(r, 600));
const shot = await psend('Page.captureScreenshot', { format: 'png' });
writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
console.log('wrote', OUT);
chrome.kill('SIGKILL'); server.close(); process.exit(0);
