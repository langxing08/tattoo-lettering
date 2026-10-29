// r155-verify.mjs — R15.5 P0×2 runtime acceptance over raw CDP.
// Bug1 sanitize order: chinese/kanji/arabic #txt input survives (cards re-render the
//   typed text, no emoji toast); viking maps to runes as before; emoji still filtered+toast.
// Bug2 breadcrumb: 13 pages carry the 3-level crumb (Home › [Writing Systems|Lettering
//   Styles] › ×) + 3-item BreadcrumbList schema; group anchors exist on home.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(dirname(fileURLToPath(import.meta.url))), 'dist');
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8941;

// ---------- static checks on dist ----------
let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };

const read = p => readFileSync(join(DIST, p), 'utf8');

// home: group anchors exist
const homeHtml = read('index.html');
ok(homeHtml.includes('id="lettering-styles"'), 'home: #lettering-styles anchor exists');
ok(homeHtml.includes('id="writing-systems"'), 'home: #writing-systems anchor exists');

// 7 style pages + 6 culture pages: 3-level crumb + 3-item schema
const STYLES = ['cursive', 'calligraphy', 'old-english', 'fine-line', 'chicano', 'celtic', 'numbers'];
const CULTURE = ['chinese-tattoo-generator', 'kanji-tattoo-generator', 'arabic-tattoo-generator',
  'viking-tattoo-generator', 'ambigram-tattoo-generator', 'tribal-tattoo-lettering'];
for (const s of STYLES) {
  const h = read(`${s}-tattoo-lettering/index.html`);
  const crumb = h.match(/<div class="crumb">([\s\S]*?)<\/div>/);
  // R16.2 retarget: middle layer now links the real hub page (/lettering-styles/) instead
  // of the home anchor; accept both so this regression stays green across the transition.
  ok(!!crumb && /href="\/(#lettering-styles|lettering-styles\/)"/.test(crumb[1]) && crumb[1].includes('Lettering Styles'),
    `${s}: crumb has middle layer → Lettering Styles hub`);
  const schema = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => m[1]).find(t => t.includes('BreadcrumbList'));
  let items = [];
  try { items = JSON.parse(schema).itemListElement; } catch { /* fail below */ }
  ok(items.length === 3 && items[1].name === 'Lettering Styles' && items[2].position === 3,
    `${s}: BreadcrumbList 3 items, middle='Lettering Styles'`);
}
for (const c of CULTURE) {
  const h = read(`${c}/index.html`);
  const crumb = h.match(/<div class="crumb">([\s\S]*?)<\/div>/);
  // R15.6: tribal regrouped into Lettering Styles (owner-approved); other 5 stay Writing Systems
  const isTribal = c.includes('tribal');
  const expAnchor = isTribal ? 'lettering-styles' : 'writing-systems';
  const expName = isTribal ? 'Lettering Styles' : 'Writing Systems';
  ok(!!crumb && new RegExp(`href="/(#${expAnchor}|${expAnchor}/)"`).test(crumb[1]) && crumb[1].includes(expName),
    `${c}: crumb middle layer → ${expName} hub`);
  const schema = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => m[1]).find(t => t.includes('BreadcrumbList'));
  let items = [];
  try { items = JSON.parse(schema).itemListElement; } catch { /* fail below */ }
  ok(items.length === 3 && items[1].name === expName && items[2].position === 3,
    `${c}: BreadcrumbList 3 items, middle='${expName}'`);
}
// copy-and-paste page keeps its flat crumb (not in scope of the group taxonomy)
{
  const h = read('tattoo-font-generator-copy-and-paste/index.html');
  const schema = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => m[1]).find(t => t.includes('BreadcrumbList'));
  let items = [];
  try { items = JSON.parse(schema).itemListElement; } catch { /* ok */ }
  ok(items.length === 2, 'copy-and-paste: flat 2-item breadcrumb unchanged');
}

// ---------- runtime checks over CDP ----------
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
  `--user-data-dir=/tmp/r155-chrome-${Date.now()}`, 'about:blank',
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
ws.addEventListener('message', ev => {
  let msg; try { msg = JSON.parse(ev.data); } catch { return; }
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id).res(msg.result ?? msg.error); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, { res }); ws.send(JSON.stringify({ id: i, method, params })); });

const r = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + r.targetId);
await new Promise(res => ps.addEventListener('open', res));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
});
await psend('Page.enable');

