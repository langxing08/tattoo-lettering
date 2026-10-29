// r17.js — R17 navigation interactions (t_58e67ca1, site-wide 30+ pages).
// Production bindings per moying-r17-nav-visual-v0.md §1.2/§2.2 (replaces the
// mockup stub): dropdown click-toggle + mutual exclusion + 120ms hover-out
// collapse; keyboard Enter/Space open, Esc closes and returns focus to the
// group button; hamburger drawer with aria-expanded, focus in on open, Esc
// closes and restores focus. Loaded after tool.js (defer order), no deps.
(function () {
  'use strict';

  var HOVER_OUT_MS = 120; // moying §1.2 O3 — tolerance for diagonal pointer moves
  var groups = Array.prototype.slice.call(document.querySelectorAll('nav.main .ngrp'));
  var nav = document.querySelector('header.site nav.main');
  var navgbtn = document.querySelector('.navgbtn');
  var hoverTimers = new WeakMap();

  function closeGroup(grp) {
    grp.classList.remove('is-open');
    var b = grp.querySelector('.grpbtn');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function closeAllGroups() { groups.forEach(closeGroup); }
  function isDrawerOpen() { return !!(nav && nav.classList.contains('open')); }

  // ---- dropdowns (desktop visual state; same buttons drive drawer groups ≤640px) ----
  groups.forEach(function (grp) {
    var btn = grp.querySelector('.grpbtn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var willOpen = !grp.classList.contains('is-open');
      closeAllGroups(); // mutual exclusion: opening one closes the other
      if (willOpen) {
        grp.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        // explicit activation — do not rely on native Enter→click synthesis
        e.preventDefault();
        btn.click();
        return;
      }
      if (e.key === 'Escape' && grp.classList.contains('is-open')) {
        closeGroup(grp);
        btn.focus(); // focus returned to the trigger
        e.preventDefault();
      }
    });

    // 120ms hover-out collapse (desktop only behavior; harmless on touch)
    grp.addEventListener('mouseleave', function () {
      hoverTimers.set(grp, setTimeout(function () {
        if (!grp.matches(':hover')) closeGroup(grp);
      }, HOVER_OUT_MS));
    });
    grp.addEventListener('mouseenter', function () {
      var t = hoverTimers.get(grp);
      if (t) { clearTimeout(t); hoverTimers.delete(grp); }
    });
  });

  // Esc inside an open menu: close and return focus to its group button
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('nav.main .ngrp.is-open');
    if (open) {
      var b = open.querySelector('.grpbtn');
      closeGroup(open);
      if (b) b.focus();
      e.preventDefault();
      return;
    }
    if (isDrawerOpen()) closeDrawer(true);
  });

  // ---- hamburger drawer (≤640px; the same nav.main DOM turns into the drawer) ----
  function openDrawer() {
    if (!nav || !navgbtn) return;
    closeAllGroups();
    nav.classList.add('open');
    navgbtn.setAttribute('aria-expanded', 'true');
    navgbtn.setAttribute('aria-label', 'Close menu');
    var first = nav.querySelector('.grpbtn, a');
    if (first) first.focus(); // focus enters the drawer (moying §2.2 O4)
  }
  function closeDrawer(returnFocus) {
    if (!nav || !navgbtn) return;
    nav.classList.remove('open');
    navgbtn.setAttribute('aria-expanded', 'false');
    navgbtn.setAttribute('aria-label', 'Open menu');
    closeAllGroups();
    if (returnFocus) navgbtn.focus();
  }

  if (navgbtn) {
    navgbtn.addEventListener('click', function () {
      if (isDrawerOpen()) closeDrawer(true); else openDrawer();
    });
    navgbtn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); // explicit activation, not native synthesis
        navgbtn.click();
      }
    });
  }

  // viewport crossing cleanup: resize out of mobile closes the drawer state
  var wasMobile = window.matchMedia('(max-width:640px)').matches;
  window.addEventListener('resize', function () {
    var isMobile = window.matchMedia('(max-width:640px)').matches;
    if (wasMobile && !isMobile && isDrawerOpen()) closeDrawer(false);
    wasMobile = isMobile;
  });
})();
