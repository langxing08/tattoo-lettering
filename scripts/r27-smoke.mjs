// r27-smoke.mjs — R27c (t_74caf335) runtime smoke over raw CDP on the built dist:
//   korean: latin input → #r27sug candidates → click fills #txt; preset chip fills
//           #txt; card samples re-render with the new value.
//   greek:  panel letter inserts at cursor; preset ΑΩ chip fills #txt uppercase.
// Serves dist/ locally (same plumbing as r25-verify-viewport.mjs). No network.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../../build-evidence/r27c/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8957;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = join(DIST, p.replace(/^\//, ''));
  if (existsSync(fp)) { res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' }); res.end(readFileSync(fp)); }
  else { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(PORT, r));

const chrome = spawn(CHROME, ['--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu', `--user-data-dir=/tmp/r27c-chrome-${Date.now()}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => { const t = setTimeout(res, 15000); chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } }); });
if (!wsUrl) { console.error('FAIL no chrome ws'); process.exit(1); }

let failures = 0, checks = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); checks++; if (!c) failures++; };

const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener('message', ev => { let m; try { m = JSON.parse(ev.data); } catch { return; } if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); } });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(r => ps.addEventListener('open', r));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && spending.has(m.id)) { spending.get(m.id)(m.result ?? m.error); spending.delete(m.id); } });
await psend('Page.enable');
const evalPage = async (expression) => (await psend('Runtime.evaluate', { expression, returnByValue: true })).result.value;
const goto = async (path) => { await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` }); await new Promise(r => setTimeout(r, 1400)); };
// tool.js re-renders cards on a 150ms debounce — settle before reading samples
const settle = () => new Promise(r => setTimeout(r, 300));

// ---------- korean ----------
await goto('/korean-tattoo-generator/');
let r = await evalPage(`(() => {
  const txt = document.querySelector('#txt');
  txt.value = 'annyeong';
  txt.dispatchEvent(new Event('input', { bubbles: true }));
  const host = document.querySelector('#r27sug');
  return { hidden: host.hidden, chips: [...host.querySelectorAll('.chip')].map(c => c.textContent) };
})()`);
ok(!r.hidden && r.chips.includes('안녕'), `kr: latin 'annyeong' → suggestions visible incl 안녕 (got ${r.chips.join('|')})`);
r = await evalPage(`(() => {
  const chip = [...document.querySelectorAll('#r27sug .chip')].find(c => c.textContent === '안녕');
  chip.click();
  const txt = document.querySelector('#txt');
  return { v: txt.value };
})()`);
await settle();
const krSamp = await evalPage(`document.querySelector('.card .samp').textContent`);
ok(r.v === '안녕' && krSamp === '안녕', `kr: click suggestion fills input + card sample (v=${r.v} samp=${krSamp})`);
const krFont = await evalPage(`document.querySelector('.card .samp').style.fontFamily`);
ok(/Black Han Sans|Bagel|Gugi|Song Myung|Noto Serif KR|Gaegu|Nanum|East Sea|Do Hyeon/.test(krFont || ''), `kr: sample card renders in a preset family (${krFont})`);
r = await evalPage(`(() => {
  const chip = document.querySelector('.preset-chip[data-preset="사랑"]');
  chip.click();
  return document.querySelector('#txt').value;
})()`);
ok(r === '사랑', `kr: preset chip 사랑 fills input (got ${r})`);
r = await evalPage(`(() => {
  const txt = document.querySelector('#txt');
  txt.value = '';
  txt.dispatchEvent(new Event('input', { bubbles: true }));
  const host = document.querySelector('#r27sug');
  return host.hidden;
})()`);
ok(r === true, 'kr: empty input hides suggestion row');
// IME guard contract (R15.7): compositionstart must not rewrite value
r = await evalPage(`(() => {
  const txt = document.querySelector('#txt');
  txt.value = '';
  txt.dispatchEvent(new CompositionEvent('compositionstart', { data: '' }));
  txt.value = 'ㅎ';
  txt.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'ㅎ', isComposing: true }));
  const mid = txt.value;
  txt.dispatchEvent(new CompositionEvent('compositionend', { data: '한' }));
  txt.value = '한';
  txt.dispatchEvent(new Event('input', { bubbles: true }));
  return { mid, final: txt.value };
})()`);
await settle();
const sampFinal = await evalPage(`document.querySelector('.card .samp').textContent`);
ok(r.mid === 'ㅎ', `kr: mid-composition input not rewritten (stayed '${r.mid}')`);
ok(sampFinal === '한', `kr: post-compositionend preview re-renders ('${sampFinal}')`);

// ---------- greek ----------
await goto('/greek-tattoo-generator/');
r = await evalPage(`(() => {
  const txt = document.querySelector('#txt');
  txt.value = '';
  const btn = document.querySelector('.gpanel .gk[data-g="Ω"]');
  btn.click();
  return { v: txt.value, focused: document.activeElement === txt };
})()`);
ok(r.v === 'Ω' && r.focused, `gr: panel button Ω inserts at cursor + keeps focus (v='${r.v}')`);
r = await evalPage(`(() => {
  const txt = document.querySelector('#txt');
  txt.setSelectionRange(0, 0); // cursor at start: insert before Ω
  document.querySelector('.gpanel .gk[data-g="Α"]').click();
  return txt.value;
})()`);
ok(r === 'ΑΩ', `gr: cursor-position insert yields ΑΩ (got '${r}')`);
r = await evalPage(`(() => {
  document.querySelector('.preset-chip[data-preset="ΑΩ"]').click();
  const samp = document.querySelector('.card .samp');
  return { v: document.querySelector('#txt').value, samp: samp.textContent, font: samp.style.fontFamily };
})()`);
ok(r.v === 'ΑΩ' && r.samp === 'ΑΩ', `gr: ΑΩ preset chip injects uppercase pair (v='${r.v}' samp='${r.samp}')`);
ok(/GFS Didot|EB Garamond|Gentium|Caudex|Bona Nova|Neohellenic|Oi|Libertinus/.test(r.font || ''), `gr: sample card renders in a preset family (${r.font})`);
r = await evalPage(`(() => {
  // σ word-final: browser-native final-letter form is applied by the font/shaper
  // at render time; assert the panel ships the ς key and lowercase σ row intact.
  const keys = [...document.querySelectorAll('.gpanel .gk')].map(b => b.getAttribute('data-g'));
  return { hasSigma: keys.includes('Σ'), hasFinalSigma: keys.includes('ς'), hasTonos: ['ά','έ','ή','ί','ό','ύ','ώ'].every(k => keys.includes(k)) };
})()`);
ok(r.hasSigma && r.hasFinalSigma && r.hasTonos, `gr: panel ships Σ/ς keys + 7 tonos vowels (${JSON.stringify(r)})`);

writeFileSync(join(OUT, 'r27c-smoke.txt'), `checks=${checks} failures=${failures}\n`);
console.log(failures === 0 ? `r27 smoke: ${checks}/${checks} ALL PASS` : `r27 smoke: ${failures} FAILURES`);
chrome.kill('SIGKILL'); server.close();
process.exit(failures ? 1 : 0);
