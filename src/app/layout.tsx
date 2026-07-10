import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Precendenza — AI Use Case Prioritization",
  description: "AI-first use case prioritization and governance screening engine",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#f5f5f7" }}>
        {children}
      </body>
    </html>
  );
}
