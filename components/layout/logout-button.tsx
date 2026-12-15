"use client";

/**
 * components/layout/logout-button.tsx — ends the Supabase Auth session.
 * Shown in the top bar only in login mode (NEXT_PUBLIC_REQUIRE_LOGIN=true).
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/shared/button";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    await createClient().auth.signOut(); // clears the login cookie
    router.push("/login");
    router.refresh(); // re-run the middleware so it sees we're logged out
  }

  return (
    <Button variant="secondary" onClick={handleLogout} disabled={busy}>
      {busy ? "Logging out…" : "Log out"}
    </Button>
  );
}
