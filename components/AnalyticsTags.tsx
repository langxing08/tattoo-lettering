"use client";

// AnalyticsTags — the layout's analytics tag loader (changes: 统计标签收尾,
// cf-beacon-restore). The Cloudflare Web Analytics beacon is the one tag this
// component renders in its JSX: a static, unconditional <script> that ships in
// the root layout's server-rendered HTML on every build — no env gate, no
// config lookup, no useEffect timing — because the old fail-closed effect
// branch dropped it from production three rounds in a row (see
// docs/shipsite/changes/cf-beacon-restore/). Its token is pinned verbatim from
// lib/site-config.json: the single deliberate exception to the old "no
// hardcoded id" rule, made so the beacon can never fail closed again. The
// other four tags (GA4, Clarity, GTM, Plausible) are unchanged: mounted once
// in the root layout, they are appended to <head> in a useEffect, on the
// production build only (NEXT_PUBLIC_BUILD_ENV=production) — preview and dev
// builds never inject them. Every id for those four is still read from
// SITE.analyticsTags (src/site.config.js) and each is injected only when its
// key is non-empty. The vendor bootstraps are ordinary code, never script
// text; Plausible's src and data-domain come from the config, and the only
// other URL in this file is the beacon's first-party /cdn-cgi/rum src (see
// the JSX return below).
import { useEffect } from "react";
import { SITE } from "../src/site.config.js";

// Cloudflare Web Analytics beacon token, pinned verbatim from
// lib/site-config.json (analyticsTags.cloudflare). A literal on purpose: the
// beacon below renders unconditionally, so a missing/empty key in any config
// source can never silence it again — the exact failure mode this change
// repairs (cf-beacon-restore).
const CF_BEACON_TOKEN = "fadbdceee84a4c308c80ef20fdd43e0d";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __analyticsTagsInjected?: boolean;
  }
}

type PlausibleTags = { src?: string; domain?: string };

function appendScript(src: string, attrs?: Record<string, string>) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  if (attrs) {
    Object.keys(attrs).forEach((key) => script.setAttribute(key, attrs[key]));
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  const isProduction = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

  useEffect(() => {
    if (!isProduction) return; // preview/dev builds inject no tag
    if (window.__analyticsTagsInjected) return; // one injection per page
    window.__analyticsTagsInjected = true;

    const tags = SITE.analyticsTags as
      | {
          ga4?: string;
          clarity?: string;
          cloudflare?: string;
          gtm?: string;
          plausible?: PlausibleTags;
        }
      | undefined;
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

    // Microsoft Clarity: queue stub, then the clarity tag source.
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

    // Cloudflare Web Analytics: no longer injected here. The beacon is
    // rendered unconditionally as a static <script> in this component's JSX
    // (see the return below), so this runtime branch was removed to avoid a
    // second, conditional injection on production builds.

    // Plausible: src and data-domain both come from the config, never written.
    if (tags.plausible && tags.plausible.src) {
      const plausibleAttrs: Record<string, string> = {};
      if (tags.plausible.domain) {
        plausibleAttrs["data-domain"] = tags.plausible.domain;
      }
      appendScript(tags.plausible.src, plausibleAttrs);
    }
  }, [isProduction]);

  // Cloudflare Web Analytics beacon — unconditional static output of the
  // layout's render chain: present in the initial HTML on every build,
  // independent of NEXT_PUBLIC_BUILD_ENV, hydration, and any config lookup.
  // First-party loading: the vendor beacon picks its RUM report endpoint from
  // the URL it is served from. Served from static.cloudflareinsights.com it
  // POSTs cross-origin to https://cloudflareinsights.com/cdn-cgi/rum, which
  // gets blocked and loses every hit; served from the zone's own /cdn-cgi/rum
  // it reports to https://tattooletter.site/cdn-cgi/rum — same-origin, no
  // CORS error. Relative src on purpose: apex and www both stay first-party,
  // and the token below still attributes the hits to this site.
  return (
    <script
      async
      src="/cdn-cgi/rum"
      data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
    />
  );
}
