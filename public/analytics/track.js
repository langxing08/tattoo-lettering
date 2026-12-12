/*
 * /analytics/track.js — intentional no-op placeholder.
 *
 * The production homepage still requests this path and got a 404. The
 * requester is not in any file this task can read (a legacy injected snippet
 * or cached markup outside the analytics component), so the reference cannot
 * be removed here; serving this file instead makes the request resolve 200.
 * It deliberately records nothing: every analytics tag lives in
 * components/AnalyticsTags.tsx (GA4, Clarity, GTM, Cloudflare beacon,
 * Plausible). Do not add tracking to this file.
 */
(function () {
  "use strict";
})();
