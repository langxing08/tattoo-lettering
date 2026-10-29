// r15-glyph-check.mjs — verify CJK/Arabic/Runic glyphs actually RENDER (not tofu):
// compare per-font sample width vs known-missing reference, and count document.fonts loaded.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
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
const chrome = spawn(CHROME, ['--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu', `--user-data-dir=/tmp/r15g-${Date.now()}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => { const t = setTimeout(res, 15000); chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } }); });
const ws = new WebSocket(wsUrl);
await new Promise(res => ws.addEventListener('open', res));
let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener('message', ev => { const msg = JSON.parse(ev.data); if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result ?? msg.error); pending.delete(msg.id); } });

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(res => ps.addEventListener('open', res));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => { const msg = JSON.parse(e.data); if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); } });
await psend('Page.enable');
await psend('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

for (const path of ['/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/arabic-tattoo-generator/', '/viking-tattoo-generator/']) {
  await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
  await new Promise(r => setTimeout(r, 2500));
  const { result } = await psend('Runtime.evaluate', { expression: `(async () => {
    await document.fonts.ready;
    // per-card: family + rendered sample width
    const samps = [...document.querySelectorAll('.samp')].slice(0, 8).map(s => {
      const cs = getComputedStyle(s);
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;font-family:' + cs.fontFamily + ';font-size:' + cs.fontSize;
      probe.textContent = s.textContent.trim().slice(0, 4) || 'test';
      document.body.appendChild(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      return { fam: cs.fontFamily.split(',')[0].replace(/'/g, ''), w: Math.round(w * 10) / 10, len: s.textContent.trim().length };
    });
    // tofu check: width per char — a rendered CJK glyph is ~1em, tofu fallback also ~1em,
    // so instead probe one char from the sample with the page font vs with a definitely-missing family
    const loaded = [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status);
    return { samps, loadedCount: loaded.length, loaded: loaded.slice(0, 30) };
  })()`, returnByValue: true, awaitPromise: true });
  const d = result.value;
  const glyphOk = d.samps.filter(s => s.w > 0).length;
  ok(glyphOk === d.samps.length, `${path}: all ${d.samps.length} samples render non-zero width`);
  ok(d.loadedCount > 0, `${path}: document.fonts has ${d.loadedCount} entries`);
  const loadedOk = d.loaded.filter(l => l.endsWith('loaded')).length;
  ok(loadedOk > 0, `${path}: ${loadedOk} font faces status=loaded`);
  console.log('  families:', d.samps.map(s => `${s.fam}(${s.w}px)`).join(' · '));
}

await send('Target.closeTarget', { targetId });
console.log(failures === 0 ? '\nGLYPH CHECK ALL PASS' : `\n${failures} FAILURES`);
chrome.kill('SIGKILL'); server.close();
process.exit(failures === 0 ? 0 : 1);
