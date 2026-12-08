// cp.js — copy-and-paste page: live Unicode-styled rows + per-row copy. No network calls
// (the module import below is a same-origin static file, not an API request).
// Each .cprow shows its style's Unicode transformation of the input — never the raw text.
// Maps come from /unicode-map.js, the same module the SSG build uses for the
// server-rendered rows, so SSR output and live typing cannot drift (R9.6 P0-1).
import { unicodeStyle } from '/unicode-map.js';

(function () {
  'use strict';
  // Event reporting funnel: the single helper module src/analytics/track.js.
  // page_view is reported when this route's view happens (once the helper module
  // is ready — never on bare script load; deduped in the helper if the site-wide
  // tool.js already reported this path); key events fire at their triggers below.
  var trackReady = import('/analytics/track.js').catch(function () {}).then(function () {
    return window.tlgTrack;
  });
  trackReady.then(function (T) { if (T) T.pageView(); }).catch(function () {});
  var EXAMPLE = 'Maria';
  var input = document.getElementById('txt');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.cprow'));

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<span class="dot">●</span> ' + msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2400);
  }

  function currentText() {
    return (input && input.value ? input.value : '').trim().slice(0, 30) || EXAMPLE;
  }

  function render() {
    var text = currentText();
    rows.forEach(function (r) {
      var el = r.querySelector('.txt');
      var style = r.getAttribute('data-style');
      if (el && style) el.textContent = unicodeStyle(style, text);
    });
  }

  if (input) {
    input.addEventListener('input', function () {
      var v = input.value.replace(/[\u{10000}-\u{10FFFF}]/gu, '').slice(0, 30);
      if (v !== input.value) input.value = v;
      render();
      if (input.value.trim()) trackReady.then(function (T) { if (T) T.event('preview_triggered'); });
    });
  }
  render(); // keep live view identical to SSR markup even before first input

  rows.forEach(function (r) {
    var btn = r.querySelector('.copy');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var text = r.querySelector('.txt').textContent;
      var label = r.getAttribute('data-label') || 'style';
      function done(ok) {
        if (ok) { toast('Copied. Paste it anywhere.'); trackReady.then(function (T) { if (T) T.event('copy_text', { style: label }); }); }
        else {
          var ta = document.createElement('textarea');
          ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
          document.body.appendChild(ta); ta.select();
          var ok2 = false;
          try { ok2 = document.execCommand('copy'); } catch (e) {}
          toast(ok2 ? 'Copied. Paste it anywhere.' : 'Press Ctrl+C (or Cmd+C) to copy');
          ta.remove();
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else done(false);
    });
  });
})();
