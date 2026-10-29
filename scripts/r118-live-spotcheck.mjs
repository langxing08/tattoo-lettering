// r118-live-spotcheck.mjs — post-deploy live acceptance against
// https://tattoo-lettering-app.dennis-donght.workers.dev (pattern from r117-verify.mjs).
// Checks: mobile UA 390w home cards zoom modal open/close visible+clickable,
// close button still visible after inner scroll, desktop modal not squashed,
// card hint line + modal copy hint rendered, console zero errors.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const BASE = 'https://tattoo-lettering-app.dennis-donght.workers.dev';
const OUT = new URL('../../build-evidence/r118-live-spotcheck.json', import.meta.url).pathname;
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const MOBILE_UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

const chrome = spawn(CHROME, [
  `--remote-debugging-port=0`, '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r118-chrome-${Date.now()}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = '';
await new Promise(res => {
  const t = setTimeout(res, 15000);
  chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[0-9a-zA-Z.:/-]+/); if (m && !wsUrl) { wsUrl = m[0]; clearTimeout(t); res(); } });
});
if (!wsUrl) { console.error('FAIL no chrome ws url'); chrome.kill('SIGKILL'); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise(res => ws.addEventListener('open', res));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result ?? msg.error); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const ps = new WebSocket(wsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(res => ps.addEventListener('open', res));
let sid = 0; const spending = new Map();
const psend = (method, params = {}) => new Promise(res => { const i = ++sid; spending.set(i, res); ps.send(JSON.stringify({ id: i, method, params })); });
ps.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
});

const results = { base: BASE, checks: [], consoleErrors: [], consoleRejections: [] };
ps.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.id && spending.has(msg.id)) { spending.get(msg.id)(msg.result ?? msg.error); spending.delete(msg.id); }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    results.consoleErrors.push(msg.params.args?.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    results.consoleErrors.push('exception: ' + (msg.params.exceptionDetails?.text || '').slice(0, 300));
  }
});
await psend('Runtime.enable');
await psend('Page.enable');
await psend('Network.enable');
await psend('Page.addScriptToEvaluateOnNewDocument', { source:
  `window.__errs=[];window.__rej=[];
   window.addEventListener('error',e=>window.__errs.push(String(e.message||e).slice(0,300)));
   window.addEventListener('unhandledrejection',e=>window.__rej.push(String(e.reason||'').slice(0,300)));` });

