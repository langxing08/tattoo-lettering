// runes.js — client-side rune mapping for the viking page (loads after unicode-map).
// Pure letter mapping, never translation (moyin §4.1 判据). Kept separate so tool.js
// stays byte-identical for all other pages.
(function () {
  'use strict';
  // mirror src/runic-map.js tables (built copy is /runes.js; source of truth src/)
  var ELDER = { a:'ᚨ',b:'ᛒ',c:'ᚲ',d:'ᛞ',e:'ᛖ',f:'ᚠ',g:'ᚷ',h:'ᚺ',i:'ᛁ',j:'ᛃ',k:'ᚲ',l:'ᛚ',m:'ᛗ',n:'ᚾ',o:'ᛟ',p:'ᛈ',q:'ᚲ',r:'ᚱ',s:'ᛊ',t:'ᛏ',u:'ᚢ',v:'ᚠ',w:'ᚹ',x:'ᛪ',y:'ᛃ',z:'ᛉ',th:'ᚦ',ng:'ᛜ',ae:'ᚨ',oe:'ᛟ',ei:'ᛁ' };
  var YOUNGER_LB = { a:'ᚬ',b:'ᛒ',c:'ᚴ',d:'ᛑ',e:'ᛁ',f:'ᚠ',g:'ᚴ',h:'ᚼ',i:'ᛁ',j:'ᛁ',k:'ᚴ',l:'ᛚ',m:'ᛘ',n:'ᚾ',o:'ᚢ',p:'ᛒ',q:'ᚴ',r:'ᚱ',s:'ᛋ',t:'ᛏ',u:'ᚢ',v:'ᚠ',w:'ᚹ',x:'ᛪ',y:'ᛁ',z:'ᛋ',th:'ᚦ',ng:'ᛝ',ae:'ᚬ',oe:'ᚢ',ei:'ᛁ' };
  var YOUNGER_ST = { a:'ᛆ',b:'ᛓ',c:'ᚴ',d:'ᛑ',e:'ᛁ',f:'ᚠ',g:'ᚴ',h:'ᚽ',i:'ᛁ',j:'ᛁ',k:'ᚴ',l:'ᛧ',m:'ᛙ',n:'ᚿ',o:'ᚢ',p:'ᛓ',q:'ᚴ',r:'ᚱ',s:'ᛌ',t:'ᛐ',u:'ᚢ',v:'ᚠ',w:'ᚹ',x:'ᛪ',y:'ᛁ',z:'ᛋ',th:'ᚦ',ng:'ᛝ',ae:'ᛆ',oe:'ᚢ',ei:'ᛁ' };
  var DOTTED = { a:'ᚬ',b:'ᛓ',c:'ᚴ',d:'ᛑ',e:'ᛁ',f:'ᚠ',g:'ᚵ',h:'ᚼ',i:'ᛁ',j:'ᛁ',k:'ᚴ',l:'ᛚ',m:'ᛘ',n:'ᚿ',o:'ᚢ',p:'ᛔ',q:'ᚴ',r:'ᚱ',s:'ᛋ',t:'ᛐ',u:'ᚢ',v:'ᚠ',w:'ᚹ',x:'ᛪ',y:'ᛁ',z:'ᛋ',th:'ᚦ',ng:'ᛝ',ae:'ᚬ',oe:'ᚢ',ei:'ᛁ' };
  var MAPS = {
    'elder-futhark': ELDER, 'younger-futhark': YOUNGER_LB, 'longbranch': YOUNGER_LB,
    'shorttwig': YOUNGER_ST, 'dotted': DOTTED, 'stave': YOUNGER_LB,
  };
  function toRunes(text, map) {
    var t = (text || '').toLowerCase(), out = '', i = 0;
    outer: while (i < t.length) {
      var ds = ['th', 'ng', 'ae', 'oe', 'ei'];
      for (var d = 0; d < ds.length; d++) {
        if (t.substr(i, 2) === ds[d] && map[ds[d]]) { out += map[ds[d]]; i += 2; continue outer; }
      }
      var ch = t[i];
      out += map[ch] || ch;
      i++;
    }
    return out;
  }
  // expose to tool.js's rune hook (tool.js calls window.tlgRunes when present)
  window.tlgRunes = { maps: MAPS, toRunes: toRunes };
  // R15: tool.js ran first and rendered raw Latin (tlgRunes not yet defined);
  // ask it to re-render now that the mapping tables exist.
  if (typeof window.tlgRerender === 'function') window.tlgRerender();
  // strat-2026-12-16-c9a7c20e: in-body cross-link on /rune-tattoo-meanings only.
  // runes.js is this task's single writable surface for the rune page, so the link
  // is injected here instead of the page component; strictly a no-op on every other
  // route (pathname guard below).
  if (/(?:^|\/)rune-tattoo-meanings\/?$/.test(window.location.pathname)) {
    var p = document.createElement('p');
    p.style.margin = '18px 0 0';
    p.appendChild(document.createTextNode('Want a gothic counterpart to your rune piece? See the '));
    var a = document.createElement('a');
    a.href = '/old-english-tattoo-lettering/';
    a.textContent = 'old english lettering tattoo';
    p.appendChild(a);
    p.appendChild(document.createTextNode(' guide for the blackletter styles that pair with runic work.'));
    var host = document.querySelector('article') || document.querySelector('main') || document.body;
    host.appendChild(p);
  }
})();
