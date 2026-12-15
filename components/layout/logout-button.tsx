"use client";

/**
 * components/layout/logout-button.tsx — logs you out of both kinds of login.
 * Shown in the top bar in login mode (the default).
 *   1. Supabase Auth session (if this deploy has Supabase) → signOut() clears its cookie
 *   2. the prototype fallback cookie `peerlink_demo_session` + its localStorage copy
 * Then back to /login. In mock mode the demo data stays in memory (no full reload), so you
 * can log in as Ben next and confirm Ana's request (CLAUDE.md Section 8, step 4).
 */
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { clearDemoSession } from "@/lib/demo-session";
import { SUPABASE_READY } from "@/components/auth/log-in";
import { Button } from "@/components/shared/button";

/** variant "nav" = a plain sidebar row (desktop sidebar); default = a small button (top bar). */
export function LogoutButton({ variant = "button" }: { variant?: "button" | "nav" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    clearDemoSession();
    try {
      window.localStorage.removeItem("peerlink:current-student"); // old "I am:" choice
    } catch {
      // storage unavailable: nothing to clear
    }
    if (SUPABASE_READY) {
      // Don't let an unreachable Supabase keep you logged in: wait at most 3 s.
      await Promise.race([createClient().auth.signOut().catch(() => null), new Promise((r) => setTimeout(r, 3000))]);
    }
    router.push("/login");
    router.refresh(); // re-run the middleware so it sees we're logged out
  }

  if (variant === "nav") {
    return (
      <button
        type="button"
        onClick={handleLogout}
        disabled={busy}
        className="side-link flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-muted transition-colors hover:bg-canvas hover:text-ink disabled:opacity-60"
      >
        <LogOut className="side-icon size-5" aria-hidden="true" />
        {busy ? "Logging out…" : "Log out"}
      </button>
    );
  }

  return (
    <Button variant="secondary" onClick={handleLogout} disabled={busy}>
      {busy ? "Logging out…" : "Log out"}
    </Button>
  );
}
