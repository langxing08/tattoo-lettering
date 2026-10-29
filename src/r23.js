// R23a (t_2ac9f100) — client layer for the R23 additions.
// Pages opt in by markup presence; every branch no-ops elsewhere.
//   numbers page: #rnCard (grid entry) + #rnConv (6-layout widget)
//   style pages:  .preset-chip sample-text shortcuts (fill #txt, tool.js re-renders)
//   alphabet:     #azText live re-render + [data-az] style filter chips
//   morse:        #morseText live encode (wrist/spine/collarbone) + dot-dash count
// Keep the same conversion truth as build.mjs SSR (standard Roman set, standard
// Morse table) — the visible SSR output and the live output must never disagree.
(function () {
  'use strict';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // ---------- roman numerals (mirror of build.mjs toRoman/romanLayouts) ----------
  var R_TABLE = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function toRoman(n) {
    if (!Number.isInteger(n) || n <= 0 || n > 3999) return '';
    var out = '';
    for (var i = 0; i < R_TABLE.length; i++) {
      while (n >= R_TABLE[i][0]) { out += R_TABLE[i][1]; n -= R_TABLE[i][0]; }
    }
    return out;
  }
  function romanLayouts(d) {
    var M = toRoman(d.m), D = toRoman(d.d), Y = toRoman(d.y);
    var full = [M, D, Y].filter(Boolean);
    function count(s) { return (s.match(/[MDCLXVI]/g) || []).length; }
    return [
      ['Full date with separators', full.join(' \u00b7 ')],
      ['Year only', Y],
      ['Stacked lines', full.join('\n')],
      ['Compact single line', full.join('')],
      ['Dotted numerals', full.join('.')],
      ['Day \u00b7 month \u00b7 year (EU order)', [D, M, Y].filter(Boolean).join(' \u00b7 ')],
    ].map(function (p) { return { label: p[0], val: p[1], count: count(p[1]) }; });
  }
  // accepts 6/21/1998, 6-21-1998, 6.21.1998, 1998/6/21
  function parseDate(s) {
    var t = String(s || '').trim().split(/[\s\/\-.]+/).filter(Boolean).map(Number);
    if (t.length !== 3 || t.some(isNaN)) return null;
    var y, m, d;
    if (t[0] > 999) { y = t[0]; m = t[1]; d = t[2]; } else { m = t[0]; d = t[1]; y = t[2]; }
    if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1 || y > 3999) return null;
    return { m: m, d: d, y: y };
  }
  // ---------- morse (mirror of build.mjs MORSE) ----------
  var MORSE = { A: '\u2022\u2013', B: '\u2013\u2022\u2022\u2022', C: '\u2013\u2022\u2013\u2022', D: '\u2013\u2022\u2022', E: '\u2022', F: '\u2022\u2022\u2013\u2022', G: '\u2013\u2013\u2022', H: '\u2022\u2022\u2022\u2022', I: '\u2022\u2022', J: '\u2022\u2013\u2013\u2013', K: '\u2013\u2022\u2013', L: '\u2022\u2013\u2022\u2022', M: '\u2013\u2013', N: '\u2013\u2022', O: '\u2013\u2013\u2013', P: '\u2022\u2013\u2013\u2022', Q: '\u2013\u2013\u2022\u2013', R: '\u2022\u2013\u2022', S: '\u2022\u2022\u2022', T: '\u2013', U: '\u2022\u2022\u2013', V: '\u2022\u2022\u2022\u2013', W: '\u2022\u2013\u2013', X: '\u2013\u2022\u2022\u2013', Y: '\u2013\u2022\u2013\u2013', Z: '\u2013\u2013\u2022\u2022', 0: '\u2013\u2013\u2013\u2013\u2013', 1: '\u2022\u2013\u2013\u2013\u2013', 2: '\u2022\u2022\u2013\u2013\u2013', 3: '\u2022\u2022\u2022\u2013\u2013', 4: '\u2022\u2022\u2022\u2013', 5: '\u2022\u2022\u2022\u2022\u2022', 6: '\u2013\u2022\u2022\u2022\u2022', 7: '\u2013\u2013\u2022\u2022\u2022', 8: '\u2013\u2013\u2013\u2022\u2022', 9: '\u2013\u2013\u2013\u2013\u2022' };
  function morseCodes(t) {
    return String(t || '').toUpperCase().split('').filter(function (ch) { return MORSE[ch]; }).map(function (ch) { return MORSE[ch]; });
  }
  function renderMorse(t) {
    var codes = morseCodes(t);
    var outs = $$('.morse-lay .morse-out');
    if (outs.length >= 3) {
      outs[0].textContent = codes.join('   ');
      outs[1].innerHTML = codes.map(function (c) { return c.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }).join('<br>');
      var half = Math.ceil(codes.length / 2);
      outs[2].innerHTML = codes.slice(0, half).join('   ') + (codes.length ? '<br>' : '') + codes.slice(half).join('   ');
    }
    var count = $('#morseCount');
    if (count) {
      var n = codes.join('').replace(/[^\u2022\u2013]/g, '').length;
      count.innerHTML = 'This text is ' + n + ' dots and dashes \u2014 check it against the <a href="/tattoo-size-chart/">size chart</a> before you ink.';
    }
  }

  // ---------- copy helper (matches site feedback style: button confirms in place) ----------
  function copyText(txt, btn) {
    var done = function () {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = 'Copied \u2713';
      setTimeout(function () { btn.textContent = old; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  }

  function init() {
    // 1. preset chips (typewriter/graffiti/handwriting): fill the tool input and
    //    let tool.js's own input handler re-render the cards.
    $$('.preset-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var txt = $('#txt');
        if (!txt) return;
        txt.value = chip.getAttribute('data-preset') || '';
        txt.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });

    // 2. roman numeral converter — grid entry card (#rnCard) + widget (#rnConv)
    var rnCard = $('#rnCard'), rnConv = $('#rnConv');
    function updateFromCard() {
      var d = parseDate(rnDate.value);
      var out = $('#rnOut');
      if (!d) { if (out && rnDate.value.trim()) out.textContent = '\u2014'; return; }
      if (out) out.textContent = toRoman(d.y);
    }
    var rnDate = $('#rnDate');
    if (rnCard && rnDate) {
      rnDate.addEventListener('input', updateFromCard);
      var rnCopy = $('#rnCopy');
      if (rnCopy) rnCopy.addEventListener('click', function () { copyText($('#rnOut').textContent, rnCopy); });
    }
    var rnDate2 = $('#rnDate2');
    if (rnConv && rnDate2) {
      // rebuild rows with fresh values, labels static (SSR owns the initial set)
      function widgetRows(d) {
        $$('.rn-row', rnConv).forEach(function (row, i) {
          var l = romanLayouts(d)[i];
          if (!l) return;
          var val = $('.rn-val', row), n = $('.rn-n', row), btn = $('.rn-rowcopy', row);
          if (val) val.textContent = l.val;
          if (n) n.textContent = l.count + ' letters';
          if (btn) btn.setAttribute('data-copy', l.val);
        });
      }
      rnDate2.addEventListener('input', function () {
        var d = parseDate(rnDate2.value);
        if (d) widgetRows(d);
      });
      $$('.rn-rowcopy', rnConv).forEach(function (btn) {
        btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy') || '', btn); });
      });
    }

    // 3. alphabet page — live specimen text + style filter chips
    var azText = $('#azText');
    if (azText) {
      azText.addEventListener('input', function () {
        var t = azText.value || ' ';
        $$('.spec-you').forEach(function (el) { el.textContent = t; });
      });
    }
    var azChips = $$('[data-az]');
    if (azChips.length) {
      azChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var az = chip.getAttribute('data-az');
          azChips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
          $$('.az-group').forEach(function (g) {
            g.hidden = az !== 'all' && g.getAttribute('data-az-style') !== az;
          });
        });
      });
    }

    // 4. morse page — live encode
    var morseText = $('#morseText');
    if (morseText) morseText.addEventListener('input', function () { renderMorse(morseText.value); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
