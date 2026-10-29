// r173-verify.mjs — R17.3 (t_16459aa9): desktop nav vertical alignment acceptance.
// Dispatch acceptance (moshuai):
//   - CDP-measure the FOUR top-level nav items' text textTop at 1280 and 1440
//     desktop widths → spread ≤ 1px (all four: 2 grpbtns + Size Chart + Copy&Paste)
//   - hover state: red underline block same size (no height shift), text stays put
//   - regression: mobile drawer (390px) — plain links keep drawer layout, no 61px boxes
//   - regression: grpmenu dropdown links unaffected
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r173-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8963;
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
  `--user-data-dir=/tmp/r173-chrome-${Date.now()}`, 'about:blank',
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
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
});

let results = [], fails = 0;
const ok = (cond, label) => { results.push(`${cond ? 'PASS' : 'FAIL'} ${label}`); if (!cond) fails++; };

async function newPage() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
  await new Promise(res => ps.addEventListener('open', res));
  let sid = 0; const spending = new Map();
  const tsend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
  ps.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
  });
  await tsend('Page.enable'); await tsend('Runtime.enable');
  return { ps, tsend, targetId };
}

// textTop measurement: for each of the four top-level items, take the first text
// node's client rect .top (viewport coords). For grpbtns the first text node is
// "Lettering Styles" / "Writing Systems"; for <a> it's the whole text.
const MEASURE = `(() => {
  const items = [];
  const nav = document.querySelector('nav.main');
  for (const el of nav.children) {
    if (el.classList.contains('ngrp')) {
      const btn = el.querySelector('.grpbtn');
      const tn = [...btn.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      const r = document.createRange(); r.selectNodeContents(tn);
      const tr = r.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      items.push({ kind: 'grpbtn', label: tn.textContent.trim(), textTop: +tr.top.toFixed(2), textBottom: +tr.bottom.toFixed(2), boxTop: +br.top.toFixed(2), boxH: +br.height.toFixed(2) });
    } else if (el.tagName === 'A') {
      const r = el.getBoundingClientRect();
      const tn = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      const rg = document.createRange(); rg.selectNodeContents(tn);
      const tr = rg.getBoundingClientRect();
      items.push({ kind: 'link', label: el.textContent.trim(), textTop: +tr.top.toFixed(2), textBottom: +tr.bottom.toFixed(2), boxTop: +r.top.toFixed(2), boxH: +r.height.toFixed(2) });
    }
  }
  return items;
})()`;

async function ev(tsend, expr) {
  const r = await tsend('Runtime.evaluate', { expression: expr, returnByValue: true });
  return r.result.value;
}

const PAGES = ['/', '/celtic-tattoo-lettering/', '/tattoo-size-chart/'];

