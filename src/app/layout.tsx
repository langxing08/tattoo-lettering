import type { ReactNode } from "react";
import AnalyticsTags from "../components/AnalyticsTags";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AnalyticsTags />
        {children}
      </body>
    </html>
  );
}
