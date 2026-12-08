// tool.js — client-side lettering tool (P0). No network requests except /api/waitlist and event reporting via src/analytics/track.js (POST /api/_site/events, + optional GA4 pass-through).
(function () {
  'use strict';
  // R13.6: per-page SSR example (numbers page ships "1996"); read it from the
  // first SSR'd card instead of hardcoding, so client hydration matches SSR.
  var FIRST_CARD = document.querySelector('.card .samp');
  var EXAMPLE = (FIRST_CARD && FIRST_CARD.textContent) || 'Maria';
  var MAXLEN = 30;

  // R15 (moying §1.2): on the home page, clicking a Writing-systems chip swaps the
  // input placeholder + helper to that system's prompt, and per-cat example text
  // replaces the sample shown in that cat's cards. Culture pages hardcode their own
  // placeholder server-side and never hit this (chips there are page-local).
  var CULTURE_PROMPTS = {
    chinese: { ph: '粘贴你已确认的汉字…', hint: 'Paste the characters you already verified — this tool renders text, it does not translate.', ex: '勇气' },
    kanji: { ph: '確認済みの漢字を貼り付け…', hint: 'Paste the kanji you already verified — this tool renders text, it does not translate.', ex: '武士道' },
    korean: { ph: '확인받은 한글을 입력…', hint: 'Type the Hangul you already verified — or type romanized Korean and pick a transliteration suggestion.', ex: '사랑' },
    arabic: { ph: 'الصق نصك المؤكد…', hint: 'Paste the text you already verified — this tool renders text, it does not translate.', ex: 'سلام' },
    greek: { ph: 'Γράψτε τα ελληνικά σας…', hint: 'Type your Greek letters — use the letter panel below if your keyboard has none.', ex: 'ΑΩ' },
    viking: { ph: 'Your name or word…', hint: 'Type your name or a word — runes read best in 3–8 letters.', ex: 'rune' },
    ambigram: { ph: 'Your name or phrase…', hint: 'Try your name, a date, or a short quote.', ex: 'MASON' },
    tribal: { ph: 'Your name…', hint: 'Type your name — wide letterforms read best in short words.', ex: 'Maria' },
  };
  var helperEl = $('.inputrow .helper');
  function applyCulturePrompt(cat) {
    var p = CULTURE_PROMPTS[cat];
    if (!p) return;
    if (input) {
      input.placeholder = p.ph;
      if (input.dir !== undefined) input.dir = cat === 'arabic' ? 'rtl' : 'auto';
    }
    if (helperEl) helperEl.textContent = p.hint;
  }
  var PNG_LONG_EDGE = 2000;

  function $(s, el) { return (el || document).querySelector(s); }
  function $all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  // --- event reporting: ONE funnel, src/analytics/track.js (change: analytics on the live site) ---
  // The helper owns every report: POST /api/_site/events at the moment each event
  // happens (key events at their user-action triggers below, page_view when this
  // route's view actually happens) plus the GA4 pass-through when the tags loaded.
  // The helper itself never fires on load — this wiring reports page_view.
  var trackReady = import('/analytics/track.js').catch(function () {}).then(function () {
    return window.tlgTrack; // undefined if the import failed — track() then reports nothing
  });
  function track(event, params) {
    trackReady.then(function (T) { if (T) T.event(event, params || {}); }).catch(function () {});
  }
  // page_view — at route-change time for this MPA: when this page's view happens
  // (DOMContentLoaded), not merely because a script evaluated.
  function reportPageView() {
    trackReady.then(function (T) { if (T) T.pageView(); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reportPageView);
  else reportPageView();
  function sourcePage() {
    return location.pathname.replace(/\/index\.html$/, '/') || '/';
  }

  // --- toast ---
  var toastEl = null, toastTimer = null;
  function toast(msg, ok) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = (ok ? '<span class="dot">●</span> ' : '') + msg;
    toastEl.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.style.display = 'none'; }, 2600);
  }

  // --- input handling ---
  var input = $('#txt');
  var cards = $all('.card');
  // R15.4 (moceqa §5.2): ambigram page has no #txt — dual inputs #wA/#wB drive the
  // cards instead. currentText() reads them live; typing in either re-renders the
  // grid (cards preview "WORD1/WORD2"; PNG filename follows via slugText).
  var wA = $('#wA'), wB = $('#wB');
  function ambText() {
    var a = ((wA && (wA.value || wA.placeholder)) || '').trim();
    var b = ((wB && (wB.value || wB.placeholder)) || '').trim();
    if (a && b) {
      var bC = b.slice(0, MAXLEN);
      var aC = a.slice(0, Math.max(1, MAXLEN - bC.length - 1));
      return aC + '/' + bC;
    }
    return (a || b).slice(0, MAXLEN);
  }
  var previewTracked = false;
  var debounceTimer = null;

  function currentText() {
    if (input) {
      var v = input.value.trim();
      if (v.length) return v.slice(0, MAXLEN);
      return EXAMPLE;
    }
    if (wA || wB) {
      var t = ambText();
      if (t.length) return t;
    }
    return EXAMPLE;
  }

  function isPrintable(ch) {
    var code = ch.codePointAt(0);
    // allow ASCII printable + Latin-1 letters/digits/punct + curly quotes/dashes
    if (code >= 32 && code <= 0x24F) return true;
    // R15 culture cluster: widen the gate for the scripts the culture pages render —
    // Arabic (0600–06FF + supplements), Runic (16A0–16FF), kana (3040–30FF),
    // CJK unified (3400–9FFF + ext A), CJK punctuation (3000–303F), fullwidth (FF00–FFEF).
    if (code >= 0x0600 && code <= 0x08FF) return true;
    if (code >= 0x16A0 && code <= 0x16FF) return true;
    // R27 (t_74caf335): Greek block + Coptic (0370–03FF; tonos vowels live there)
    if (code >= 0x0370 && code <= 0x03FF) return true;
    // R27: Hangul — jamo (1100–11FF), compat jamo (3130–318F), syllables (AC00–D7AF)
    if (code >= 0x1100 && code <= 0x11FF) return true;
    if (code >= 0x3130 && code <= 0x318F) return true;
    if (code >= 0xA960 && code <= 0xA97F) return true;
    if (code >= 0xAC00 && code <= 0xD7FF) return true;
    if (code >= 0x3000 && code <= 0x30FF) return true;
    if (code >= 0x3400 && code <= 0x9FFF) return true;
    if (code >= 0xF900 && code <= 0xFAFF) return true;
    if (code >= 0xFF00 && code <= 0xFFEF) return true;
    return false;
  }

  function sanitize(str) {
    var out = '';
    for (var ch of str) {
      // R15.5 P0 (bug: CJK/arabic input wiped on type): isPrintable gate must run
      // FIRST — hanzi (3400+)/kana/arabic all pass it, but the old codePointAt>0x2100
      // emoji check ran before and ate them. isPrintable unchanged; only the order.
      if (isPrintable(ch)) { out += ch; continue; }
      if (ch.codePointAt(0) > 0x2100) { // emoji & symbols block → filter with hint
        toast('Emojis aren\'t available in tattoo lettering — letters, numbers and punctuation only.');
        continue;
      }
    }
    return out.slice(0, MAXLEN);
  }

  // detect missing glyph coverage: font stacks w/ limited charset render fallback in browser;
  // heuristic — canvas measure width comparison against fallback rendering
  var missingFonts = {};
  function markMissing(el) {
    var card = el.closest('.card');
    if (!card) return;
    card.classList.add('degraded');
    el.style.color = 'var(--ink-45)';
    var meta = $('.meta', card);
    if (meta && !$('.fallback-hint', meta)) {
      var hint = document.createElement('span');
      hint.className = 'fallback-hint';
      hint.style.cssText = 'font-size:11px;color:var(--ink-45);margin-left:8px';
      hint.textContent = 'fallback: some characters not available in this font';
      meta.appendChild(hint);
    }
  }
  function unmarkMissing(card) {
    card.classList.remove('degraded');
    var hint = $('.fallback-hint', card);
    if (hint) hint.remove();
    var s = $('.samp', card);
    if (s) s.style.color = '';
  }

  function checkCoverage(card) {
    var el = $('.samp', card);
    var fam = card.getAttribute('data-family');
    var text = currentText();
    // has non-ASCII beyond Latin-1? Only then coverage risk exists for our latin subsets
    var risky = false;
    for (var ch of text) { if (ch.codePointAt(0) > 0x24F) { risky = true; break; } }
    if (!risky) { unmarkMissing(card); return; }
    var c = document.createElement('canvas').getContext('2d');
    c.font = '72px ' + fam;
    var wCustom = c.measureText(text).width;
    c.font = '72px monospace';
    // compare per-char: chars missing from the font will render at fallback widths — heuristic via actualBoundingBox
    var suspicious = 0;
    c.font = '72px ' + fam;
    for (var ch2 of text) {
      var m = c.measureText(ch2);
      if (m.width === 0) suspicious++;
    }
    if (suspicious > 0) markMissing(el); else unmarkMissing(card);
  }

  function renderCards() {
    var text = currentText();
    // R15: when a culture cat is active and the user hasn't typed, show that cat's
    // example (e.g. 勇气 for chinese) instead of the Latin default.
    var activeChip = document.querySelector('.chip[aria-pressed="true"]');
    var activeCat = activeChip ? activeChip.getAttribute('data-cat') : null;
    var usingExample = !(input && input.value && input.value.trim());
    if (usingExample && activeCat && CULTURE_PROMPTS[activeCat]) {
      text = CULTURE_PROMPTS[activeCat].ex;
    }
    cards.forEach(function (card) {
      var el = $('.samp', card);
      // R15: rune-mode cards render a transliteration, not the raw Latin text.
      // Map name comes from data-rune-map (build-side, culture.js); the table
      // lives in runes.js (window.tlgRunes). Latin cards (no data-rune-map) untouched.
      var runeMap = card.getAttribute('data-rune-map');
      var shown = text;
      if (runeMap && window.tlgRunes && window.tlgRunes.maps[runeMap]) {
        shown = window.tlgRunes.toRunes(text, window.tlgRunes.maps[runeMap]);
      }
      if (el.textContent !== shown) el.textContent = shown;
      checkCoverage(card);
    });
  }

  // R15.4: ambigram dual inputs re-render cards with the same debounce/sanitize/
  // preview_triggered semantics as the single-input pages.
  // R15.7 (IME composition guard): rewriting input.value while an IME composition
  // is in progress cancels the composition session, and the browser re-commits the
  // uncommitted text → duplicated/garbled characters (董海涛 → 董董海涛 /
  // emoemog董hait海涛 on mobile IMEs). During composition we only re-render cards;
  // sanitize + value rewrite + MAXLEN truncation run exactly once, on
  // compositionend, when the committed text is final.
  var composing = false;
  function bindInput(inp) {
    if (!inp) return;
    inp.addEventListener('compositionstart', function () { composing = true; });
    inp.addEventListener('compositionend', function () {
      composing = false;
      var clean = sanitize(inp.value);
      if (clean !== inp.value) inp.value = clean;
      renderCards();
      if (!previewTracked && inp.value.trim()) {
        previewTracked = true;
        track('preview_triggered');
      }
    });
    inp.addEventListener('input', function (ev) {
      // Never rewrite value mid-composition. Event.isComposing is the spec flag;
      // the `composing` var is belt-and-braces for browsers that don't set it.
      if (composing || (ev && ev.isComposing)) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(renderCards, 150);
        return;
      }
      var clean = sanitize(inp.value);
      if (clean !== inp.value) inp.value = clean;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        renderCards();
        if (!previewTracked && inp.value.trim()) {
          previewTracked = true;
          track('preview_triggered');
        }
      }, 150);
    });
  }
  [wA, wB].forEach(bindInput);
  if (input) bindInput(input);

  // --- chips filter ---
  // R13.11: chips only ship cats present on this page (build-side), so 0-result
  // clicks should be rare — but any filter that does yield 0 cards now shows a
  // friendly empty state with a link home instead of a silent blank grid.
  var emptyEl = $('#grid-empty');
  function updateEmpty(cat) {
    if (!emptyEl) return;
    var visible = 0;
    cards.forEach(function (card) { if (card.style.display !== 'none') visible++; });
    if (cat !== 'all' && visible === 0) emptyEl.hidden = false;
    else emptyEl.hidden = true;
  }
  $all('.chip').forEach(function (chip) {
    // R20.1: placement generator exclude chips carry no data-cat (they are multi-
    // select exclusions, not single-select filters) — leave them to r201.js.
    if (!chip.hasAttribute('data-cat')) return;
    chip.addEventListener('click', function () {
      var cat = chip.getAttribute('data-cat');
      $all('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      cards.forEach(function (card) {
        card.style.display = (cat === 'all' || card.getAttribute('data-cat') === cat) ? '' : 'none';
      });
      updateEmpty(cat);
      // R15: culture chips swap input prompt + per-cat example (home only — culture
      // pages have their own placeholder and cats that never match CULTURE_PROMPTS).
      if (cat === 'all') {
        if (input) { input.placeholder = 'Your name or phrase…'; input.dir = 'auto'; }
        if (helperEl) helperEl.textContent = 'Try your name, a date, or a short quote.';
      } else {
        applyCulturePrompt(cat);
      }
      renderCards();
    });
  });

  // --- clipboard ---
  function copyText(text, styleName) {
    var done = function (ok) {
      if (ok) { toast('Copied. Paste it anywhere.', true); track('copy_text', { style: styleName }); }
      else {
        // manual-select fallback
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try {
          var ok2 = document.execCommand('copy');
          toast(ok2 ? 'Copied. Paste it anywhere.' : 'Press Ctrl+C (or Cmd+C) to copy', ok2);
          if (ok2) track('copy_text', { style: styleName });
        } catch (e) { toast('Press Ctrl+C (or Cmd+C) to copy'); }
        ta.remove();
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else done(false);
  }

  // --- exports (canvas, client-only) ---
  function fontSpec(family, px) {
    return px + 'px ' + family;
  }
  function measureText(text, family, px) {
    var c = document.createElement('canvas').getContext('2d');
    c.font = fontSpec(family, px);
    var m = c.measureText(text);
    return { w: m.width, ascent: m.actualBoundingBoxAscent || px * 0.8, descent: m.actualBoundingBoxDescent || px * 0.25 };
  }
  function downloadBlob(blob, filename) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function slugText() {
    var t = currentText().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return t || 'lettering';
  }

  // --- watermark unit (R13.9; spec = moying-watermark-spec-v0.md §3/§4, draft A approved 2026-10-10) ---
  // Free PNG exports only — screen preview and SVG/paid exports stay clean (PRD v1.3.1 §B3/N5).
  var WM = {
    text: 'tattooletter.site',
    font: "'Space Mono','Courier New',ui-monospace,monospace",
    opacity: 0.45,          // fill-opacity semantics: single-pass fill, no double-darkening at overlaps
    sizeRatio: 0.03,        // font size + corner inset = short side × 3%
    minSizeRatio: 0.025,    // arbitration floor (spec §4)
    lsRatio: 0.0025,        // letter-spacing = short side × 0.25%
    inkDark: '#14120E',     // --ink: for light backgrounds / dark glyphs (default export)
    inkLight: '#F3EEE4',    // --paper: for dark backgrounds / light glyphs
    lumThreshold: 0.5
  };
  function wmRelLum(css) {
    var m = /#([0-9a-f]{6}|[0-9a-f]{3})/i.exec(css || '');
    var rgb = null;
    if (m) {
      var h = m[1].length === 3 ? m[1].replace(/([0-9a-f])/gi, '$1$1') : m[1];
      rgb = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    } else {
      var r = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(css || '');
      if (r) rgb = [+r[1], +r[2], +r[3]];
    }
    if (!rgb) return 0;
    var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }
  // light surface (rel luminance > 0.5) → dark ink; dark surface → light ink (spec D5)
  function wmInkFor(css) { return wmRelLum(css) > WM.lumThreshold ? WM.inkDark : WM.inkLight; }

  // Canvas injection for PNG export. glyphRect {x,y,w,h} (canvas coords) enables the
  // spec §4 arbitration: if glyphs invade the corner band, shrink to 2.5% floor —
  // never move the position, never drop the rotated twin.
  function drawWatermark(ctx, W, H, surfaceCss, glyphRect) {
    var S = Math.min(W, H);
    var fs = S * WM.sizeRatio, ls = S * WM.lsRatio, m = S * WM.sizeRatio;
    ctx.save();
    ctx.font = fs + 'px ' + WM.font;
    if ('letterSpacing' in ctx) ctx.letterSpacing = ls + 'px';
    if (glyphRect) {
      var tw = ctx.measureText(WM.text).width;
      var bandX0 = W - m - tw - fs * 0.2, bandY0 = H - m - fs * 0.35;
      var hit = !(glyphRect.x + glyphRect.w < bandX0 || glyphRect.y + glyphRect.h < bandY0);
      if (hit && fs > S * WM.minSizeRatio + 0.001) {
        var k = WM.minSizeRatio / WM.sizeRatio;
        fs *= k; ls *= k;
        ctx.font = fs + 'px ' + WM.font;
        if ('letterSpacing' in ctx) ctx.letterSpacing = ls + 'px';
      }
    }
    ctx.fillStyle = wmInkFor(surfaceCss);
    ctx.globalAlpha = WM.opacity;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    var x = W - m, y = H - m;
    ctx.fillText(WM.text, x, y); // bottom-right, upright
    ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI); ctx.translate(-W / 2, -H / 2);
    ctx.fillText(WM.text, x, y); // top-left 180° twin — domain stays readable in the flipped viewing pose
    ctx.restore();
    return { fontSize: fs, letterSpacing: ls, ink: wmInkFor(surfaceCss) };
  }

  // SVG injection group (spec §3 template, verbatim structure) — B3 ambigram page reuses this entry.
  function wmSvgGroup(W, H, surfaceCss, glyphRect) {
    var S = Math.min(W, H);
    var fs = S * WM.sizeRatio, ls = S * WM.lsRatio, m = S * WM.sizeRatio;
    if (glyphRect) {
      var tw = WM.text.length * fs * 0.6 + WM.text.length * ls; // Space Mono ≈ 0.6em advance
      var bandX0 = W - m - tw - fs * 0.2, bandY0 = H - m - fs * 0.35;
      var hit = !(glyphRect.x + glyphRect.w < bandX0 || glyphRect.y + glyphRect.h < bandY0);
      if (hit && fs > S * WM.minSizeRatio + 0.001) {
        var k = WM.minSizeRatio / WM.sizeRatio;
        fs *= k; ls *= k;
      }
    }
    var x = W - m, y = H - m;
    return '<g id="tlg-watermark" fill="' + wmInkFor(surfaceCss) + '" fill-opacity="0.45"' +
      ' font-family="' + WM.font.replace(/"/g, '&quot;') + '" font-size="' + fs + '" letter-spacing="' + ls + '">' +
      '<text x="' + x + '" y="' + y + '" text-anchor="end">' + WM.text + '</text>' +
      '<text x="' + x + '" y="' + y + '" text-anchor="end" transform="rotate(180 ' + (W / 2) + ' ' + (H / 2) + ')">' + WM.text + '</text></g>';
  }
  // public unit entry (B3 ambigram free exports + self-test hook)
  window.tlgWatermark = { draw: drawWatermark, svgGroup: wmSvgGroup, inkFor: wmInkFor, params: WM };

  function exportPNG(family, styleName, sizePt) {
    toast('Rendering your file… usually under a minute.');
    var text = currentText();
    var pt = sizePt || 160;
    var base = measureText(text, family, pt);
    var w = Math.ceil(base.w) + pt * 0.4, h = Math.ceil(base.ascent + base.descent) + pt * 0.4;
    var scale = Math.min(1, PNG_LONG_EDGE / Math.max(w, h)); // long edge ≤ 2000px
    var canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    var ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.font = fontSpec(family, pt);
    ctx.fillStyle = '#14120E';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, pt * 0.2, pt * 0.2 + base.ascent);
    // free PNG carries the light watermark (glyph ink #14120E → dark-ink version; spec D5)
    drawWatermark(ctx, w, h, '#14120E', { x: pt * 0.2, y: pt * 0.2, w: base.w, h: base.ascent + base.descent });
    canvas.toBlob(function (blob) {
      if (!blob) { toast('Export failed — try again.'); return; }
      downloadBlob(blob, slugText() + '-' + styleName.toLowerCase().replace(/\s+/g, '-') + '.png');
      toast('PNG downloaded — light watermark included.', true);
      track('download_png', { style: styleName });
      showUpgradeNudge();
    }, 'image/png');
  }

  function exportSVG(family, styleName, sizePt) {
    var text = currentText();
    var pt = sizePt || 160;
    var base = measureText(text, family, pt);
    var w = Math.ceil(base.w) + pt * 0.4, h = Math.ceil(base.ascent + base.descent) + pt * 0.4;
    var escXml = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    var famAttr = family.replace(/"/g, '&quot;');
    // embed the self-hosted woff2 so the SVG renders anywhere (screen-size, no watermark)
    embedFontStyle(family).then(function (fontStyle) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
        (fontStyle ? '<defs><style>' + fontStyle + '</style></defs>' : '') +
        '<text x="' + (pt * 0.2) + '" y="' + (pt * 0.2 + base.ascent) + '" font-family="' + famAttr + '" font-size="' + pt + '" fill="#14120E">' + escXml + '</text></svg>';
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), slugText() + '-' + styleName.toLowerCase().replace(/\s+/g, '-') + '.svg');
      toast('SVG downloaded — screen size, no watermark.', true);
      showUpgradeNudge();
    });
  }

  // fetch the self-hosted woff2 for a family and return an @font-face rule with a data URI
  var famFileMap = {}; // 'Great Vibes' -> '/fonts/GreatVibes-400-normal.woff2' (built from stack names)
  function fontFileFor(stackName) {
    if (!famFileMap[stackName]) {
      var fname = stackName.replace(/\s+/g, '') + '-400-normal.woff2';
      famFileMap[stackName] = '/fonts/' + fname;
    }
    return famFileMap[stackName];
  }
  function embedFontStyle(family) {
    var stackName = family.split(',')[0].replace(/'/g, '').trim();
    var url = fontFileFor(stackName);
    return fetch(url).then(function (r) {
      if (!r.ok) return '';
      return r.arrayBuffer();
    }).then(function (buf) {
      if (!buf) return '';
      var bytes = new Uint8Array(buf), parts = [];
      for (var i = 0; i < bytes.length; i += 8192) { // chunked to avoid call-stack limits on larger fonts
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)));
      }
      var b64 = btoa(parts.join(''));
      return "@font-face{font-family:'" + stackName + "';src:url(data:font/woff2;base64," + b64 + ") format('woff2');}";
    }).catch(function () { return ''; });
  }

  // upgrade nudge after download_png (PRD §4.3.3)
  var nudged = false;
  function showUpgradeNudge() {
    if (nudged) return;
    nudged = true;
    setTimeout(function () { toast('Need a print-ready file for your artist?'); }, 1800);
  }

  // --- style detail modal ---
  var modal = null;
  function openModal(card) {
    var family = card.getAttribute('data-family');
    var name = card.getAttribute('data-name');
    var text = currentText();
    closeModal();
    // R23a: per-card license line — Apache-2.0 families (Special Elite, Homemade
    // Apple) must never be labeled OFL (moyin-r22-outlines §7 risk note).
    var lic = card.getAttribute('data-license') === 'Apache-2.0'
      ? 'Apache License 2.0'
      : 'SIL Open Font License 1.1';
    modal = document.createElement('div');
    modal.className = 'overlay';
    modal.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + name + ' style detail">' +
      '<div class="mhead"><span class="nm">' + name + '</span><span class="hint mono" style="font-size:11px">your text: ' + text + '</span><button class="x" type="button">ESC ✕</button></div>' +
      '<div class="stage" style="font-family:' + family + '">' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>' +
      '<div class="ctrls"><span class="sz">SIZE</span><input type="range" min="24" max="120" value="64" style="flex:1" aria-label="Preview size"><span class="sz val">64&nbsp;pt</span></div>' +
      '<dl class="actions">' +
      '<div class="row"><strong>Copy Unicode text</strong><span class="hint">plain text — styles don&rsquo;t travel; use PNG/SVG or the copy-and-paste page</span><span class="badge free">Free</span><button class="btn" data-act="copy" type="button">Copy</button></div>' +
      '<div class="row"><strong>Download PNG</strong><span class="hint">transparent · long edge ≤ 2000px</span><span class="badge free">Free</span><button class="btn" data-act="png" type="button">PNG</button></div>' +
      '<div class="row"><strong>Download SVG</strong><span class="hint">screen size · no watermark</span><span class="badge free">Free</span><button class="btn" data-act="svg" type="button">SVG</button></div>' +
      '<div class="row paid"><strong>True-size SVG</strong><span class="hint">real print scale · mm calibration ruler</span><span class="badge soon">Coming soon</span><button class="btn" data-act="waitlist" data-control="true_size_svg" type="button">Join waitlist</button></div>' +
      '<div class="row paid"><strong>Stencil outline</strong><span class="badge soon">Coming soon</span><button class="btn" data-act="waitlist" data-control="stencil_outline" type="button">Join waitlist</button></div>' +
      '<div class="row paid"><strong>Mirror / transfer flip</strong><span class="badge soon">Coming soon</span><button class="btn" data-act="waitlist" data-control="mirror_transfer" type="button">Join waitlist</button></div>' +
      '<div class="row paid"><strong>Hi-res, no watermark</strong><span class="badge soon">Coming soon</span><button class="btn" data-act="waitlist" data-control="hi_res" type="button">Join waitlist</button></div>' +
      // R18: B2 SHELVED 信号机制（PRD v1.3.1 §B2）——意向入口随 waitlist 仪表盘一起上线；
      // 零价格/零时间承诺（P0 纪律），feature=photo_mockup 进 D1 需求信号。
      '<div class="row paid"><strong>On-skin photo preview</strong><span class="hint">see it on your skin first</span><span class="badge soon">Coming soon</span><button class="btn" data-act="waitlist" data-control="photo_mockup" type="button">Join waitlist</button></div>' +
      '</dl>' +
      '<p class="note" style="padding:10px 18px;font-size:11.5px;color:var(--ink-45)">Exports are a design reference, not a stencil file — your artist draws the final line work.</p>' +
      '<p class="lic" style="padding:0 18px 16px;font-size:11px;color:var(--ink-45);border-top:1px solid var(--line,#ddd);padding-top:10px;margin:0 18px 0">Font: ' + (family.match(/'([^']+)'/) || [,''])[1] + ' — ' + lic + ' · source: Google Fonts · <a href="/fonts/license-manifest.md" target="_blank" rel="noopener" style="text-decoration:underline">license manifest</a></p>' +
      '</div>';
    document.body.appendChild(modal);
    var stage = $('.stage', modal);
    var range = $('input[type=range]', modal);
    var val = $('.val', modal);
    range.addEventListener('input', function () {
      stage.style.fontSize = (parseInt(range.value, 10) * 1.75) + 'px';
      val.innerHTML = range.value + '&nbsp;pt';
    });
    stage.style.fontSize = (64 * 1.75) + 'px';
    $('.x', modal).addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', escHandler);
    $all('.btn', modal).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-act');
        if (act === 'copy') copyText(text, name);
        else if (act === 'png') exportPNG(family, name, 160);
        else if (act === 'svg') exportSVG(family, name, 160);
        else if (act === 'waitlist') {
          track('upgrade_click', { source_page: sourcePage() });
          // R18: 按钮 data-control 即 feature ID，透传到提交体
          openWaitlist('style_detail:' + (card.getAttribute('data-font-id') || name), btn.getAttribute('data-control'));
        }
      });
    });
    track('style_detail_open', { style: name });
  }
  function escHandler(e) { if (e.key === 'Escape') closeModal(); }
  function closeModal() {
    if (modal) { modal.remove(); modal = null; }
    document.removeEventListener('keydown', escHandler);
  }

  // card buttons
  cards.forEach(function (card) {
    var copyBtn = $('.copy', card), zoomBtn = $('.zoom', card);
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(currentText(), card.getAttribute('data-name')); });
    if (zoomBtn) zoomBtn.addEventListener('click', function () { openModal(card); });
  });

  // --- R18: waitlist feature 目录（ID ↔ 用户可读名 ↔ 一句话收益）---
  // ID 枚举必须与 worker.js FEATURE_WHITELIST / scripts/waitlist-stats.mjs 逐字对齐。
  var WL_FEATURES = {
    true_size_svg:  { name: 'True-size SVG',            why: 'real print scale, mm calibration ruler' },
    stencil_outline:{ name: 'Stencil outline',          why: 'clean line work your artist can trace' },
    mirror_transfer:{ name: 'Mirror / transfer flip',   why: 'printed backwards for direct transfer' },
    hi_res:         { name: 'Hi-res, no watermark',     why: 'high-resolution export, no watermark' },
    photo_mockup:   { name: 'On-skin photo preview',    why: 'see it on your skin before you commit' },
    b2_ai_image:    { name: 'AI photo preview',         why: 'AI-generated on-skin preview' },
    generic:        { name: 'Print-ready files',        why: '' },
  };

  // --- waitlist modal (shared, per moshu §9.2; R18: +feature 透传与文案) ---
  var wlModal = null;
  function openWaitlist(source, feature) {
    closeWaitlist();
    // R18: feature 缺省/未知 → generic（与 worker 白名单回落一致）。
    feature = WL_FEATURES[feature] ? feature : 'generic';
    var f = WL_FEATURES[feature];
    var mhead = (feature === 'generic') ? 'Print-ready files' : 'Join the waitlist';
    wlModal = document.createElement('div');
    wlModal.className = 'overlay';
    wlModal.innerHTML =
      '<div class="modal wl" role="dialog" aria-modal="true" aria-label="Join the waitlist">' +
      '<div class="mhead"><span class="nm">' + mhead + '</span><button class="x" type="button">✕</button></div>' +
      '<div class="pitch"><strong>Get print-ready files — join the waitlist.</strong><br>' +
      'Be first when it launches. Launch offer: one free export with a free account. Email only, no spam.</div>' +
      '<p class="wlfeat" id="wl-feature">' + f.name + (f.why ? ' — ' + f.why : '') + '</p>' +
      '<form novalidate>' +
      '<input type="email" name="email" placeholder="you@example.com" aria-label="Email" required>' +
      '<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">Join waitlist</button></form>' +
      '<p class="fine">We store your email only to notify you at launch. Unsubscribe anytime — see Privacy Policy.</p>' +
      '</div>';
    document.body.appendChild(wlModal);
    $('.x', wlModal).addEventListener('click', closeWaitlist);
    wlModal.addEventListener('click', function (e) { if (e.target === wlModal) closeWaitlist(); });
    var form = $('form', wlModal);
    var emailInput = $('input[name=email]', wlModal);
    setTimeout(function () { emailInput.focus(); }, 50);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = emailInput.value.trim();
      var hp = $('input[name=website]', wlModal).value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast('Please enter a valid email address.'); emailInput.focus(); return; }
      var btn = $('button[type=submit]', form);
      btn.disabled = true; btn.textContent = 'Joining…';
      fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, source_page: source, feature: feature, website: hp })
      }).then(function (r) {
        if (r.status === 429) return r.json().then(function (j) { throw new Error('rate:' + (j.retryAfterSec || 3600)); });
        if (!r.ok) throw new Error('http:' + r.status);
        return r.json();
      }).then(function () {
        track('waitlist_submit', { source_page: source });
        closeWaitlist();
        toast('You\'re on the list — we\'ll email you at launch.', true);
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'Join waitlist';
        if (String(err.message).indexOf('rate') === 0) {
          toast('Too many sign-ups just now — try again later.');
        } else {
          // retry + mailto fallback
          toast('That didn\'t send. Email us instead: support@tattooletter.site');
        }
      });
    });
  }
  function closeWaitlist() { if (wlModal) { wlModal.remove(); wlModal = null; } }

  // ladder / 页面级 waitlist CTA（R18: data-feature 可覆盖 feature，缺省 generic）
  $all('[data-cta="waitlist"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      track('upgrade_click', { source_page: sourcePage() });
      openWaitlist(a.getAttribute('data-source') === 'ladder' ? 'ladder' : sourcePage(), a.getAttribute('data-feature'));
    });
  });

  // R15: runes.js loads after tool.js (defer order). It calls this hook on ready
  // so rune cards re-render with real transliteration instead of raw Latin.
  window.tlgRerender = function () { renderCards(); };
})();
