// ambigram.js — R15 ambigram page: dual inputs drive the rotating preview.
// Cards still run through tool.js (copy/zoom/export, chips filter). This script
// only owns #wA/#wB → .amb-view rendering and the Rotate 180° button.
(function () {
  'use strict';
  var wA = document.getElementById('wA');
  var wB = document.getElementById('wB');
  var viewA = document.querySelector('.amb-view .wA');
  var viewB = document.querySelector('.amb-view .wB');
  var flip = document.getElementById('ambflip');
  var rot = document.getElementById('ambrot');
  if (!wA || !wB || !viewA || !viewB) return;

  var family = viewA.style.fontFamily || 'sans-serif';
  var pending = null;

  function render() {
    var a = (wA.value || wA.placeholder || '').trim();
    var b = (wB.value || wB.placeholder || '').trim();
    viewA.textContent = a ? a.toUpperCase() : '';
    viewB.textContent = b ? b.toUpperCase() : '';
  }

  // clicking a card switches the amb-view font (mockup: view always previews the
  // selected style; cards are the style picker)
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('click', function () {
      var f = card.getAttribute('data-family');
      if (!f) return;
      family = f;
      viewA.style.fontFamily = f;
      viewB.style.fontFamily = f;
    });
  });

  [wA, wB].forEach(function (inp) {
    inp.addEventListener('input', function () {
      clearTimeout(pending);
      pending = setTimeout(render, 120);
    });
  });

  if (rot && flip) {
    rot.addEventListener('click', function () {
      flip.classList.toggle('flipped');
    });
  }

  render();
})();
