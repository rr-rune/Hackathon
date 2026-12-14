/**
 * app/layout.tsx — root HTML shell for every page.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * Loads the two fonts (Plus Jakarta Sans for UI, Fraunces for the wordmark/headings)
 * and sets the mobile viewport so iOS/Android render edge to edge (safe areas).
 */
import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });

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
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-dvh bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
