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
//   - The only URLs named in this file are the vendor endpoints themselves;
//     Plausible's src and domain are read from the config, never written.
//   - Vendor bootstraps are ordinary code (never script text); fail-closed when
//     the config is absent.
(function () {
  'use strict';
  if (window.__tlgAnalyticsLoaded) return; // one loader per page
  window.__tlgAnalyticsLoaded = true;

  // --- production gate (never on preview builds) ---
  var buildEnv = window.NEXT_PUBLIC_BUILD_ENV || window.BUILD_ENV || '';
  var isProductionHost = /(^|\.)tattooletter\.site$/i.test(window.location.hostname);
  if (buildEnv ? buildEnv !== 'production' : !isProductionHost) return;

  // analyticsTags comes from lib/site-config.json, surfaced to the page by the
  // build/Worker as window.siteConfig. Absent config → fail closed, no tags.
  var siteConfig = window.siteConfig || window.__SITE_CONFIG__;
  var tags = siteConfig && siteConfig.analyticsTags;
  if (!tags) return;

  var head = document.head || document.getElementsByTagName('head')[0];
  if (!head) return;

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
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', tags.ga4);
    appendTag('https://www.googletagmanager.com/gtag/js?id=' + tags.ga4);
  }

  // Microsoft Clarity: queue stub, then the clarity tag source.
  if (tags.clarity) {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    appendTag('https://www.clarity.ms/tag/' + tags.clarity);
  }

  // Google Tag Manager: gtm.start dataLayer event, then the gtm.js source.
  if (tags.gtm) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    appendTag('https://www.googletagmanager.com/gtm.js?id=' + tags.gtm);
  }

  // Cloudflare Web Analytics: beacon source with the token on data-cf-beacon.
  if (tags.cloudflare) {
    appendTag('https://static.cloudflareinsights.com/beacon.min.js', {
      'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }),
    });
  }

  // Plausible: src and data-domain both come from the config (never hardcoded).
  if (tags.plausible && tags.plausible.src) {
    appendTag(tags.plausible.src, { 'data-domain': tags.plausible.domain });
  }
})();
