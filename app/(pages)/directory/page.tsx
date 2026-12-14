/**
 * app/(pages)/directory/page.tsx — the "/directory" route (Directory).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 */
import { Suspense } from "react";
import { DirectoryScreen } from "@/components/directory/directory-screen";

export const metadata = { title: "Directory · PeerLink" };

export default function Page() {
  return (
    <Suspense>
      <DirectoryScreen />
    </Suspense>
  );
}
