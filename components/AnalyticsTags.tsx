"use client";

// AnalyticsTags — the layout's single "use client" analytics tag loader
// (task_5c04be75dcf343f29341). It renders nothing (return null): every tag
// is injected client-side in one useEffect that runs only on production
// builds (NEXT_PUBLIC_BUILD_ENV=production); preview and dev builds inject
// nothing. GA4/GTM/Cloudflare/Plausible ids are read from the site's own
// settings file, key analyticsTags; the Clarity id comes from the Worker's
// D1 site settings (key clarity_id — migrations/0002_shipsite_clarity.sql,
// served by GET /api/_site/settings) with the bundled value only as fallback.
// No id is ever written here. Each tag is appended to <head> with
// document.createElement("script"), and each vendor bootstrap is ordinary
// code in this effect, never script text:
// - GA4: dataLayer/gtag bootstrap, then the gtag/js?id= source
// - Clarity: clarity queue stub, then the clarity.ms/tag/<id> source, where
//   <id> is the D1-stored clarity_id fetched from GET /api/_site/settings
// - GTM: the gtm.start dataLayer event, then the gtm.js?id= source
// - Cloudflare Web Analytics: the beacon.min.js source with
//   data-cf-beacon = JSON.stringify({ token })
// - Plausible: src from analyticsTags.plausible.src with data-domain
// Every URL this file names is one of the vendor addresses above; it loads
// nothing else and reports nowhere itself.
import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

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

// Clarity id (task_0e66d778ce934852ba28): the real project id lives in the
// Worker's own D1 database — site_settings table, key clarity_id, written by
// migrations/0002_shipsite_clarity.sql and served by GET /api/_site/settings.
// This loader fetches it at injection time instead of trusting a bundled
// config file (lib/site-config.json is not managed by Shipsite here); the
// bundled analyticsTags.clarity value is only a fallback for the rare case
// the settings route is unreachable, so the tag still loads. A served value
// always wins, so rotating the id in D1 needs no rebuild.
async function loadClarityTag(fallbackId?: string) {
  let clarityId = typeof fallbackId === "string" ? fallbackId : "";
  try {
    const res = await fetch("/api/_site/settings", {
      headers: { accept: "application/json" },
    });
    if (res.ok) {
      const data = (await res.json()) as { settings?: Record<string, string> };
      const served = data && data.settings ? data.settings.clarity_id : undefined;
      if (typeof served === "string" && served) clarityId = served;
    }
  } catch {
    // settings route unreachable — keep the bundled fallback (if any)
  }
  if (!clarityId) return;
  window.clarity =
    window.clarity ||
    function () {
      (window.clarity!.q = window.clarity!.q || []).push(arguments);
    };
  appendScript("https://www.clarity.ms/tag/" + clarityId);
}

export default function AnalyticsTags() {
  const isProduction = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

  useEffect(() => {
    if (!isProduction) return; // preview/dev builds inject no tag
    if (window.__analyticsTagsInjected) return; // one injection per page load
    window.__analyticsTagsInjected = true;

    const tags = (siteConfig as { analyticsTags?: AnalyticsTagsConfig })
      .analyticsTags;
    if (!tags) return;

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

    // Microsoft Clarity: queue stub as ordinary code, then the tag source.
    // The id is fetched from the Worker's D1 site settings (loadClarityTag
    // above); this branch is async but isolated — the sync tags around it are
    // unaffected, and clarity loads only when a real id (served or fallback)
    // is available.
    void loadClarityTag(tags.clarity);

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
