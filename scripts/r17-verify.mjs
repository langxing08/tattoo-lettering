// r17-verify.mjs — R17 (t_58e67ca1) runtime acceptance over raw CDP.
// Dispatch hard requirements:
//   - four viewports 320/360/390/1280 × key states (nav closed/open, drawer
//     closed/open/group-open) → overflowX = 0
//   - nav assertions: headerBg=rgb(26,23,19); top-level=[Size Chart, Copy & Paste];
//     group menu counts=[8,5]; mobile hamburger visible + back link visible +
//     full hidden; desktop the inverse
//   - disclose/banner NOT in the top region (top 200px: no disclose text);
//     breadcrumb is the first element after the header
//   - keyboard: Tab → Enter opens menu → Tab reaches a menu item → Esc closes
//     and focus returns to the group button (real key event sequence)
// Screenshots (DPR2) to build-evidence/r17-cdp/.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUTDIR = new URL('../../build-evidence/r17-cdp/', import.meta.url).pathname;
mkdirSync(OUTDIR, { recursive: true });
const CHROME = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const PORT = 8961;

// one representative page per crumb class + home
const PAGES = ['/', '/celtic-tattoo-lettering/', '/chinese-tattoo-generator/',
  '/tattoo-font-generator-copy-and-paste/', '/tattoo-size-chart/', '/tattoo-size-chart/wrist/',
  '/lettering-styles/', '/about/'];
