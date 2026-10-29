// r139-watermark-render.mjs — R13.9 self-test part 1 (render via the REAL unit in dist/tool.js).
// Serves dist/, opens home in headless Chromium (self-hosted Space Mono actually loads),
// calls window.tlgWatermark.draw()/svgGroup() on flat 1200×1200 export canvases (dark/light),
// dumps PNGs + meta JSON to ../build-evidence/r139/ for the OCR/pixel pass (part 2, python).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = join(DIST, '..', '..', 'build-evidence', 'r139');
mkdirSync(OUT, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8943;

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
  '--user-data-dir=/tmp/r139-chrome-' + Date.now(), 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 10000);
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0].replace(/[^ -~]/g, ''); clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL no chrome ws url'); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

function mk(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const handlers = {};
  let queue = []; let open = false;
  ws.addEventListener('message', e => { const f = handlers.message; if (f) f(e.data); else queue.push(e.data); });
  ws.addEventListener('open', () => { open = true; });
  return { ws, onMessage(f) { handlers.message = f; const q = queue; queue = []; for (const m of q) f(m); }, ready: () => new Promise(res => { if (open) return res(); ws.addEventListener('open', () => res()); }), send: d => ws.send(d), close: () => ws.close() };
}

const b = mk(wsUrl);
await b.ready();
let bid = 0; const bpend = new Map();
b.onMessage(d => { const m = JSON.parse(d); if (m.id && bpend.has(m.id)) { bpend.get(m.id)(m.result || m.error); bpend.delete(m.id); } });
const bsend = (method, params = {}) => new Promise(res => { const i = ++bid; bpend.set(i, res); b.ws.send(JSON.stringify({ id: i, method, params })); });
const { targetId } = await bsend('Target.createTarget', { url: 'about:blank' });
const host = wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1');
const s = mk(`${host}/devtools/page/${targetId}`);
await s.ready();
let sid = 0; const spend = new Map();
s.onMessage(d => {
  const msg = JSON.parse(d);
  if (msg.id && spend.has(msg.id)) { spend.get(msg.id)(msg.result ?? msg.error); spend.delete(msg.id); }
});
const send = (method, params = {}) => new Promise(res => { const i = ++sid; spend.set(i, res); s.send(JSON.stringify({ id: i, method, params })); });

await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
await send('Network.setBlockedURLs', { urls: ['*://googletagmanager.com/*', '*://google-analytics.com/*', '*://fonts.googleapis.com/*', '*://fonts.gstatic.com/*'] });
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
await new Promise(r => setTimeout(r, 2500));

const r = await send('Runtime.evaluate', {
  returnByValue: true, awaitPromise: true,
  expression: `(async () => {
    const WM = window.tlgWatermark;
    if (!WM) return { error: 'tlgWatermark missing from tool.js' };
    try { await document.fonts.load("16px 'Space Mono'"); } catch (e) {}
    const shots = {};
    for (const [name, surf] of [['dark', '#F3EEE4'], ['light', '#14120E']]) {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 1200;
      const ctx = c.getContext('2d');
      ctx.fillStyle = surf; ctx.fillRect(0, 0, 1200, 1200);
      // demo glyph block — same zone as R13.3 spec samples (glyphs y ~230..830)
      ctx.fillStyle = surf === '#F3EEE4' ? '#14120E' : '#F3EEE4';
      ctx.font = "220px 'Cinzel Decorative', serif";
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Mia', 600, 430);
      ctx.save(); ctx.translate(600, 650); ctx.rotate(Math.PI); ctx.fillText('Mason', 0, 0); ctx.restore();
      const info = WM.draw(ctx, 1200, 1200, surf, null);
      shots[name] = { png: c.toDataURL('image/png'), ink: info.ink, fs: info.fontSize, ls: info.letterSpacing };
    }
    return {
      shots,
      svgG: WM.svgGroup(1200, 1200, '#F3EEE4', null),
      hasDraw: typeof WM.draw === 'function', hasSvg: typeof WM.svgGroup === 'function', hasInkFor: typeof WM.inkFor === 'function',
      inkLightSurf: WM.inkFor('#F3EEE4'), inkDarkSurf: WM.inkFor('#14120E'),
      params: { text: WM.params.text, opacity: WM.params.opacity, sizeRatio: WM.params.sizeRatio,
                minSizeRatio: WM.params.minSizeRatio, lsRatio: WM.params.lsRatio,
                inkDark: WM.params.inkDark, inkLight: WM.params.inkLight, lumThreshold: WM.params.lumThreshold }
    };
  })()`
});
if (r.exceptionDetails) { console.error('FAIL eval:', JSON.stringify(r.exceptionDetails).slice(0, 400)); chrome.kill('SIGKILL'); server.close(); process.exit(1); }
const meta = r.result.value;
if (meta.error) { console.error('FAIL', meta.error); chrome.kill('SIGKILL'); server.close(); process.exit(1); }

for (const [name, shot] of Object.entries(meta.shots)) {
  writeFileSync(join(OUT, `r139-${name}-ink-render.png`), Buffer.from(shot.png.split(',', 2)[1], 'base64'));
  delete shot.png;
}
writeFileSync(join(OUT, 'r139-meta.json'), JSON.stringify(meta, null, 2));
console.log('RENDER OK ->', OUT);

await bsend('Target.closeTarget', { targetId });
b.close(); s.close();
chrome.kill('SIGKILL');
server.close();
process.exit(0);
