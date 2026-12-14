/**
 * app/layout.tsx — root HTML shell for every page.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Loads the PeerLink typefaces, each picked from HAU student life (all Google Fonts,
 * self-hosted by next/font so nothing loads from Google at runtime):
 *   Graduate                   → varsity-jacket lettering: wordmark, names, headings, credit numbers (font-display)
 *   Atkinson Hyperlegible Next → body text; designed by the Braille Institute for legibility (font-sans)
 *   Courier Prime              → registrar typewriter: tap codes, ID labels, stamps (font-mono)
 *   Kalam                      → a classmate's pen note, used ONLY for the "Perfect swap!" annotation (font-hand)
 * and sets the mobile viewport so iOS/Android render edge to edge (safe areas).
 */
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Courier_Prime, Graduate, Kalam } from "next/font/google";
import "./globals.css";

const display = Graduate({ variable: "--font-graduate", subsets: ["latin"], weight: "400", display: "swap" });
const body = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"], display: "swap" });
const mono = Courier_Prime({ variable: "--font-courier", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const hand = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: "700", display: "swap" });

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
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${hand.variable} antialiased`}>
      <body className="min-h-dvh bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
