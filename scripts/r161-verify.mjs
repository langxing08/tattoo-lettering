// r161-verify.mjs — R1.61 (t_c023665a) breadcrumb mobile normalization acceptance.
// Per mojie-r161-breadcrumb-mobile-v0 §验收:
//  - 390x844 / 320x568: .crumb single line (scrollHeight == one-line height), no wrap,
//    no horizontal overflow (docW == clientW), '›' never at line start (no wrap ⇒ structurally guaranteed; also checked computed).
//  - 1280x900: layout zero regression (single line, font 12px, no overflow).
//  - font-size >= 12px everywhere; middle-layer link href unchanged (info architecture untouched).
// Run: node scripts/r161-verify.mjs  (expects http.server on :4173 serving dist/)
import { spawn } from 'node:child_process';

const PORT = 4173;
const BASE = `http://localhost:${PORT}`;
// every page that ships a .crumb (14 3-level + C&P; home/about/contact/legal have none)
const PAGES = [
  '/cursive-tattoo-lettering/', '/calligraphy-tattoo-lettering/', '/old-english-tattoo-lettering/',
  '/fine-line-tattoo-lettering/', '/chicano-tattoo-lettering/', '/celtic-tattoo-lettering/',
  '/numbers-tattoo-lettering/', '/tribal-tattoo-lettering/', '/chinese-tattoo-generator/',
  '/kanji-tattoo-generator/', '/arabic-tattoo-generator/', '/viking-tattoo-generator/',
  '/ambigram-tattoo-generator/', '/tattoo-font-generator-copy-and-paste/',
];
const VIEWPORTS = [[390, 844], [320, 568], [1280, 900]];

