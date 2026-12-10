"use client";

// AnalyticsTags — the layout's analytics tag loader (change: 统计装到正式站).
// Renders nothing: mounted once in the root layout, it appends the owner's
// analytics tags to <head> in a useEffect, on the production build only
// (NEXT_PUBLIC_BUILD_ENV=production) — a preview build never injects a tag.
// No ids live in code: every value is read from lib/site-config.json (key
// analyticsTags) and each tag is injected only when its key exists, so a later
// id change needs no change here. The vendor bootstraps are ordinary code,
// never script text; the only URLs named in this file are the vendor endpoints
// themselves — Plausible's src and data-domain come from the config.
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
    if (!isProduction) return; // preview builds inject none
    if (window.__analyticsTagsInjected) return; // one injection per page
    window.__analyticsTagsInjected = true;

    const tags = siteConfig.analyticsTags as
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
      window.gtag = function (...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript("https://www.googletagmanager.com/gtag/js?id=" + tags.ga4);
    }

    // Microsoft Clarity: queue stub, then the clarity tag source.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function (...args: unknown[]) {
          (window.clarity!.q = window.clarity!.q || []).push(args);
        };
      appendScript("https://www.clarity.ms/tag/" + tags.clarity);
    }

    // Google Tag Manager: the gtm.start dataLayer event, then the gtm.js source.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("https://www.googletagmanager.com/gtm.js?id=" + tags.gtm);
    }

    // Cloudflare Web Analytics: beacon source with the token on data-cf-beacon.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: src and data-domain both come from the config, never written.
    if (tags.plausible && tags.plausible.src) {
      appendScript(tags.plausible.src, {
        "data-domain": tags.plausible.domain || "",
      });
    }
  }, [isProduction]);

  return null;
}
