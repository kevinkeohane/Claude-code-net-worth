import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Net Worth Tracker",
  description: "Personal net worth, snapshots, and live market data.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text">{children}</body>
    </html>
  );
}