// type `text` into #txt, dispatch input, wait past the 150ms debounce, read back
async function typeAndRead(path, text) {
  await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
  // wait for full load (defer scripts = tool.js listeners attached) — a plain sleep
  // raced page weight (big CJK woff2) and made the input dispatch flaky
  for (let i = 0; i < 40; i++) {
    const { result } = await psend('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
    if (result && result.value === 'complete') break;
    await new Promise(r2 => setTimeout(r2, 250));
  }
  await new Promise(r2 => setTimeout(r2, 300));
  const { result, exceptionDetails } = await psend('Runtime.evaluate', { expression: `(() => new Promise(resolve => {
    const input = document.querySelector('#txt');
    if (!input) { resolve({ error: 'no #txt' }); return; }
    input.value = ${JSON.stringify(text)};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    setTimeout(() => {
      const samps = [...document.querySelectorAll('.card .samp')].map(s => s.textContent.trim()).filter(Boolean);
      const toast = document.querySelector('.toast');
      resolve({
        inputValue: input.value,
        samps,
        sampCount: samps.length,
        toastShown: !!(toast && toast.style.display !== 'none' && toast.textContent.trim()),
        toastText: toast ? toast.textContent.trim() : '',
      });
    }, 450);
  }))()`, returnByValue: true, awaitPromise: true });
  if (exceptionDetails || !result || result.value === undefined) {
    console.log('DBG raw response for', path, JSON.stringify({ exceptionDetails, result }).slice(0, 500));
  }
  return result ? result.value : undefined;
}

// Bug1: chinese — '董东' must survive into all cards, no toast
{
  const d = await typeAndRead('/chinese-tattoo-generator/', '董东');
  ok(!!d && !d.error, `chinese: #txt present${d && d.error ? ' — ' + d.error : ''}`);
  if (d && !d.error) {
    ok(d.inputValue === '董东', `chinese: input keeps '董东' (got '${d.inputValue}')`);
    ok(d.sampCount >= 6, `chinese: ≥6 cards render (got ${d.sampCount})`);
    ok(d.samps.every(t => t === '董东'), `chinese: all cards show '董东' (got [${[...new Set(d.samps)].join('|')}])`);
    ok(!d.toastShown, `chinese: no toast${d.toastShown ? ' — ' + d.toastText : ''}`);
  }
}
// kanji — kana + kanji mix
{
  const d = await typeAndRead('/kanji-tattoo-generator/', 'たけし武士道');
  ok(d && !d.error && d.inputValue === 'たけし武士道', `kanji: input keeps 'たけし武士道' (got '${d && d.inputValue}')`);
  if (d && !d.error) {
    ok(d.samps.length >= 6 && d.samps.every(t => t === 'たけし武士道'), `kanji: all cards show the typed text`);
    ok(!d.toastShown, 'kanji: no toast');
  }
}
// arabic — connected letters
{
  const d = await typeAndRead('/arabic-tattoo-generator/', 'سلام');
  ok(d && !d.error && d.inputValue === 'سلام', `arabic: input keeps 'سلام' (got '${d && d.inputValue}')`);
  if (d && !d.error) {
    ok(d.samps.length >= 6 && d.samps.every(t => t === 'سلام'), 'arabic: all cards show the typed text');
    ok(!d.toastShown, 'arabic: no toast');
  }
}
// viking — Latin in, runes out (transliteration behavior unchanged)
{
  const d = await typeAndRead('/viking-tattoo-generator/', 'Dong');
  ok(d && !d.error && d.inputValue === 'Dong', `viking: input keeps 'Dong'`);
  if (d && !d.error) {
    const runeCards = d.samps.filter(t => t !== 'Dong');
    ok(runeCards.length >= 4, `viking: rune cards transliterate (got ${runeCards.length}/${d.samps.length})`);
    ok(!d.toastShown, 'viking: no toast');
  }
}
// home — emoji still filtered with toast (regression guard for the reorder)
{
  const d = await typeAndRead('/', 'Hi😀');
  ok(d && !d.error && d.inputValue === 'Hi', `home: emoji stripped, input='Hi' (got '${d && d.inputValue}')`);
  if (d && !d.error) {
    ok(d.toastShown && /Emojis/.test(d.toastText), `home: emoji toast shown ('${d.toastText}')`);
    ok(d.samps.every(t => t === 'Hi'), 'home: cards show Hi');
  }
}
// latin page — plain text unchanged through sanitize (regression)
{
  const d = await typeAndRead('/cursive-tattoo-lettering/', 'Maria 1996');
  ok(d && !d.error && d.inputValue === 'Maria 1996', 'cursive: latin input unchanged');
}

await send('Target.closeTarget', { targetId: r.targetId });
console.log(failures === 0 ? '\nR15.5 ALL PASS' : `\n${failures} FAILURES`);
chrome.kill('SIGKILL'); server.close();
process.exit(failures === 0 ? 0 : 1);
