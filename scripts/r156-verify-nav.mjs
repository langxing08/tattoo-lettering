// r156-verify-nav.mjs — R15.6 nav grouping + anchor closure acceptance over raw CDP.
// Checks: (1) desktop dropdown opens with all links; (2) mobile inline expand, no
// horizontal overflow with both groups open; (3) /#lettering-styles + /#writing-systems
// scroll target = the chips groups; (4) tribal crumb/schema = Lettering Styles;
// (5) every page ships the grouped nav with all 14 links.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const PORT = 4819;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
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
  `--user-data-dir=/tmp/r156-chrome-${Date.now()}`, 'about:blank',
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
  if (msg.id && pending.has(msg.id)) {
    const v = msg.result ?? msg.error ?? msg; // tolerate nested {id,result} envelopes
    pending.get(msg.id).res(v.result ?? v); pending.delete(msg.id);
  }
});
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// r116 pattern: page-level WebSocket per tab (browser-level socket has no page Runtime)
async function newTab() {
  const r = await send('Target.createTarget', { url: 'about:blank' });
  const targetId = r?.targetId || r?.result?.targetId;
  if (!targetId) { console.error('createTarget failed:', JSON.stringify(r).slice(0, 200)); process.exit(1); }
  const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
  const opened = await Promise.race([
    new Promise(res => ps.addEventListener('open', () => res('open'))),
    new Promise(res => setTimeout(() => res('timeout'), 8000)),
  ]);
  if (opened !== 'open') { console.error('page ws failed to open'); process.exit(1); }
  let sid = 0; const spending = new Map();
  const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
  ps.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg); spending.delete(msg.id); }
  });
  return { psend };
}
const tab = await newTab();
await tab.psend('Page.enable');
const peval = async (expr, tries = 3) => {
  for (let i = 0; i < tries; i++) {
    const msg = await tab.psend('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    const r = msg?.result?.result ?? msg?.result ?? msg; // page socket may return {id,result:{result:{value}}} or {result:{value}}
    if (r && r.value !== undefined) return r.value;
    console.error('peval attempt', i, 'raw:', JSON.stringify(msg).slice(0, 200));
    await new Promise(res => setTimeout(res, 400));
  }
  console.error('peval exhausted retries:', expr.slice(0, 80));
  return undefined;
};

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + msg); if (!cond) failures++; };

