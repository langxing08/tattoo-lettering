import type { ReactNode } from "react";
import AnalyticsTags from "../components/AnalyticsTags";

// Root layout — mounts the analytics tag loader exactly once so it is present
// on every page. The component renders the Cloudflare Web Analytics beacon
// (script[data-cf-beacon]) unconditionally as static output of this layout's
// render chain (cf-beacon-restore) and, on production builds only
// (NEXT_PUBLIC_BUILD_ENV=production), injects the other four analytics tags
// client-side from SITE.analyticsTags (see components/AnalyticsTags.tsx).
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
