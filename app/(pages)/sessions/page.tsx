/**
 * app/(pages)/sessions/page.tsx — the "/sessions" route (Sessions).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 */

import { SessionsScreen } from "@/components/sessions/sessions-screen";

export const metadata = { title: "Sessions · PeerLink" };

export default function Page() {
  return <SessionsScreen />;
}