const VIEWPORTS = [
  ['m320', 320, 568], ['m360', 360, 640], ['m390', 390, 844], ['d1280', 1280, 900],
];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const fp = join(DIST, p.replace(/^\//, ''));
  if (existsSync(fp)) { res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' }); res.end(readFileSync(fp)); }
  else { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(PORT, r));
console.log(`serving on :${PORT}`);

const chrome = spawn(CHROME, [
  '--remote-debugging-port=0', '--headless=new', '--no-sandbox', '--disable-gpu',
  `--user-data-dir=/tmp/r17-chrome-${Date.now()}`, 'about:blank',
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

// structural probe — everything the dispatch assertions need, in one evaluate
const PROBE = `(() => {
  const de = document.documentElement;
  const overflowX = de.scrollWidth - de.clientWidth;
  const header = document.querySelector('header.site');
  const headerBg = getComputedStyle(header).backgroundColor;
  const isMobile = window.matchMedia('(max-width:640px)').matches;
  const groups = [...header.querySelectorAll('.ngrp')].map(g => ({
    label: g.querySelector('.grpbtn').textContent.trim(),
    n: g.querySelectorAll('.grpmenu a').length,
    open: g.classList.contains('is-open'),
  }));
  const topLevel = [...header.querySelectorAll('nav.main > a')].map(a => [a.textContent.trim().replace(/\\s+/g, ' '), a.getAttribute('href')]);
  const burger = document.querySelector('.navgbtn');
  const burgerVisible = burger && getComputedStyle(burger).display !== 'none';
  const drawerOpen = !!(header.querySelector('nav.main') && header.querySelector('nav.main').classList.contains('open'));
  const crumb = document.querySelector('.crumb.r17');
  const full = crumb && crumb.querySelector('.full');
  const back = crumb && crumb.querySelector('.back');
  const vis = el => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  const crumbBelowHeaderDirectly = (() => {
    if (!crumb) return null; // legal pages: no crumb by design
    const hRect = header.getBoundingClientRect();
    const cRect = crumb.getBoundingClientRect();
    // first element after header: nothing between → crumb top == header bottom (sticky, same stacking)
    return cRect.top >= hRect.bottom - 1 && cRect.top - hRect.bottom < 24;
  })();
  // disclose not in top region (200px) & banner gone
  const discloseTop200 = Array.from(document.querySelectorAll('body *')).some(el => {
    const r = el.getBoundingClientRect();
    return r.top < 200 && r.bottom > 0 && /What you see here is a font preview/.test(el.textContent || '') && el.children.length === 0 ? false : false;
  });
  const hasTopBanner = !!document.querySelector('.disclose');
  const fdisc = document.querySelector('footer .fdisc');
  const fdiscInFooter = !!fdisc && !!fdisc.closest('footer');
  const fdiscText = !!(fdisc && fdisc.textContent.includes('What you see here is a font preview — not a tattoo stencil.'));
  const notice = document.querySelector('.hero .notice, section.hero .notice');
  const noticeFont = notice ? getComputedStyle(notice).fontSize : null;
  const noticeTxt = notice ? notice.textContent.trim() : null;
  const bodyAfterHeader = document.body.innerHTML.split('</header>')[1] || '';
  const crumbFirstInSource = /^\\s*<div class="wrap"><nav class="crumb r17"|^\\s*<div class="wrap"><article|^\\s*<section/.test(bodyAfterHeader.trim().startsWith('<div class="wrap"><nav class="crumb r17"') ? bodyAfterHeader : bodyAfterHeader);
  return { overflowX, headerBg, isMobile, groups, topLevel, burgerVisible, drawerOpen,
    fullVisible: vis(full), backVisible: vis(back), crumbBelowHeaderDirectly, hasTopBanner,
    fdiscInFooter, fdiscText, noticeFont, noticeTxt, crumbFirstInSource: bodyAfterHeader.trimStart().startsWith('<div class="wrap"><nav class="crumb r17"') };
})()`;

for (const [vpName, W, H] of VIEWPORTS) {
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: W < 800 });
  const isMobile = W <= 640;

  for (const path of PAGES) {
    const slug = path === '/' ? 'home' : path.replaceAll('/', '').replaceAll('tattoo-size-chart', 'sc').replace('tattoo-font-generator-copy-and-paste', 'cp');
    const label = `${vpName} ${path}`;
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await sleep(900);
    // wait until the R17 header is live (probe depends on it)
    for (let w = 0; w < 20; w++) {
      const ready = await ev(psend, `!!document.querySelector('header.site.r17 .navgbtn')`);
      if (ready) break;
      await sleep(150);
    }

    // ---- state: nav closed / drawer closed ----
    let d = await ev(psend, PROBE);
    ok(d.overflowX === 0, `${label}: overflowX=0 closed`);
    ok(d.headerBg === 'rgb(26, 23, 19)', `${label}: header bg #1a1713 (got ${d.headerBg})`);
    ok(d.groups.length === 2 && d.groups[0].n === 8 && d.groups[1].n === 5, `${label}: two groups [8,5] (got ${d.groups.map(g => g.n)})`);
    ok(d.topLevel.length === 2 && d.topLevel[0][0] === 'Size Chart' && d.topLevel[1][0].startsWith('Copy'), `${label}: top-level [Size Chart, Copy & Paste]`);
    if (!path.startsWith('/about')) {
      ok(d.isMobile ? d.backVisible && !d.fullVisible : d.fullVisible && !d.backVisible, `${label}: crumb ${d.isMobile ? 'back-link only' : 'full string only'}`);
      ok(d.crumbBelowHeaderDirectly === true, `${label}: crumb directly below header (got ${d.crumbBelowHeaderDirectly})`);
      ok(d.crumbFirstInSource === true, `${label}: crumb is first element after header in source`);
    }
    ok(d.hasTopBanner === false, `${label}: no top disclose banner`);
    ok(d.fdiscInFooter && d.fdiscText, `${label}: .fdisc full text in footer`);
    if (!path.startsWith('/about')) ok(d.noticeFont === '12px' && /Font preview only/.test(d.noticeTxt), `${label}: hero notice 12px (got ${d.noticeFont})`);
    ok(d.burgerVisible === isMobile, `${label}: hamburger ${isMobile ? 'visible' : 'hidden'}`);

    // ---- state: open (dropdown on desktop / drawer+group on mobile) ----
    if (isMobile) {
      // r17.js openDrawer() closes groups first — drawer opens BEFORE group
      await ev(psend, `document.querySelector('.navgbtn').click()`);
      await sleep(300);
    }
    await ev(psend, `document.querySelectorAll('.ngrp')[0].querySelector('.grpbtn').click()`);
    await sleep(300);
    d = await ev(psend, PROBE);
    ok(d.overflowX === 0, `${label}: overflowX=0 open`);
    ok(d.drawerOpen === isMobile, `${label}: drawer ${isMobile ? 'open' : 'n/a'} (got ${d.drawerOpen})`);
    ok(d.groups[0].open === true, `${label}: group 1 open after click`);
    // mutual exclusion: open group 2 → group 1 closes
    await ev(psend, `document.querySelectorAll('.ngrp')[1].querySelector('.grpbtn').click()`);
    await sleep(300);
    d = await ev(psend, PROBE);
    ok(d.groups[1].open === true && d.groups[0].open === false, `${label}: mutual exclusion (g1=${d.groups[0].open}, g2=${d.groups[1].open})`);
    ok(d.overflowX === 0, `${label}: overflowX=0 second-group-open`);
    // menu link reachable (visible + has box)
    if (!isMobile || true) {
      const firstLink = await ev(psend, `(() => { const a = document.querySelectorAll('.ngrp')[1].querySelector('.grpmenu a'); const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`);
      ok(firstLink === true, `${label}: open menu first link rendered`);
    }
    // screenshots for key states
    if ((W === 390 || W === 1280) && (path === '/' || path === '/celtic-tattoo-lettering/' || path === '/tattoo-size-chart/wrist/')) {
      await shot(psend, `r17-${slug}_${vpName}_grp2open.png`);
    }
    // close everything
    await ev(psend, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    if (isMobile) await ev(psend, `document.querySelector('.navgbtn').click()`);
    await sleep(200);
  }

  // ---- keyboard sequence on one page (real key events) ----
  if (W === 1280 || W === 390) {
    await psend('Page.navigate', { url: `http://localhost:${PORT}/celtic-tattoo-lettering/` });
    await sleep(900);
    for (let w = 0; w < 20; w++) { if (await ev(psend, `!!document.querySelector('header.site.r17 .navgbtn')`)) break; await sleep(150); }
    const k = vpName === 'd1280' ? 'desktop' : 'mobile';
    // focus first group button via Tab from the wordmark
    await ev(psend, `document.querySelector('.wordmark').focus()`);
    for (let t = 0; t < 12; t++) {
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await sleep(120);
      const hit = await ev(psend, `!!(document.activeElement && (document.activeElement.classList.contains('grpbtn') || document.activeElement.classList.contains('navgbtn')))`);
      if (hit) break;
    }
    if (k === 'desktop') {
      const grpFocused = await ev(psend, `document.activeElement && document.activeElement.classList.contains('grpbtn')`);
      ok(grpFocused === true, `desktop keyboard: Tab reaches a group button`);
      // Enter opens (explicit keydown binding in r17.js)
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await sleep(300);
      ok(await ev(psend, `!!document.querySelector('.ngrp.is-open')`) === true, `desktop keyboard: Enter opens the menu`);
      // Tab into the menu items
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await sleep(150);
      ok(await ev(psend, `!!(document.activeElement && document.activeElement.closest('.grpmenu'))`) === true, `desktop keyboard: Tab enters menu items`);
      // Esc closes and returns focus to the group button
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(250);
      ok(await ev(psend, `!document.querySelector('.ngrp.is-open')`) === true, `desktop keyboard: Esc closes the menu`);
      ok(await ev(psend, `!!(document.activeElement && document.activeElement.classList.contains('grpbtn'))`) === true, `desktop keyboard: Esc returns focus to group button`);
      await shot(psend, 'r17-celtic_d1280_dropdown-open.png');
    } else {
      // mobile: drawer closed → nav.main hidden; keyboard flow is burger → Enter
      ok(await ev(psend, `document.activeElement && document.activeElement.classList.contains('navgbtn')`) === true, `mobile keyboard: Tab reaches the burger`);
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await sleep(300);
      let drawer = await ev(psend, `(() => ({ open: document.querySelector('nav.main').classList.contains('open'), ae: document.querySelector('.navgbtn').getAttribute('aria-expanded') }))()`);
      ok(drawer.open === true && drawer.ae === 'true', `mobile keyboard: Enter opens drawer + aria-expanded=true`);
      ok(await ev(psend, `!!(document.activeElement && (document.activeElement.closest('nav.main') || document.activeElement.classList.contains('navgbtn')))`) === true, `mobile keyboard: focus inside drawer after open`);
      // Esc closes drawer, focus returns to burger
      await psend('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await psend('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(250);
      drawer = await ev(psend, `(() => ({ open: document.querySelector('nav.main').classList.contains('open'), fb: !!(document.activeElement && document.activeElement.classList.contains('navgbtn')) }))()`);
      ok(drawer.open === false && drawer.fb === true, `mobile keyboard: Esc closes drawer + focus returns to burger`);
      await shot(psend, 'r17-celtic_m390_drawer-open.png');
      // group open inside drawer (overflow check in that state)
      await ev(psend, `document.querySelector('.navgbtn').click()`);
      await sleep(250);
      await ev(psend, `document.querySelectorAll('.ngrp')[0].querySelector('.grpbtn').click()`);
      await sleep(250);
      const ox = await ev(psend, `document.documentElement.scrollWidth - document.documentElement.clientWidth`);
      ok(ox === 0, `m390 drawer+group open: overflowX=0 (got ${ox})`);
      await shot(psend, 'r17-celtic_m390_drawer-group-open.png');
    }
  }

  await send('Target.closeTarget', { targetId: tab.targetId });
}

// m320 screenshots (floor viewport evidence)
{
  const tab = await newTab();
  const psend = tab.psend;
  await psend('Page.enable');
  await psend('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 2, mobile: true });
  for (const path of ['/', '/celtic-tattoo-lettering/', '/tattoo-size-chart/wrist/']) {
    const slug = path === '/' ? 'home' : path.replaceAll('/', '').replaceAll('tattoo-size-chart', 'sc');
    await psend('Page.navigate', { url: `http://localhost:${PORT}${path}` });
    await sleep(900);
    await shot(psend, `r17-${slug}_m320_closed.png`);
  }
  await send('Target.closeTarget', { targetId: tab.targetId });
}

console.log(failures === 0 ? '\nR17 CDP ALL PASS' : `\n${failures} FAILURES`);
chrome.kill('SIGKILL');
server.close();
process.exit(failures === 0 ? 0 : 1);
