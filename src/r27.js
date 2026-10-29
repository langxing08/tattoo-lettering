// R27 (t_74caf335) — client layer for the korean + greek culture pages.
//   korean: #r27sug — one-way romanization → Hangul suggestions. Typed latin
//           (annyeong, sarang, him…) yields up to 3 candidate readings; clicking
//           one fills #txt. Ambiguous batchim clusters yield multiple candidates,
//           never a silent single pick. Suggestions are candidates only — the
//           page says so; we never auto-convert the input.
//   greek:  .gpanel .gk buttons insert their letter at the #txt cursor.
// Pages opt in by markup presence; no-ops elsewhere (same contract as r23.js).
(function () {
  'use strict';
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // ---------- romanization → Hangul (revised romanization, approximate) ----------
  var CHO = { g: 'ㄱ', kk: 'ㄲ', n: 'ㄴ', d: 'ㄷ', tt: 'ㄸ', r: 'ㄹ', l: 'ㄹ', m: 'ㅁ', b: 'ㅂ', pp: 'ㅃ', s: 'ㅅ', ss: 'ㅆ', '': 'ㅇ', j: 'ㅈ', jj: 'ㅉ', ch: 'ㅊ', k: 'ㅋ', t: 'ㅌ', p: 'ㅍ', h: 'ㅎ' };
  var JUNG = { a: 'ㅏ', ae: 'ㅐ', ya: 'ㅑ', yae: 'ㅒ', eo: 'ㅓ', e: 'ㅔ', yeo: 'ㅕ', ye: 'ㅖ', o: 'ㅗ', wa: 'ㅘ', wae: 'ㅙ', oe: 'ㅚ', yo: 'ㅛ', u: 'ㅜ', wo: 'ㅝ', we: 'ㅞ', wi: 'ㅟ', yu: 'ㅠ', eu: 'ㅡ', ui: 'ㅢ', i: 'ㅣ' };
  var JONG = { g: 'ㄱ', kk: 'ㄲ', gs: 'ㄳ', n: 'ㄴ', nj: 'ㄵ', nh: 'ㄶ', d: 'ㄷ', l: 'ㄹ', lg: 'ㄺ', lm: 'ㄻ', lb: 'ㄼ', ls: 'ㄽ', lt: 'ㄾ', lp: 'ㄿ', lh: 'ㅀ', m: 'ㅁ', b: 'ㅂ', bs: 'ㅄ', s: 'ㅅ', ss: 'ㅆ', ng: 'ㅇ', j: 'ㅈ', c: 'ㅊ', k: 'ㄱ', t: 'ㅅ', p: 'ㅂ', h: 'ㅎ' };
  var LEAD = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var WIDE = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  var FINAL = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  function syllable(cho, jung, jong) {
    var ci = LEAD.indexOf(cho), ji = WIDE.indexOf(jung), fi = FINAL.indexOf(jong || ' ');
    if (ci < 0 || ji < 0) return null;
    return String.fromCharCode(0xAC00 + ci * 588 + ji * 28 + (fi < 0 ? 0 : fi));
  }
  function longestKey(map, str, i) {
    var best = null;
    var max = Math.min(str.length - i, 3);
    for (var n = max; n >= 1; n--) {
      var k = str.slice(i, i + n);
      if (k in map) { best = k; break; }
    }
    return best;
  }
  // recursive parse with backtracking — collects complete parses only
  function parse(str, i, out, results, limit) {
    if (results.length >= limit) return;
    if (i >= str.length) { results.push(out.join('')); return; }
    // initial consonant (empty key = silent ㅇ) — try longest first
    var cands = [];
    var ck = longestKey(CHO, str, i);
    if (ck !== null) cands.push(ck);
    if (ck !== '') cands.push(''); // also try vowel-initial syllable
    for (var ci = 0; ci < cands.length; ci++) {
      var c = cands[ci];
      var j = i + c.length;
      var vk = longestKey(JUNG, str, j);
      if (vk === null) continue;
      j += vk.length;
      // final consonant: longest jong match, but every shorter valid split is a
      // candidate too (batchim ambiguity → multiple readings, per contract)
      var jongs = [];
      var jk = longestKey(JONG, str, j);
      if (jk !== null) {
        jongs.push(jk);
        // shorter alternatives that still parse (e.g. 'nn' → ㄴ|ㄴ vs ㄴㄴ merge)
        for (var n = jk.length - 1; n >= 1; n--) {
          var head = jk.slice(0, n);
          if (head in JONG) jongs.push(head);
        }
      }
      jongs.push('');
      for (var ji = 0; ji < jongs.length; ji++) {
        var jo = jongs[ji];
        var syl = syllable(CHO[c], JUNG[vk], jo ? JONG[jo] : ' ');
        if (syl === null) continue;
        out.push(syl);
        parse(str, j + jo.length, out, results, limit);
        out.pop();
        if (results.length >= limit) return;
      }
    }
  }
  // onset maximization: a silent-ㅇ syllable start after the first syllable is
  // possible but dispreferred (가족 over 갖옼, 하나 over 한아) — rank candidates
  // by that penalty, keep discovery order as tiebreak.
  function onsetPenalty(hangul) {
    var p = 0;
    for (var i = 0; i < hangul.length; i++) {
      var lead = Math.floor((hangul.charCodeAt(i) - 0xAC00) / 588);
      if (i > 0 && lead === 11) p++; // ㅇ onset on a non-first syllable
    }
    return p;
  }
  function romanizeToHangul(input, limit) {
    var results = [];
    parse(input.toLowerCase(), 0, [], results, 9);
    // dedupe, rank, keep first `limit`
    var seen = {}, uniq = [];
    for (var i = 0; i < results.length; i++) if (!seen[results[i]]) { seen[results[i]] = 1; uniq.push(results[i]); }
    uniq.sort(function (a, b) { return onsetPenalty(a) - onsetPenalty(b); });
    return uniq.slice(0, limit || 3);
  }

  function init() {
    // greek letter panel — insert at cursor
    $$('.gpanel .gk').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var txt = $('#txt');
        if (!txt) return;
        var g = btn.getAttribute('data-g') || '';
        var pos = txt.selectionStart == null ? txt.value.length : txt.selectionStart;
        txt.value = txt.value.slice(0, pos) + g + txt.value.slice(txt.selectionEnd == null ? pos : txt.selectionEnd);
        var np = pos + g.length;
        try { txt.setSelectionRange(np, np); } catch (e) {}
        txt.focus();
        txt.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });

    // korean romanization suggestions — one-way latin → Hangul candidates
    var host = $('#r27sug'), txt = $('#txt');
    if (!host || !txt) return;
    var LATIN = /^[a-z]+$/;
    function render() {
      var v = (txt.value || '').trim().toLowerCase();
      if (!v || !LATIN.test(v) || v.length < 2) { host.hidden = true; host.textContent = ''; return; }
      var cands = romanizeToHangul(v, 3);
      if (!cands.length) { host.hidden = true; host.textContent = ''; return; }
      host.textContent = '';
      cands.forEach(function (hg) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = hg;
        b.setAttribute('aria-label', 'Use ' + hg);
        b.addEventListener('click', function () {
          txt.value = hg;
          host.hidden = true;
          host.textContent = '';
          txt.dispatchEvent(new Event('input', { bubbles: true }));
        });
        host.appendChild(b);
      });
      var note = document.createElement('span');
      note.className = 'helper';
      note.style.margin = '0 0 0 6px';
      note.textContent = 'Hangul suggestions — candidates only, verify before ink';
      host.appendChild(note);
      host.hidden = false;
    }
    txt.addEventListener('input', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
