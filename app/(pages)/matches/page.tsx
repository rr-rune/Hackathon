/**
 * app/(pages)/matches/page.tsx — the "/matches" route (Matches).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 */

import { MatchesScreen } from "@/components/matches/matches-screen";

export const metadata = { title: "Matches · PeerLink" };

export default function Page() {
  return <MatchesScreen />;
}
