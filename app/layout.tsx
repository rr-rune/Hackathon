/**
 * app/layout.tsx — root HTML shell for every page.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Loads the three PeerLink typefaces (all Google Fonts, self-hosted by next/font):
 *   Space Grotesk  → headings, wordmark, credit counters (font-display)
 *   DM Sans        → body text and controls (font-sans)
 *   JetBrains Mono → NFC / manual tap codes (font-mono)
 * and sets the mobile viewport so iOS/Android render edge to edge (safe areas).
 */
import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" });
const body = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap", weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "PeerLink · HAU",
  description: "Your next teacher might be sitting beside you. Tap to find out.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets env(safe-area-inset-*) work on notched phones
  themeColor: "#710E1D",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}>
      <body className="min-h-dvh bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
