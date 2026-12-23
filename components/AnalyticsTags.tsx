"use client";

// AnalyticsTags — the layout's single "use client" analytics tag loader
// (task_5c04be75dcf343f29341). It renders nothing (return null): every tag
// is injected client-side in one useEffect that runs only on production
// builds (NEXT_PUBLIC_BUILD_ENV=production); preview and dev builds inject
// nothing. All five vendor ids (GA4, Clarity, GTM, Cloudflare Web Analytics,
// Plausible) are read from the site's own static site code, src/site.config.js
// (key SITE.analyticsTags) — never from lib/site-config.json, an API or a
// database — so the ids ship inside the production bundle itself.
// cf-fallback (task_cee5d7699e7e4a91af2f) keeps the same supplied public ids
// hardcoded below as per-key fallbacks, so production loads every tag — the
// Cloudflare beacon included — even when the static config or a key is
// unavailable. Each tag is appended to <head> with
// document.createElement("script"), and each vendor bootstrap is ordinary
// code in this effect, never script text:
// - GA4: dataLayer/gtag bootstrap, then the gtag/js?id= source
// - Clarity: clarity queue stub, then the clarity.ms/tag/<id> source
// - GTM: the gtm.start dataLayer event, then the gtm.js?id= source
// - Cloudflare Web Analytics: the beacon.min.js source with
//   data-cf-beacon = JSON.stringify({ token })
// - Plausible: src from analyticsTags.plausible.src with data-domain
// Every URL this file names is one of the vendor addresses above; it loads
// nothing else and reports nowhere itself.
import { useEffect } from "react";
// Static site code (src/site.config.js) is the ids' only configured source: it
// ships inside the production bundle itself, so no API, database or
// lib/site-config.json read stands between a production build and its tags.
import { SITE } from "../src/site.config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __analyticsTagsInjected?: boolean;
  }
}

type PlausibleTags = { src?: string; domain?: string };

type AnalyticsTagsConfig = {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  gtm?: string;
  plausible?: PlausibleTags;
};

// cf-fallback (task_cee5d7699e7e4a91af2f): the supplied public ids, kept
// hardcoded as per-key fallbacks — analyticsTags wins per key, these apply
// only where the settings are absent — so every tag (the Cloudflare beacon
// token fadbdceee84a4c308c80ef20fdd43e0d included) still loads on production.
// No site_settings value is written anywhere.
const FALLBACK_TAGS: AnalyticsTagsConfig = {
  ga4: "G-KCZ3SLM5Q3",
  clarity: "zm54q263kj",
  cloudflare: "fadbdceee84a4c308c80ef20fdd43e0d",
  gtm: "GTM-KZDHS3K9",
  plausible: {
    src: "https://plausible.shipsolo.io/js/script.js",
    domain: "tattooletter.site",
  },
};

function appendScript(
  src: string,
  attrs?: Record<string, string>,
  isAsync = true
) {
  const script = document.createElement("script");
  script.src = src;
  if (isAsync) {
    script.async = true;
  } else {
    script.defer = true;
  }
  if (attrs) {
    Object.keys(attrs).forEach((key) => script.setAttribute(key, attrs[key]));
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  const isProduction = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

  useEffect(() => {
    if (!isProduction) return; // preview/dev builds inject no tag
    if (window.__analyticsTagsInjected) return; // one injection per page load
    window.__analyticsTagsInjected = true;

    const configured = (SITE as { analyticsTags?: AnalyticsTagsConfig })
      .analyticsTags;
    // cf-fallback: configured value first, hardcoded fallback second — the
    // tags resolve even when analyticsTags is absent or lacks a key, so every
    // branch below (GA4 included) keeps its existing single initialization.
    const tags: AnalyticsTagsConfig = {
      ga4: configured?.ga4 || FALLBACK_TAGS.ga4,
      clarity: configured?.clarity || FALLBACK_TAGS.clarity,
      gtm: configured?.gtm || FALLBACK_TAGS.gtm,
      cloudflare: configured?.cloudflare || FALLBACK_TAGS.cloudflare,
      plausible: {
        src: configured?.plausible?.src || FALLBACK_TAGS.plausible?.src,
        domain:
          configured?.plausible?.domain ||
          FALLBACK_TAGS.plausible?.domain,
      },
    };

    // GA4: dataLayer/gtag bootstrap as ordinary code, then the gtag.js source.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer?.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript("https://www.googletagmanager.com/gtag/js?id=" + tags.ga4);
    }

    // Microsoft Clarity: queue stub as ordinary code, then the tag source,
    // with the project id read straight from analyticsTags.clarity.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function () {
          (window.clarity!.q = window.clarity!.q || []).push(arguments);
        };
      appendScript("https://www.clarity.ms/tag/" + tags.clarity);
    }

    // Google Tag Manager: the gtm.start dataLayer event, then the gtm.js source.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("https://www.googletagmanager.com/gtm.js?id=" + tags.gtm);
    }

    // Cloudflare Web Analytics: the vendor beacon, token from the config in
    // data-cf-beacon (deferred, as the vendor snippet loads it).
    if (tags.cloudflare) {
      appendScript(
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }) },
        false
      );
    }

    // Plausible: src and data-domain both come from the config, never written.
    if (tags.plausible && tags.plausible.src) {
      const attrs: Record<string, string> = {};
      if (tags.plausible.domain) {
        attrs["data-domain"] = tags.plausible.domain;
      }
      appendScript(tags.plausible.src, attrs, false);
    }
  }, [isProduction]);

  // Renders nothing: the tags exist only as scripts appended to <head> by the
  // production effect above.
  return null;
}
