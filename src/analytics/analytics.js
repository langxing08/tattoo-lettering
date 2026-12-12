// analytics.js — site-wide analytics tag loader (change: 统计装到正式站).
// Static-site equivalent of the layout's "use client" component that renders
// null: every page runs this one script, it creates no visible DOM, and after
// the production gate it appends the owner's tags from lib/site-config.json
// (key analyticsTags — Shipsite keeps that file current from the owner's
// settings and surfaces it to pages as window.siteConfig, so a later id
// change needs no code here).
//
// Guarantees:
//   - Production only, never preview: an inlined NEXT_PUBLIC_BUILD_ENV=production
//     build always loads; an explicit non-production build env never loads; and
//     when no build env is inlined, only the production hostnames qualify.
//   - No ids in code: every value is read from siteConfig.analyticsTags and each
//     tag is injected only when its key exists.
//   - Remaining vendor URLs in this file are the other tags' own endpoints
//     (GA4/GTM/Clarity); Plausible's src and domain are read from the
//     config, never written, and Cloudflare RUM POSTs this site's own
//     first-party /cdn-cgi/rum — no vendor collector host is named or hit.
//   - Vendor bootstraps are ordinary code (never script text); fail-closed when
//     the config is absent.
//
// clarity-fix (task_8bc826a5a0504accb0a7): the Clarity tag must reach the
// production homepage even when the built page inlines window.siteConfig AFTER
// this script (or the head is not parsed yet at eval time) — the old single
// config read fail-closed silently and skipped every tag. The config read is
// now retried once at DOMContentLoaded (still fail-closed if it never appears;
// preview never reaches this path), and each vendor's injection is isolated in
// its own try/catch so one vendor's failure can never suppress the others.
// cf-rum-same-origin (task_56a9d9c59b7a4065bbf6): the Cloudflare branch used
// to load the vendor beacon script
// (https://static.cloudflareinsights.com/beacon.min.js). That vendor script
// performs the RUM POST itself and sends it to its own collector host
// (cloudflareinsights.com/cdn-cgi/rum); on this site the browser blocked
// that cross-origin POST, so every Cloudflare report was lost even though
// components/AnalyticsTags.tsx had already been switched to the first-party
// sender. The branch now ships the same first-party sender as that
// component: one same-origin POST per page load to the zone's own
// /cdn-cgi/rum (sendBeacon → fetch keepalive fallback, hostname-gated,
// deduped via window.__cfRumSent so the component's inline copy, its CSP
// fallback and this loader can never double-send). script[data-cf-beacon]
// still enters the DOM with the token from the config, so the Cloudflare
// tag remains present in the page; GA4 / GTM / Clarity / Plausible branches
// are untouched.
(function () {
  'use strict';
  if (window.__tlgAnalyticsLoaded) return; // one loader per page
  window.__tlgAnalyticsLoaded = true;

  // --- production gate (never on preview builds) ---
  var buildEnv = window.NEXT_PUBLIC_BUILD_ENV || window.BUILD_ENV || '';
  var isProductionHost = /(^|\.)tattooletter\.site$/i.test(window.location.hostname);
  if (buildEnv ? buildEnv !== 'production' : !isProductionHost) return;

  // cf-rum-same-origin (task_56a9d9c59b7a4065bbf6): first-party Cloudflare
  // RUM sender — the same sender components/AnalyticsTags.tsx ships inline
  // and as its CSP fallback. One same-origin POST per page load to this
  // site's own /cdn-cgi/rum (the RUM endpoint the zone serves at its own
  // origin, so no CORS can apply): navigator.sendBeacon with a JSON Blob
  // preferred, fetch keepalive with the response body cancelled as the
  // fallback so network-idle checks never hang. Hostname-gated like the
  // component (preview/dev hosts keep the tag but send no RUM POST) and
  // deduped through window.__cfRumSent — the flag the component's copies
  // set — so the inline copy, the CSP fallback and this loader can never
  // double-send. Failures are swallowed: measurement must never break the
  // page.
  function sendCfRum(token) {
    if (window.__cfRumSent) return;
    try {
      if (!/(^|\.)tattooletter\.site$/.test(window.location.hostname)) return;
    } catch (e) { return; }
    window.__cfRumSent = true;
    var sent = false;
    var send = function () {
      if (sent) return;
      sent = true;
      var body = JSON.stringify({
        token: token,
        path: window.location.pathname,
        at: new Date().toISOString(),
      });
      try {
        if (
          typeof navigator.sendBeacon === 'function' &&
          navigator.sendBeacon('/cdn-cgi/rum', new Blob([body], { type: 'application/json' }))
        ) return;
      } catch (e) { /* fall through to fetch */ }
      try {
        fetch('/cdn-cgi/rum', { method: 'POST', body: body, keepalive: true })
          .then(function (r) { if (r && r.body && r.body.cancel) r.body.cancel(); })
          .catch(function () {});
      } catch (e) { /* best effort */ }
    };
    if (document.readyState === 'complete') send();
    else window.addEventListener('load', send, { once: true });
  }

  function loadTags() {
    // analyticsTags comes from lib/site-config.json, surfaced to the page by the
    // build/Worker as window.siteConfig. Absent config → fail closed, no tags.
    var siteConfig = window.siteConfig || window.__SITE_CONFIG__;
    var tags = siteConfig && siteConfig.analyticsTags;
    if (!tags) return false;

    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return false;

    function appendTag(src, attrs) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      }
      head.appendChild(s);
    }

    // GA4: dataLayer/gtag bootstrap, config, then the gtag.js source.
    if (tags.ga4) {
      try {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', tags.ga4);
        appendTag('https://www.googletagmanager.com/gtag/js?id=' + tags.ga4);
      } catch (e) { /* one vendor failing must never block the others */ }
    }

    // Microsoft Clarity: queue stub, then the clarity tag source.
    if (tags.clarity) {
      try {
        window.clarity = window.clarity || function () {
          (window.clarity.q = window.clarity.q || []).push(arguments);
        };
        appendTag('https://www.clarity.ms/tag/' + tags.clarity);
      } catch (e) { /* one vendor failing must never block the others */ }
    }

    // Google Tag Manager: gtm.start dataLayer event, then the gtm.js source.
    if (tags.gtm) {
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        appendTag('https://www.googletagmanager.com/gtm.js?id=' + tags.gtm);
      } catch (e) { /* one vendor failing must never block the others */ }
    }

    // Cloudflare Web Analytics (cf-rum-same-origin): the tag stays in the
    // page as script[data-cf-beacon] carrying the config token, but the
    // vendor beacon script is no longer loaded — beacon.min.js performs the
    // RUM POST itself and sends it to cloudflareinsights.com/cdn-cgi/rum, a
    // cross-origin POST this site's browser blocks. Reporting goes through
    // the same first-party sender as components/AnalyticsTags.tsx instead
    // (sendCfRum above): one same-origin POST per page load to /cdn-cgi/rum.
    if (tags.cloudflare) {
      try {
        var cfTag = document.createElement('script');
        cfTag.setAttribute('data-cf-beacon', JSON.stringify({ token: tags.cloudflare }));
        head.appendChild(cfTag);
        sendCfRum(tags.cloudflare);
      } catch (e) { /* one vendor failing must never block the others */ }
    }

    // Plausible: src and data-domain both come from the config (never hardcoded).
    if (tags.plausible && tags.plausible.src) {
      try {
        appendTag(tags.plausible.src, { 'data-domain': tags.plausible.domain });
      } catch (e) { /* one vendor failing must never block the others */ }
    }
    return true;
  }

  // Config present at eval (the normal production build) → inject immediately,
  // exactly as before.
  if (loadTags()) return;

  // clarity-fix: the built page may inline window.siteConfig after this script,
  // or the head may not be parsed yet at eval time. Retry once at
  // DOMContentLoaded; if the config is still absent then, keep the original
  // fail-closed behavior (no tags, no error).
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function retryTags() {
      document.removeEventListener('DOMContentLoaded', retryTags);
      loadTags();
    });
  }
})();
