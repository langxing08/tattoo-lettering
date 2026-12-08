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
// window.gtag when the tags loaded (production only, see analytics.js), so this
// module is the one funnel for all site event reporting.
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

  // page_view — call when the route's view happens (MPA: the page is displayed).
  // Deduped per path so several page scripts can call it without double reports.
  function pageView(path) {
    var p = path || location.pathname;
    if (p === lastPath) return;
    lastPath = p;
    // GA4 collects page_view on its own via gtag.js — only the site record goes here.
    post({ name: 'page_view', path: p, props: {} });
  }

  // key event — call at the trigger point (user action), never on load.
  function event(name, props) {
    post({ name: name, path: location.pathname, props: props || {} });
    if (typeof window.gtag === 'function') window.gtag('event', name, props || {});
  }

  window.tlgTrack = { pageView: pageView, event: event };
})();
