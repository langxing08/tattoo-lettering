"use client";

// AnalyticsTags — the layout's analytics tag loader (change: 统计标签收尾).
// Renders nothing: mounted once in the root layout, it appends the owner's
// analytics tags to <head> in a useEffect, on the production build only
// (NEXT_PUBLIC_BUILD_ENV=production) — preview and dev builds never inject a
// tag. src/site.config.js is the single source of truth: every id is read from
// SITE.analyticsTags and each tag is injected only when its key is non-empty,
// so a later id change needs no change here — and no id is hardcoded in this
// file. The vendor bootstraps are ordinary code, never script text; the only
// URLs named in this file are the vendor endpoints themselves — Plausible's
// src and data-domain come from the config.
import { useEffect } from "react";
import { SITE } from "../src/site.config.js";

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

    // Cloudflare Web Analytics: beacon source with the token on data-cf-beacon.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: src and data-domain both come from the config, never written.
    if (tags.plausible && tags.plausible.src) {
      const plausibleAttrs: Record<string, string> = {};
      if (tags.plausible.domain) {
        plausibleAttrs["data-domain"] = tags.plausible.domain;
      }
      appendScript(tags.plausible.src, plausibleAttrs);
    }
  }, [isProduction]);

  return null;
}
