import type { ReactNode } from "react";
import AnalyticsTags from "../components/AnalyticsTags";

// Root layout — mounts the analytics tag loader exactly once so it is present
// on every page. The component renders nothing and, on production builds only
// (NEXT_PUBLIC_BUILD_ENV=production), injects the owner's analytics tags from
// lib/site-config.json (see components/AnalyticsTags.tsx).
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