// --- 1. desktop dropdown ---
await tab.psend('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await tab.psend('Page.navigate', { url: `http://localhost:${PORT}/` });
await sleep(900);
let v = await peval(`(() => {
  const d = document.querySelectorAll('details.navgrp');
  const ls = d[0], w = d[1];
  ls.open = true;
  const menu = ls.querySelector('.navmenu');
  const mb = menu.getBoundingClientRect();
  const links = [...menu.querySelectorAll('a')].map(a => a.getAttribute('href'));
  return { groups: d.length, summaries: [...d].map(x => x.querySelector('summary').textContent.trim()),
    menuVisible: mb.width > 0 && mb.height > 0, linkCount: links.length, first: links[0],
    hasTribal: links.includes('/tribal-tattoo-lettering/'),
    wsLinks: [...w.querySelectorAll('.navmenu a')].map(a => a.getAttribute('href')) };
})()`);
ok(v.groups === 2, `desktop1280: two nav group menus [${v.summaries.join(' | ')}]`);
ok(v.menuVisible, `desktop1280: Lettering Styles dropdown opens, ${v.linkCount} links visible`);
ok(v.hasTribal && v.first === '/cursive-tattoo-lettering/', 'desktop1280: Lettering menu has Tribal, starts with Cursive');
ok(!v.wsLinks.includes('/tribal-tattoo-lettering/') && v.wsLinks.length === 5, `desktop1280: Writing Systems menu = 5 links, no Tribal`);

// --- 2. mobile inline expand + overflow ---
await tab.psend('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await tab.psend('Page.navigate', { url: `http://localhost:${PORT}/` });
await sleep(900);
v = await peval(`(() => {
  document.querySelectorAll('details.navgrp').forEach(d => d.open = true);
  const menus = [...document.querySelectorAll('details.navgrp .navmenu')];
  const visible = menus.map(m => m.getBoundingClientRect().height > 0);
  return { overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    menusVisible: visible.every(Boolean),
    linkH: Math.round(document.querySelector('details.navgrp .navmenu a').getBoundingClientRect().height) };
})()`);
ok(v.overflowX <= 0, `mobile390: no horizontal overflow with BOTH groups expanded (overflowX=${v.overflowX})`);
ok(v.menusVisible, 'mobile390: both group menus expand inline');
ok(v.linkH >= 40, `mobile390: nav link height ${v.linkH}px ≥ 40 (R11.3 touch target)`);

// --- 3. anchor closure: /#anchor lands on the chips groups ---
for (const [anchor, glabel] of [['lettering-styles', 'Lettering Styles'], ['writing-systems', 'Writing Systems']]) {
  v = await peval(`(() => {
    location.hash = '#${anchor}';
    return new Promise(r => setTimeout(() => {
      const el = document.getElementById('${anchor}');
      const rect = el.getBoundingClientRect();
      r({ exists: !!el, cls: el.className, label: el.querySelector('.glabel').textContent,
          top: Math.round(rect.top), vh: innerHeight });
    }, 1200)); // R16.2: anchors sit deeper (batch-2 sections) + html smooth scroll needs longer than 400ms
  })()`);
  ok(v.exists && v.cls.includes('chips-row') && v.label === glabel && v.top >= 0 && v.top < v.vh,
    `anchor #${anchor} → chips group "${glabel}" in viewport (top=${v.top}/${v.vh})`);
}

// --- 4. tribal crumb + schema ---
await tab.psend('Page.navigate', { url: `http://localhost:${PORT}/tribal-tattoo-lettering/` });
await sleep(700);
v = await peval(`(() => {
  const c = document.querySelector('.crumb');
  const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).find(t => t.includes('BreadcrumbList'));
  const items = JSON.parse(schema).itemListElement;
  return { crumb: c.textContent.trim().replace(/\\s+/g, ' '), mid: items[1].name, midUrl: items[1].item };
})()`);
ok(/Home › Lettering Styles › Tribal/.test(v.crumb), `tribal: crumb = "Home › Lettering Styles › Tribal" (got "${v.crumb}")`);
ok(v.mid === 'Lettering Styles' && /\/(#lettering-styles|lettering-styles\/)$/.test(v.midUrl), `tribal: schema middle = Lettering Styles → lettering-styles hub (got "${v.mid}" ${v.midUrl})`);

// --- 5. every page ships the grouped nav (static fetch, in-page) ---
v = await peval(`(async () => {
  const paths = ['/', '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/', '/old-english-tattoo-lettering/', '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/celtic-tattoo-lettering/', '/numbers-tattoo-lettering/', '/tribal-tattoo-lettering/', '/chinese-tattoo-generator/', '/kanji-tattoo-generator/', '/arabic-tattoo-generator/', '/viking-tattoo-generator/', '/ambigram-tattoo-generator/', '/tattoo-font-generator-copy-and-paste/', '/about/', '/contact/', '/privacy/', '/terms/'];
  const need = ['cursive-tattoo-lettering','calligraphy-tattoo-lettering','old-english-tattoo-lettering','fine-line-tattoo-lettering','chicano-tattoo-lettering','celtic-tattoo-lettering','numbers-tattoo-lettering','tribal-tattoo-lettering','chinese-tattoo-generator','kanji-tattoo-generator','arabic-tattoo-generator','viking-tattoo-generator','ambigram-tattoo-generator','tattoo-font-generator-copy-and-paste'];
  const bad = [];
  for (const p of paths) {
    const html = await (await fetch(p)).text();
    const nav = (html.match(/<nav class="main"[\\s\\S]*?<\\/nav>/) || [''])[0];
    const miss = need.filter(l => !nav.includes('/' + l + '/'));
    if (miss.length || !nav.includes('navgrp')) bad.push(p + ' missing:' + miss.join(','));
  }
  return bad;
})()`);
ok(Array.isArray(v) && v.length === 0, `all 19 pages ship grouped nav + 14 links (bad: ${JSON.stringify(v)})`);

console.log(failures ? `\n${failures} FAILURES` : '\nR15.6 NAV+ANCHOR ALL PASS');
ws.close(); chrome.kill('SIGKILL'); server.close();
process.exit(failures ? 1 : 0);
