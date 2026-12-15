/**
 * app/(pages)/orgs/page.tsx — the "/orgs" route (Organizations).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 */

import { OrgsScreen } from "@/components/orgs/orgs-screen";

export const metadata = { title: "Organizations · PeerLink" };

export default function Page() {
  return <OrgsScreen />;
}