const evalJs = async (expr) => {
  const r = await psend('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const setViewport = async (w, h, mobile, ua) => {
  const { metrics } = await send('Page.getNavigationHistory').catch(() => ({}) );
  await psend('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
  await psend('Emulation.setUserAgentOverride', { userAgent: ua });
};
const navigate = async (url) => {
  const load = new Promise(res => ps.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Page.loadEventFired') res(); }));
  await psend('Page.navigate', { url });
  await Promise.race([load, sleep(20000)]);
  await sleep(800);
};
const record = (name, pass, data) => { results.checks.push({ name, pass, data }); console.log((pass ? 'PASS' : 'FAIL') + ' ' + name, data ? JSON.stringify(data).slice(0, 200) : ''); };

// ---------- 1. Mobile 390w home: open modal, close button visible + clickable ----------
await setViewport(390, 844, true, MOBILE_UA);
await navigate(BASE + '/');

const homeCards = await evalJs(`(() => {
  const zoom = [...document.querySelectorAll('button')].filter(b => /zoom/i.test(b.getAttribute('aria-label')||'') || /Zoom/.test(b.textContent));
  const hints = [...document.querySelectorAll('.hint')];
  const hintVisible = hints.filter(h => h.offsetHeight > 0 && getComputedStyle(h).display !== 'none');
  return { zoomCount: zoom.length, hintCount: hints.length, hintVisible: hintVisible.length, hintSample: hints[0]?.textContent.trim().slice(0,80) };
})()`);
record('mobile390 home: zoom buttons + card hint lines', homeCards.zoomCount >= 30 && homeCards.hintVisible >= 30 && homeCards.hintCount === homeCards.hintVisible, homeCards);

const modalOpen = await evalJs(`(() => {
  const z = [...document.querySelectorAll('button')].find(b => /zoom/i.test(b.getAttribute('aria-label')||''));
  if (!z) return { opened: false, why: 'no zoom button' };
  z.click();
  return new Promise(res => setTimeout(() => {
    const ov = document.querySelector('.overlay');
    const x = document.querySelector('.modal .x, .overlay .x, .mhead .x');
    if (!ov || getComputedStyle(ov).display === 'none') return res({ opened: false, why: 'overlay not visible' });
    const r = x ? x.getBoundingClientRect() : null;
    const m = document.querySelector('.modal').getBoundingClientRect();
    res({ opened: true, xFound: !!x,
      xRect: r ? { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } : null,
      vh: innerHeight, vw: innerWidth,
      xTopInViewport: r ? r.top >= 0 : false, xBottomInViewport: r ? r.bottom <= innerHeight : false,
      modalRect: { top: +m.top.toFixed(1), bottom: +m.bottom.toFixed(1), h: +m.height.toFixed(1) },
      copyHint: [...document.querySelectorAll('.modal *')].some(el => /plain text/i.test(el.textContent) && el.children.length === 0) });
  }, 600));
})()`);
record('mobile390 modal open + close btn visible in viewport',
  modalOpen.opened && modalOpen.xFound && modalOpen.xTopInViewport && modalOpen.xBottomInViewport, modalOpen);

// inner scroll then re-check sticky close button
const afterScroll = await evalJs(`(() => {
  const scroller = document.querySelector('.modal');
  if (!scroller) return { ok: false, why: 'no modal' };
  scroller.scrollTop = Math.max(0, (scroller.scrollHeight - scroller.clientHeight) - 10);
  return new Promise(res => setTimeout(() => {
    const x = document.querySelector('.modal .x, .overlay .x, .mhead .x');
    const r = x.getBoundingClientRect();
    res({ scrolledTo: scroller.scrollTop, scrollable: scroller.scrollHeight > scroller.clientHeight,
      xTop: +r.top.toFixed(1), xBottom: +r.bottom.toFixed(1), vh: innerHeight,
      stillVisible: r.top >= 0 && r.bottom <= innerHeight });
  }, 300));
})()`);
record('mobile390 sticky close btn visible after inner scroll', afterScroll.stillVisible, afterScroll);

// click close
const closed = await evalJs(`(() => {
  const x = document.querySelector('.modal .x, .overlay .x, .mhead .x');
  if (!x) return { closed: false, why: 'no x' };
  x.click();
  return new Promise(res => setTimeout(() => {
    const ov = document.querySelector('.overlay');
    res({ closed: !ov || getComputedStyle(ov).display === 'none' });
  }, 500));
})()`);
record('mobile390 modal closes via .x click', closed.closed, closed);

// doc-level overflow check at 390
const overflow = await evalJs(`(() => ({ docX: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }))()`);
record('mobile390 page overflow 0', overflow.overflow === 0, overflow);

// ---------- 2. Desktop 1280: modal not squashed ----------
await setViewport(1280, 800, false, 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
await navigate(BASE + '/');
const desktop = await evalJs(`(() => {
  const z = [...document.querySelectorAll('button')].find(b => /zoom/i.test(b.getAttribute('aria-label')||''));
  if (!z) return { opened: false };
  z.click();
  return new Promise(res => setTimeout(() => {
    const m = document.querySelector('.modal');
    if (!m || !document.querySelector('.overlay') || getComputedStyle(document.querySelector('.overlay')).display === 'none') return res({ opened: false });
    const r = m.getBoundingClientRect();
    const x = document.querySelector('.modal .x, .overlay .x, .mhead .x');
    const xr = x.getBoundingClientRect();
    const data = { opened: true, modalH: +r.height.toFixed(1), modalW: +r.width.toFixed(1), inViewport: r.top >= 0 && r.bottom <= innerHeight, xVisible: xr.top >= 0 && xr.bottom <= innerHeight };
    const xx = document.querySelector('.modal .x, .overlay .x, .mhead .x'); xx.click();
    setTimeout(() => { data.closedAfter = !document.querySelector('.overlay') || getComputedStyle(document.querySelector('.overlay')).display === 'none'; res(data); }, 400);
  }, 600));
})()`);
record('desktop1280 modal opens, not squashed, closable', desktop.opened && desktop.inViewport && desktop.modalH > 300 && desktop.closedAfter, desktop);

// ---------- 3. Console errors across pages ----------
for (const p of ['/', '/chicano-tattoo-lettering/', '/tattoo-font-generator-copy-and-paste/']) {
  await setViewport(390, 844, true, MOBILE_UA);
  await navigate(BASE + p);
  const errs = await evalJs(`({ errs: window.__errs || [], rej: window.__rej || [] })`);
  record('console zero errors ' + p, errs.errs.length === 0 && errs.rej.length === 0, errs);
}

writeFileSync(OUT, JSON.stringify(results, null, 2));
const allPass = results.checks.every(c => c.pass);
console.log(allPass ? 'ALL LIVE CHECKS PASSED' : 'SOME CHECKS FAILED');
chrome.kill('SIGKILL');
process.exit(allPass ? 0 : 1);