for (const [W, H] of [[1280, 900], [1440, 900]]) {
  const { sid, tsend, targetId } = await newPage();
  for (const path of PAGES) {
    await tsend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await tsend('Page.navigate', { url: `http://127.0.0.1:${PORT}${path}` });
    await new Promise(r => setTimeout(r, 700));
    const items = await ev(tsend, MEASURE);
    const tops = items.map(i => i.textTop);
    const spread = Math.max(...tops) - Math.min(...tops);
    ok(items.length === 4, `${W} ${path}: four top-level items (got ${items.length})`);
    ok(spread <= 1, `${W} ${path}: textTop spread ${spread.toFixed(2)}px ≤ 1 [${tops.join(', ')}]`);
    // boxes: all four same height (±1px) and same boxTop
    const hs = items.map(i => i.boxH), bts = items.map(i => i.boxTop);
    const hSpread = Math.max(...hs) - Math.min(...hs);
    const btSpread = Math.max(...bts) - Math.min(...bts);
    ok(hSpread <= 1 && btSpread <= 1, `${W} ${path}: box h/top aligned (hSpread=${hSpread.toFixed(2)} topSpread=${btSpread.toFixed(2)})`);

    // hover: measure Size Chart box before/after hover — no size shift, underline red
    if (path === '/' ) {
      const before = await ev(tsend, `(() => { const a=[...document.querySelectorAll('nav.main>a')][0]; const r=a.getBoundingClientRect(); const cs=getComputedStyle(a); return {h:r.height, bb:cs.borderBottomColor, bt:cs.borderBottomWidth}; })()`);
      await tsend('Runtime.evaluate', { expression: `document.querySelectorAll('nav.main>a')[0].matches(':hover')` });
      // force hover via CDP Input events at element center
      const rect = await ev(tsend, `(() => { const r=document.querySelectorAll('nav.main>a')[0].getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2}; })()`);
      await tsend('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y, button: 'none', pointerType: 'mouse' });
      await new Promise(r => setTimeout(r, 250));
      const after = await ev(tsend, `(() => { const a=[...document.querySelectorAll('nav.main>a')][0]; const r=a.getBoundingClientRect(); const cs=getComputedStyle(a); const top=document.querySelector('header.site.r17').getBoundingClientRect().top; const tr=a.getClientRects()[0]; return {h:r.height, bb:cs.borderBottomColor, textTop:+(tr.top).toFixed(2), navTop:top}; })()`);
      ok(Math.abs(after.h - before.h) < 0.5, `${W} hover: no height shift (${before.h}→${after.h})`);
      ok(/194,\s*47,\s*47/.test(after.bb), `${W} hover: underline red (got ${after.bb})`);
      const topsH = await ev(tsend, MEASURE);
      const spreadH = Math.max(...topsH.map(i => i.textTop)) - Math.min(...topsH.map(i => i.textTop));
      ok(spreadH <= 1, `${W} hover: textTop spread still ${spreadH.toFixed(2)}px ≤ 1`);
    }
    if (path === '/celtic-tattoo-lettering/' && W === 1280) {
      // dropdown menu link geometry unaffected (absolute panel below nav)
      const menuOk = await ev(tsend, `(() => { const g=document.querySelectorAll('.ngrp')[0]; g.querySelector('.grpbtn').click(); const m=g.querySelector('.grpmenu'); const r=m.getBoundingClientRect(); return r.top >= document.querySelector('header.site.r17').getBoundingClientRect().bottom - 1; })()`);
      ok(menuOk === true, `${W} dropdown: grpmenu still opens below nav shell`);
    }
  }
  await send('Target.closeTarget', { targetId }).catch(() => {});
  try { ps.close(); } catch {}
}

// mobile drawer regression @390: plain links keep drawer sizing (no 61px boxes)
{
  const { sid, tsend, targetId } = await newPage();
  await tsend('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await tsend('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  await new Promise(r => setTimeout(r, 700));
  await tsend('Runtime.evaluate', { expression: `document.querySelector('.navgbtn').click()` });
  // poll until drawer actually opens (r17.js toggle) — avoids click-race flakes
  for (let i = 0; i < 20; i++) {
    const open = await ev(tsend, `document.querySelector('nav.main').classList.contains('open')`);
    if (open) break;
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise(r => setTimeout(r, 200));
  const drawer = await ev(tsend, `(() => {
    const a = document.querySelector('nav.main>a');
    const btn = document.querySelector('.grpbtn');
    const ra = a.getBoundingClientRect(), rb = btn.getBoundingClientRect();
    return { linkH: +ra.height.toFixed(2), btnH: +rb.height.toFixed(2), overflow: document.documentElement.scrollWidth - 390 };
  })()`);
  ok(drawer.linkH < 50, `390 drawer: plain link not 61px box (h=${drawer.linkH})`);
  ok(Math.abs(drawer.linkH - drawer.btnH) <= 1, `390 drawer: link height ≈ grpbtn (${drawer.linkH} vs ${drawer.btnH})`);
  ok(drawer.overflow <= 0, `390 drawer: no horizontal overflow (${drawer.overflow}px)`);
  await send('Target.closeTarget', { targetId }).catch(() => {});
}

chrome.kill('SIGKILL');
server.close();
const out = results.join('\n');
writeFileSync(join(OUTDIR, 'r173-results.txt'), out + '\n');
console.log(out);
console.log(`\n${results.length - fails} PASS / ${fails} FAIL`);
process.exit(fails ? 1 : 0);
