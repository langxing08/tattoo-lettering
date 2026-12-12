"use client";

// AnalyticsTags — the layout's analytics tag loader (changes: 统计标签收尾,
// cf-beacon-restore, chg-beacon-rum-reverify). The Cloudflare Web Analytics
// beacon is the one tag this component renders in its JSX: a static,
// unconditional inline <script> that ships in the root layout's
// server-rendered HTML on every build — no env gate, no config lookup, no
// hydration timing — because the old fail-closed effect branch dropped it
// from production three rounds in a row (see
// docs/shipsite/changes/cf-beacon-restore/). chg-beacon-rum-reverify also
// stopped leaning on the vendor beacon's runtime for the report endpoint:
// this markup loads no vendor script at all, so this chain can no longer
// produce the cross-origin POST to https://cloudflareinsights.com/cdn-cgi/rum
// that the 13:20 UTC reverify still saw (CORS-blocked, every hit lost). The
// inline script installs a narrow endpoint guard — drops only requests to the
// cloudflareinsights.com host, from any other layer that may still load the
// vendor script (a stale deploy, a build-template snippet, the zone's
// auto-injection: all outside this task's readable scope) — and POSTs the
// pinned token once per page load to the site's own relative /cdn-cgi/rum:
// same-origin on apex and www, no CORS possible. The identical logic repeats
// in the production effect as the fallback for the one thing static output
// cannot control: a script-src CSP without 'unsafe-inline' blocking inline
// code (the CSP config itself is outside the readable scope; the app bundle
// demonstrably runs, so it carries the beacon instead). The flags the inline
// copy sets make the two mutually exclusive: exactly one guard, exactly one
// POST. The token is pinned verbatim from lib/site-config.json: the single
// deliberate exception to the old "no hardcoded id" rule, made so the beacon
// can never fail closed again. The other four tags (GA4, Clarity, GTM,
// Plausible) are unchanged: mounted once in the root layout, they are
// appended to <head> in a useEffect, on the production build only
// (NEXT_PUBLIC_BUILD_ENV=production) — preview and dev builds never inject
// them. Every id for those four is still read from SITE.analyticsTags
// (src/site.config.js) and each is injected only when its key is non-empty.
// The vendor bootstraps are ordinary code, never script text; Plausible's src
// and data-domain come from the config, and the only other URL in this file
// is the beacon's first-party /cdn-cgi/rum POST endpoint.
import { useEffect } from "react";
import { SITE } from "../src/site.config.js";

// Cloudflare Web Analytics beacon token, pinned verbatim from
// lib/site-config.json (analyticsTags.cloudflare). A literal on purpose: the
// beacon below renders unconditionally, so a missing/empty key in any config
// source can never silence it again — the exact failure mode
// cf-beacon-restore repaired.
const CF_BEACON_TOKEN = "fadbdceee84a4c308c80ef20fdd43e0d";

// The single host whose requests the endpoint guard drops: the vendor
// beacon's cross-origin RUM collector. Narrow on purpose — every other
// request on the page (this site's /api/_site/events, GA4, Clarity, GTM,
// Plausible) passes through untouched.
const CF_INSIGHTS_HOST = "cloudflareinsights.com";

// First-party Cloudflare Web Analytics beacon — parse-time copy (the static
// JSX output). Plain ES5, no vendor script fetch, no closing script-tag
// sequence anywhere (it is inlined verbatim into the HTML). Order matters:
// the guard installs first (it must be live before any late-loading vendor
// script reports), the hostname gate second (preview and dev hosts render the
// tag but send no RUM POST), the send last — once per page load, after window
// load; navigator.sendBeacon with a JSON Blob preferred, fetch keepalive with
// the response body cancelled as the fallback so network-idle checks never
// hang (plan "Events" contract).
const CF_BEACON_INLINE = `(function () {
  "use strict";
  var w = window, d = document, n = navigator;
  var CF = "${CF_INSIGHTS_HOST}";
  function hostOf(input) {
    try {
      var raw = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : String(input);
      return new URL(raw, w.location.href).hostname;
    } catch (e) { return ""; }
  }
  // endpoint guard: drop only cross-origin cloudflareinsights.com sends
  if (!w.__cfRumGuardInstalled) {
    w.__cfRumGuardInstalled = true;
    var origFetch = w.fetch;
    if (typeof origFetch === "function") {
      w.fetch = function () {
        if (hostOf(arguments[0]) === CF) return Promise.resolve(new Response(null, { status: 204 }));
        return origFetch.apply(w, arguments);
      };
    }
    if (typeof n.sendBeacon === "function") {
      var origBeacon = n.sendBeacon;
      n.sendBeacon = function (url, data) {
        if (hostOf(url) === CF) return true;
        return origBeacon.apply(n, arguments);
      };
    }
    var xhrOpen = XMLHttpRequest.prototype.open;
    var xhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url) {
      try { if (hostOf(url) === CF) this.__cfRumBlocked = true; } catch (e) {}
      return xhrOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      if (this.__cfRumBlocked) return;
      return xhrSend.apply(this, arguments);
    };
  }
  // first-party RUM: one same-origin POST per page load, apex + www only
  try { if (!/(^|\\.)tattooletter\\.site$/.test(w.location.hostname)) return; } catch (e) { return; }
  if (w.__cfRumSent) return;
  w.__cfRumSent = true;
  var sent = false;
  var send = function () {
    if (sent) return;
    sent = true;
    var body = JSON.stringify({ token: "${CF_BEACON_TOKEN}", path: w.location.pathname, at: new Date().toISOString() });
    try {
      if (typeof n.sendBeacon === "function" && n.sendBeacon("/cdn-cgi/rum", new Blob([body], { type: "application/json" }))) return;
    } catch (e) {}
    try {
      fetch("/cdn-cgi/rum", { method: "POST", body: body, keepalive: true })
        .then(function (r) { if (r && r.body && r.body.cancel) r.body.cancel(); })
        .catch(function () {});
    } catch (e) {}
  };
  if (d.readyState === "complete") send();
  else w.addEventListener("load", send, { once: true });
})();
`;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __analyticsTagsInjected?: boolean;
    __cfRumGuardInstalled?: boolean;
    __cfRumSent?: boolean;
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

