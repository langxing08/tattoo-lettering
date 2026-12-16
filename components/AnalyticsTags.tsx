"use client";

// AnalyticsTags — the layout's single "use client" analytics tag loader
// (task_5c04be75dcf343f29341). It renders nothing (return null): every tag
// is injected client-side in one useEffect that runs only on production
// builds (NEXT_PUBLIC_BUILD_ENV=production); preview and dev builds inject
// nothing. All five vendor ids (GA4, Clarity, GTM, Cloudflare Web Analytics,
// Plausible) are read from the site's own settings file, key analyticsTags.
// No id is ever written here. Each tag is appended to <head> with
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
