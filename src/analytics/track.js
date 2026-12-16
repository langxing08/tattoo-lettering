// track.js — the site's single event-reporting helper (change: install analytics on the live site).
// Every event the site reports goes through this one module: page_view when a
// route's view actually happens, and the key events from the measurement plan
// (owner-accounts.md "Events") at their exact user-action trigger points — never
// fired merely because a script loaded (this module fires nothing on import;
// pages call pageView()/event() when the thing actually happens).
// Delivery: POST /api/_site/events (Worker route backed by the shipsite_events
// D1 table: id "evt_" + 16 hex, name, path, props, occurred_at). Fire-and-forget
// with keepalive so a copy-then-navigate still lands; failures are swallowed —
// measurement must never break the page. Key events also flow to GA4 through
// window.gtag when the tags loaded (production only, see analytics.js), and
// every event also marks Clarity — clarity("event", name) then
// clarity("set", "funnel_step", name) — so the owner opens a recording of any
// funnel step from Studio's data view (clarity-event-fix,
// task_b1d5f23efa634ed182a4). This module is the one funnel for all site event
// reporting.
// No analytics ids live here and none are hardcoded anywhere in this file: ids
// live only in lib/site-config.json (surfaced as window.siteConfig) and are the
// tag loader's concern, not the event recorder's.
(function () {
  'use strict';

  var ENDPOINT = '/api/_site/events';
  var lastPath = null; // one page_view per path per document — site-wide and page scripts may both call it

  function post(payload) {
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) { /* fetch unavailable or blocked — stay silent */ }
  }

  // clarity-event-fix (task_b1d5f23efa634ed182a4): every event emitted through
  // this helper also marks Clarity, in the plan's exact order —
  // clarity("event", name) first, then clarity("set", "funnel_step", name) —
  // so the owner opens a recording of any funnel step straight from Studio's
  // data view. Optional chaining no-ops wherever the Clarity tag never loaded
  // (preview/dev builds); try/catch keeps a blocked or half-loaded Clarity
  // from ever breaking the page — measurement must never break the page.
  // src/lib/site-events.ts marks its events (page_view included) the same way.
  function markClarity(name) {
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch (e) { /* Clarity absent or blocked — stay silent */ }
  }

  // page_view — call when the route's view happens (MPA: the page is displayed).
  // Deduped per path so several page scripts can call it without double reports.
  function pageView(path) {
    var p = path || location.pathname;
    if (p === lastPath) return;
    lastPath = p;
    // GA4 collects page_view on its own via gtag.js — only the site record goes here.
    // Clarity has no built-in funnel_step, so the view is marked like every event.
    post({ name: 'page_view', path: p, props: {} });
    markClarity('page_view');
  }

  // key event — call at the trigger point (user action), never on load.
  function event(name, props) {
    post({ name: name, path: location.pathname, props: props || {} });
    if (typeof window.gtag === 'function') window.gtag('event', name, props || {});
    markClarity(name);
  }

  window.tlgTrack = { pageView: pageView, event: event };
})();
