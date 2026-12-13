import type { ReactNode } from "react";
import AnalyticsTags from "../components/AnalyticsTags";

// Root layout — mounts the analytics tag loader exactly once so it is present
// on every page. The component renders nothing; on production builds only
// (NEXT_PUBLIC_BUILD_ENV=production) it injects all five analytics tags
// (GA4, Clarity, GTM, Cloudflare Web Analytics, Plausible) into <head>
// client-side from siteConfig.analyticsTags (see components/AnalyticsTags.tsx).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <AnalyticsTags />
      </body>
    </html>
  );
}
