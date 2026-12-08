// r201.js — R20.1 random tattoo placement generator (/random-tattoo-placement-generator/).
// Truth source: moyin-placement-seo-v1.md §3 (pool of 12, ranges verbatim from
// batch2 §4.1, style pairings from §4.3) + moying mockup design-mockups/
// mockup-r201-placement.html (result ticket card, flash-red spin button).
// Hard constraints (D4): crypto.getRandomValues only; NO URL state — no
// history.pushState/replaceState, no query params; refresh = fresh draw.
// No server calls, nothing stored (no localStorage writes).
(function () {
  'use strict';

  // Random pool of 12 (moyin §3 table, verbatim)
  var POOL = [
    { name: 'Inner wrist', size: '1–3 in / 2.5–7.5 cm', styles: [['Numbers', '/numbers-tattoo-lettering/'], ['Fine line', '/fine-line-tattoo-lettering/']], chart: '/tattoo-size-chart/wrist/', chartName: 'inner wrist', textOk: 1 },
    { name: 'Forearm', size: '3–7 in / 7.5–18 cm', styles: [['Cursive', '/cursive-tattoo-lettering/'], ['Ambigram', '/ambigram-tattoo-generator/']], chart: '/tattoo-size-chart/arm/', chartName: 'forearm', textOk: 1 },
    { name: 'Upper arm & shoulder', size: '4–8 in / 10–20 cm', styles: [['Old English', '/old-english-tattoo-lettering/'], ['Chicano', '/chicano-tattoo-lettering/']], chart: '/tattoo-size-chart/arm/', chartName: 'upper arm', textOk: 1 },
    { name: 'Chest', size: '3–6 in single piece / 7.5–15 cm', styles: [['Old English', '/old-english-tattoo-lettering/']], chart: '/tattoo-size-chart/chest/', chartName: 'chest', textOk: 1 },
    { name: 'Side neck', size: '2–4 in / 5–10 cm', styles: [['Fine line', '/fine-line-tattoo-lettering/']], chart: '/tattoo-size-chart/neck/', chartName: 'side neck', textOk: 0 },
    { name: 'Upper back', size: '8–12 in half coverage / 20–30 cm', styles: [['Chicano', '/chicano-tattoo-lettering/'], ['Tribal', '/tribal-tattoo-lettering/']], chart: '/tattoo-size-chart/back/', chartName: 'upper back', textOk: 1 },
    { name: 'Ribs', size: 'Large pieces — talk size with your artist', styles: [['Fine line', '/fine-line-tattoo-lettering/']], chart: '/tattoo-size-chart/', chartName: 'size chart hub', textOk: 0 },
    { name: 'Thigh', size: '6–12 in / 15–30 cm', styles: [['Celtic', '/celtic-tattoo-lettering/'], ['Tribal', '/tribal-tattoo-lettering/']], chart: '/tattoo-size-chart/leg/', chartName: 'thigh', textOk: 1 },
    { name: 'Calf', size: '4–8 in / 10–20 cm', styles: [['Tribal', '/tribal-tattoo-lettering/'], ['Celtic', '/celtic-tattoo-lettering/']], chart: '/tattoo-size-chart/leg/', chartName: 'calf', textOk: 1 },
    { name: 'Ankle', size: '1–3 in / 2.5–7.5 cm', styles: [['Numbers', '/numbers-tattoo-lettering/'], ['Celtic', '/celtic-tattoo-lettering/']], chart: '/tattoo-size-chart/ankle/', chartName: 'ankle', textOk: 1 },
    { name: 'Hand or fingers', size: '0.5–3 in / 1–7.5 cm', styles: [['Tribal', '/tribal-tattoo-lettering/']], chart: '/tattoo-size-chart/hand/', chartName: 'hand', textOk: 1 },
    { name: 'Behind the ear', size: '0.5–2 in / 1–5 cm', styles: [['Fine line', '/fine-line-tattoo-lettering/']], chart: '/tattoo-size-chart/neck/', chartName: 'behind the ear', textOk: 1 }
  ];

  // exclude chips (§3 input 1): each chip removes pool members by name
  var EXCLUDES = {
    'Already tattooed': [], // user-side state — demo excludes nothing by itself
    'Never (visible at work)': ['Hand or fingers', 'Side neck', 'Behind the ear'],
    'No go': ['Ribs']
  };

  var spinBtn = document.getElementById('plSpin');
  var empty = document.getElementById('plEmpty');
  var result = document.getElementById('plResult');
  var textToggle = document.getElementById('plText');
  var excludeEls = Array.prototype.slice.call(document.querySelectorAll('.chips-row .chips .chip'));
  if (!spinBtn || !result || !empty) return;

  var draws = 0;

  // Event reporting funnel: the single helper module src/analytics/track.js.
  // page_view is reported when this route's view happens (deduped in the helper
  // if the site-wide tool.js already reported this path); placement_spin fires
  // at the spin button, never on load.
  var trackReady = import('/analytics/track.js').catch(function () {}).then(function () {
    return window.tlgTrack;
  });
  trackReady.then(function (T) { if (T) T.pageView(); }).catch(function () {});

  function track(event) {
    trackReady.then(function (T) { if (T) T.event(event); }).catch(function () {}); // counts only, no result content (no PII)
  }

  // crypto RNG (§3): rejection-sampled uniform pick, no modulo bias
  function rand(n) {
    var a = new Uint32Array(1);
    var limit = Math.floor(4294967296 / n) * n;
    do { crypto.getRandomValues(a); } while (a[0] >= limit);
    return a[0] % n;
  }

  function activePool() {
    var excluded = {};
    excludeEls.forEach(function (c) {
      if (c.getAttribute('aria-pressed') === 'true') EXCLUDES[c.textContent.trim()].forEach(function (n) { excluded[n] = 1; });
    });
    var textOnly = textToggle && textToggle.getAttribute('aria-pressed') === 'true';
    return POOL.filter(function (p) { return !excluded[p.name] && (!textOnly || p.textOk); });
  }

  function fill(pick, poolSize) {
    result.querySelector('.pl-no').textContent = 'Draw ' + draws + ' of ' + poolSize + ' · ' + pick.name;
    document.getElementById('plName').textContent = pick.name;
    document.getElementById('plRange').textContent = 'Typical size ' + pick.size;
    document.getElementById('plStyles').innerHTML = pick.styles.map(function (s) {
      return '<a href="' + s[1] + '">' + s[0] + '</a>';
    }).join(' · ');
    var chart = document.getElementById('plChart');
    chart.href = pick.chart;
    chart.textContent = 'See the ' + pick.chartName + ' size chart →';
    var prev = document.getElementById('plPreview');
    prev.href = pick.styles[0][1] + '#tool';
    prev.textContent = 'Preview your text in ' + pick.styles[0][0] + ' →';
  }

  function spin() {
    var pool = activePool();
    if (!pool.length) { toast('Every placement is excluded — uncheck one to spin.'); return; }
    var pick = pool[rand(pool.length)];
    draws++;
    empty.hidden = true;
    result.hidden = false;
    fill(pick, pool.length);
    track('placement_spin');
  }

  spinBtn.addEventListener('click', spin);

  excludeEls.forEach(function (c) {
    c.addEventListener('click', function () {
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });
  if (textToggle) textToggle.addEventListener('click', function () {
    textToggle.setAttribute('aria-pressed', textToggle.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    var box = document.getElementById('plTextBox');
    if (box) box.checked = textToggle.getAttribute('aria-pressed') === 'true';
  });

  // Copy result = copy TEXT, not a link (D4: share state must not enter URLs)
  var copyBtn = document.getElementById('plCopy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var t = document.getElementById('plName').textContent + ' — ' +
      document.getElementById('plRange').textContent +
      ' · styles: ' + POOL.filter(function (p) { return p.name === document.getElementById('plName').textContent; })[0].styles.map(function (s) { return s[0]; }).join(', ') +
      ' · ' + SITE_URL;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
      toast('Result copied — paste it anywhere.', true);
    }, function () {
      toast('Press Ctrl+C (or Cmd+C) to copy');
    });
  });
  var regen = document.getElementById('plRegen');
  if (regen) regen.addEventListener('click', spin);

  function toast(msg) {
    // tool.js keeps its toast private; reuse the global .toast CSS with a local
    // element so this page has feedback even before tool.js renders anything.
    var t = document.getElementById('plToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'plToast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.innerHTML = '<span class="dot">●</span> ' + msg;
    t.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.style.display = 'none'; }, 2600);
  }

  var SITE_URL = 'https://tattooletter.site/random-tattoo-placement-generator/';
})();
