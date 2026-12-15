/**
 * app/layout.tsx — root HTML shell for every page.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Loads the PeerLink typefaces (Google Fonts, self-hosted by next/font, so nothing loads
 * from Google at runtime). A formal, academic pairing (Dec 15 typography overhaul):
 *   Source Serif 4 → headings, names, KPI numbers (font-display): editorial, like a journal
 *   Public Sans    → body and UI text (font-sans): neutral, very legible at small sizes
 *   IBM Plex Mono  → codes, labels, stamps (font-mono)
 * and sets the mobile viewport so iOS/Android render edge to edge (safe areas).
 * It also hosts the first-visit chain-logo intro (components/motion/intro-splash.tsx):
 * the inline <script> decides before first paint whether the intro plays.
 */
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Public_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { IntroSplash, introScript } from "@/components/motion/intro-splash";
import { themeScript } from "@/components/layout/theme";

const display = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const body = Public_Sans({ variable: "--font-public", subsets: ["latin"], display: "swap" });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: "PeerLink · HAU",
  description: "Your next teacher might be sitting beside you. Tap to find out.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets env(safe-area-inset-*) work on notched phones
  themeColor: "#5C0A1E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the theme/intro scripts may add "dark" / data-intro to <html> before React loads
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink">
        <IntroSplash />
        {children}
      </body>
    </html>
  );
}
