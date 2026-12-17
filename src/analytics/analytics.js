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
//   - Vendor URLs in this file are the tags' own endpoints (GA4/GTM/Clarity
//     and the Cloudflare beacon); Plausible's src and domain are read from
//     the config, never written. The Cloudflare beacon performs the RUM POST
//     to the vendor's own reporting host (cloudflareinsights.com), which the
//     production CSP allows.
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
// cf-beacon-restored (task_60fd81c901254cb1a6d0): the Cloudflare branch loads
// the vendor beacon script again, exactly as components/AnalyticsTags.tsx
// does: document.createElement("script") with src
// https://static.cloudflareinsights.com/beacon.min.js and data-cf-beacon
// {"token": token} from siteConfig.analyticsTags.cloudflare. The interim
// first-party /cdn-cgi/rum sender (task_56a9d9c59b7a4065bbf6) is removed:
// beacon.min.js performs the RUM POST itself, so keeping the first-party
// sender beside it would report every page view twice once the production
// CSP allows the vendor's reporting host (cloudflareinsights.com) — the
// separate CSP change ships that allowance. GA4 / GTM / Clarity / Plausible
// branches are untouched.
(function () {
  'use strict';
  if (window.__tlgAnalyticsLoaded) return; // one loader per page
  window.__tlgAnalyticsLoaded = true;

  // --- production gate (never on preview builds) ---
  var buildEnv = window.NEXT_PUBLIC_BUILD_ENV || window.BUILD_ENV || '';
  var isProductionHost = /(^|\.)tattooletter\.site$/i.test(window.location.hostname);
  if (buildEnv ? buildEnv !== 'production' : !isProductionHost) return;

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

    // Cloudflare Web Analytics (cf-beacon-restored): the vendor beacon is
    // loaded again through the same appendTag structure as the other tags:
    // document.createElement("script") with src
    // https://static.cloudflareinsights.com/beacon.min.js and data-cf-beacon
    // {"token": token} read from analyticsTags.cloudflare. The beacon then
    // performs the RUM POST itself to its own reporting host, which the
    // production CSP allows.
    if (tags.cloudflare) {
      try {
        appendTag('https://static.cloudflareinsights.com/beacon.min.js', {
          'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }),
        });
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
