"use client";

import { useEffect } from "react";
import siteConfig from "../../lib/site-config.json";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    clarity?: any;
  }
}

function appendScript(src: string, attrs: Record<string, string> = {}, defer = false): void {
  const script = document.createElement("script");
  script.src = src;
  if (defer) {
    script.defer = true;
  } else {
    script.async = true;
  }
  for (const [key, value] of Object.entries(attrs)) {
    script.setAttribute(key, value);
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const tags = (siteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags) return;

    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag?.("js", new Date());
      window.gtag?.("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function (...args: unknown[]) {
          (window.clarity.q = window.clarity.q || []).push(args);
        };
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (tags.cloudflare) {
      appendScript(
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }) },
        true
      );
    }

    if (tags.plausible?.src && tags.plausible.domain) {
      appendScript(tags.plausible.src, { "data-domain": tags.plausible.domain }, true);
    }
  }, []);

  return null;
}
