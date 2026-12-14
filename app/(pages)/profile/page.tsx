/**
 * app/(pages)/profile/page.tsx — the "/profile" route (My Profile).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 */

import { ProfileScreen } from "@/components/profile/profile-screen";

export const metadata = { title: "My Profile · PeerLink" };

export default function Page() {
  return <ProfileScreen />;
}
