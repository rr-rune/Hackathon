/**
 * app/(pages)/tap/page.tsx — the "/tap" route (Tap / Connect screen).
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 * Suspense is required because the screen reads the URL (?enter=code).
 */
import { Suspense } from "react";
import { TapScreen } from "@/components/tap/tap-screen";

export const metadata = { title: "Tap / Connect · PeerLink" };

export default function TapPage() {
  return (
    <Suspense>
      <TapScreen />
    </Suspense>
  );
}