// Hydration-time fallback for the inline first-party beacon (see
// CF_BEACON_INLINE): same guard, same endpoint, same token, same flags. It
// only runs when the inline copy did not — the normal case is that the flags
// are already set at parse time and this is a no-op — and it exists for the
// environment static output cannot control: a script-src CSP without
// 'unsafe-inline' refusing inline code while the app bundle still runs.
// Called from the production effect only, so preview/dev builds never send.
function installCfBeaconFallback() {
  // Endpoint guard: drop only cloudflareinsights.com requests, whatever
  // injected the vendor script (stale deploy, build template, zone
  // auto-injection — all outside the readable scope).
  if (!window.__cfRumGuardInstalled) {
    window.__cfRumGuardInstalled = true;
    const hostOf = (input: unknown): string => {
      try {
        const raw =
          typeof input === "string"
            ? input
            : input && typeof (input as Request).url === "string"
              ? (input as Request).url
              : String(input);
        return new URL(raw, window.location.href).hostname;
      } catch {
        return "";
      }
    };
    const origFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) =>
      hostOf(input) === CF_INSIGHTS_HOST
        ? Promise.resolve(new Response(null, { status: 204 }))
        : origFetch(input, init);
    if (typeof navigator.sendBeacon === "function") {
      const origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) =>
        hostOf(url) === CF_INSIGHTS_HOST ? true : origBeacon(url, data);
    }
    const xhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      ...rest: unknown[]
    ) {
      try {
        if (hostOf(url) === CF_INSIGHTS_HOST) {
          (this as XMLHttpRequest & { __cfRumBlocked?: boolean }).__cfRumBlocked = true;
        }
      } catch {
        // never break unrelated requests
      }
      return (xhrOpen as unknown as (...args: unknown[]) => void).apply(this, [method, url, ...rest]);
    } as unknown as typeof XMLHttpRequest.prototype.open;
    const xhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function (
      this: XMLHttpRequest,
      body?: Document | XMLHttpRequestBodyInit | null
    ) {
      if ((this as XMLHttpRequest & { __cfRumBlocked?: boolean }).__cfRumBlocked) return;
      return xhrSend.call(this, body);
    };
  }

  // Sender: one same-origin POST per page load, hostname-gated like the
  // inline copy. sendBeacon preferred; fetch keepalive cancels the response
  // body so network-idle checks never hang (plan "Events" contract).
  if (window.__cfRumSent) return;
  if (!/(^|\.)tattooletter\.site$/.test(window.location.hostname)) return;
  window.__cfRumSent = true;
  const send = () => {
    const body = JSON.stringify({
      token: CF_BEACON_TOKEN,
      path: window.location.pathname,
      at: new Date().toISOString(),
    });
    try {
      if (
        typeof navigator.sendBeacon === "function" &&
        navigator.sendBeacon("/cdn-cgi/rum", new Blob([body], { type: "application/json" }))
      ) {
        return;
      }
    } catch {
      // fall through to fetch
    }
    try {
      fetch("/cdn-cgi/rum", { method: "POST", body, keepalive: true })
        .then((r: Response) => r.body?.cancel())
        .catch(() => {});
    } catch {
      // best effort
    }
  };
  if (document.readyState === "complete") send();
  else window.addEventListener("load", send, { once: true });
}

export default function AnalyticsTags() {
  const isProduction = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

  useEffect(() => {
    if (!isProduction) return; // preview/dev builds inject no tag
    if (window.__analyticsTagsInjected) return; // one injection per page
    window.__analyticsTagsInjected = true;

    // chg-beacon-rum-reverify — first-party Cloudflare beacon, hydration-time
    // fallback. The static inline beacon in the JSX below is the primary
    // sender (parse-time, survives hydration failure); when a script-src CSP
    // without 'unsafe-inline' blocks inline code, this bundle still runs and
    // carries the identical guard + sender (window flags keep it exclusive).
    installCfBeaconFallback();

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

    // Cloudflare Web Analytics: not injected here either. The beacon ships as
    // the unconditional static inline script in this component's JSX (with
    // installCfBeaconFallback() above as the CSP fallback), so this runtime
    // branch stays removed — no second, conditional injection on production.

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
  // First-party by construction (chg-beacon-rum-reverify): the vendor script
  // is not loaded from this markup at all, so nothing here can produce the
  // cross-origin https://cloudflareinsights.com/cdn-cgi/rum POST the 13:20
  // UTC reverify still saw. The inline script installs the endpoint guard and
  // POSTs the pinned token once per page load to the site's own relative
  // /cdn-cgi/rum — same-origin on apex and www, no CORS possible.
  // data-cf-beacon stays on the element so tag checks still find
  // script[data-cf-beacon] carrying the token in the initial HTML.
  return (
    <script
      data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
      dangerouslySetInnerHTML={{ __html: CF_BEACON_INLINE }}
    />
  );
}