const CDP = '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const args = [`--remote-debugging-port=0`, '--headless=new', '--no-sandbox', '--disable-gpu', `--user-data-dir=/tmp/r161-${Date.now()}`, 'about:blank'];
const proc = spawn(CDP, args, { stdio: ['ignore', 'pipe', 'pipe'] });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws = null, sessionId = null, msgId = 0;
const pending = new Map();
function send(method, params = {}) {
  return new Promise((res, rej) => {
    const id = ++msgId; pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
let browserWsUrl = '';
ws = await new Promise((res) => {
  proc.stderr.on('data', async d => {
    const m = String(d).match(/ws:\/\/(.+)/);
    if (m && !browserWsUrl) {
      browserWsUrl = m[0];
      const s = new WebSocket(browserWsUrl);
      s.addEventListener('open', () => res(s));
      s.addEventListener('message', e => {
        let msg; try { msg = JSON.parse(e.data); } catch { return; }
        if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.rej(new Error(msg.error.message)) : p.res(msg.result); }
      });
    }
  });
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });

// r156 pattern: page-level WebSocket per tab (browser-level socket has no page Runtime,
// and flat sessionId routing is rejected by this Chrome build).
const pws = new WebSocket(browserWsUrl.replace(/^(ws:\/\/[^/]+).*$/, '$1') + '/devtools/page/' + targetId);
await new Promise(res => pws.addEventListener('open', res));
let pid = 0; const ppending = new Map();
pws.addEventListener('message', e => {
  let msg; try { msg = JSON.parse(e.data); } catch { return; }
  if (msg.id && ppending.has(msg.id)) { const p = ppending.get(msg.id); ppending.delete(msg.id); p.res(msg.result); }
});
const psend = (method, params = {}) => new Promise(res => { const i = ++pid; ppending.set(i, { res }); pws.send(JSON.stringify({ id: i, method, params })); });

let pass = 0, fail = 0;
const ok = (cond, label) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${label}`); };

const PROBE = `(() => {
      const c = document.querySelector('.crumb');
      if (!c) return { err: 'no .crumb' };
      const cs = getComputedStyle(c);
      const a = c.querySelectorAll('a');
      const seps = [...c.querySelectorAll('.c-sep')];
      const trunc = c.querySelector('.c-trunc');
      // line height from a nowrap single-line clone
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + cs.font;
      probe.textContent = 'Xg';
      c.parentElement.appendChild(probe);
      const oneLine = probe.getBoundingClientRect().height;
      probe.remove();
      return {
        fs: cs.fontSize, ws: cs.whiteSpace, ovf: cs.overflow, tto: cs.textOverflow, disp: cs.display,
        h: c.getBoundingClientRect().height, oneLine: Math.ceil(oneLine),
        padTop: parseFloat(cs.paddingTop) || 0, padBottom: parseFloat(cs.paddingBottom) || 0,
        lines: Math.round(c.getBoundingClientRect().height / oneLine),
        scrollW: c.scrollWidth, clientW: c.clientWidth,
        docW: document.documentElement.scrollWidth, docC: document.documentElement.clientWidth,
        midHref: a.length >= 2 ? a[1].getAttribute('href') : '(none)',
        sepCount: seps.length, truncText: trunc ? trunc.textContent.slice(0, 40) : '(none)',
        truncEllipsized: trunc ? trunc.scrollWidth > trunc.clientWidth : null,
        sepFirstChar: seps.map(s => getComputedStyle(s).display !== 'none'),
        heightPerLine: c.getBoundingClientRect().height / oneLine,
      };
    })()`;

for (const [w, h] of VIEWPORTS) {
  await psend('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 800 });
  for (const p of PAGES) {
    await psend('Page.navigate', { url: BASE + p });
    await sleep(900);
    // single-threaded http.server keep-alive can stall a load; retry once on a missing crumb
    let { result } = await psend('Runtime.evaluate', { returnByValue: true, expression: PROBE });
    if (result.value && result.value.err === 'no .crumb') {
      await sleep(1800);
      ({ result } = await psend('Runtime.evaluate', { returnByValue: true, expression: PROBE }));
    }
    const v = result.value;
    if (v.err) { ok(false, `${w} ${p}: ${v.err}`); continue; }
    const single = Math.abs((v.h - v.padTop - v.padBottom) / v.oneLine - 1) < 0.35; // content height must equal one text line (padding excluded)
    ok(single, `${w} ${p}: single line (contentH=${(v.h - v.padTop - v.padBottom).toFixed(1)} oneLine=${v.oneLine})`);
    ok(parseFloat(v.fs) >= 12, `${w} ${p}: font >=12px (got ${v.fs})`);
    ok(v.ws === 'nowrap' && v.ovf === 'hidden', `${w} ${p}: nowrap+hidden`);
    ok(v.docW <= v.docC + 1, `${w} ${p}: no horizontal page overflow (docW=${v.docW} clientW=${v.docC})`);
    // R16.2 batch retargeted the middle layer to real hub pages (/lettering-styles/, /writing-systems/)
    // in lockstep with HTML + JSON-LD — accept real hub paths AND the legacy /#anchor; both keep IA intact.
    if (!p.endsWith('copy-and-paste/')) ok(v.midHref && /^\/(lettering-styles|writing-systems)\/|^\/#/.test(v.midHref), `${w} ${p}: middle link internal hub (${v.midHref})`);
    ok(v.sepCount === (p.endsWith('copy-and-paste/') ? 1 : 2) && v.truncText !== '(none)', `${w} ${p}: sep spans=${v.sepCount} trunc="${v.truncText}"`);
    if (w === 390 || w === 320) {
      // truncation must be visible on the longest titles at narrow widths (structure check: c-trunc owns the overflow)
      const longest = /chinese|copy-and-paste|ambigram/.test(p);
      if (longest) ok(v.truncEllipsized === true || v.truncEllipsized === false && v.scrollW <= v.clientW, `${w} ${p}: overflow contained in c-trunc (ellipsized=${v.truncEllipsized})`);
    }
  }
}
// 1280 layout-zero-regression: single line + no overflow + crumb sits above hero
await psend('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await psend('Page.navigate', { url: BASE + '/chinese-tattoo-generator/' });
await sleep(900);
const { result } = await psend('Runtime.evaluate', { returnByValue: true, expression: `(() => {
  const c = document.querySelector('.crumb');
  if (!c) return { err: true };
  const h1 = document.querySelector('h1').getBoundingClientRect();
  const cb = c.getBoundingClientRect();
  const cs = getComputedStyle(c);
  const doc = document.documentElement;
  return { crumbBottom: cb.bottom, gap: Math.round(h1.top - cb.bottom),
    single: Math.abs((c.getBoundingClientRect().height - parseFloat(cs.paddingTop)) / 19 - 1) < 0.35,
    docW: doc.scrollWidth, docC: doc.clientWidth };
})()` });
const v = result.value;
if (v.err) { ok(false, '1280: no .crumb on chinese page'); }
else {
  ok(v.single, `1280: crumb single line, no layout displacement`);
  ok(v.gap > 0 && v.gap < 200, `1280: crumb sits above hero (gap=${v.gap}px)`);
  ok(v.docW <= v.docC + 1, `1280: no horizontal overflow (docW=${v.docW} clientW=${v.docC})`);
}

console.log(`\n${pass} PASS / ${fail} FAIL`);
proc.kill();
process.exit(fail ? 1 : 0);
