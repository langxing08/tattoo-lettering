// Production CSP allowances for the analytics tags mounted by
// src/components/AnalyticsTags.tsx.
// The site Worker must union these hosts into the production script-src
// directive; vendor ids are never written here, they come from lib/site-config.json.
import siteConfig from "../../lib/site-config.json";

export function getAnalyticsScriptHosts(): string[] {
  const hosts = [
    "www.googletagmanager.com", // GA4 gtag.js and Google Tag Manager
    "*.google-analytics.com", // GA4 measurement endpoints
    "*.clarity.ms", // Microsoft Clarity
    "static.cloudflareinsights.com", // Cloudflare Web Analytics beacon
    "cloudflareinsights.com", // Cloudflare insights API host
  ];

  const plausibleSrc = siteConfig.analyticsTags?.plausible?.src;
  if (plausibleSrc) {
    try {
      hosts.push(new URL(plausibleSrc).host);
    } catch {
      // Plausible src is config-driven; ignore malformed values instead of failing the build.
    }
  }

  return hosts;
}
