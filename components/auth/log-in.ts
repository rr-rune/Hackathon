"use client";

/**
 * components/auth/log-in.ts — what the Log in and Sign up buttons actually do.
 * OWNER: Front end · Created by Dang (branch main)
 *
 * Supabase first, then the prototype fallback, so a login is never blocked:
 *   1. If this deploy has the Supabase keys and you typed an email, try Supabase Auth
 *      (gives 5 s, then moves on). Success → a real Supabase session, done.
 *   2. Otherwise (no keys, Supabase down, wrong password, unconfirmed email, or you typed
 *      a name like "ana"): save the `peerlink_demo_session` cookie (lib/demo-session.ts).
 *      "ana" / "ben" / a tap code → that demo student; anything else → a new 3-credit profile.
 * Step 2 is OFF when Supabase is configured (real accounts only) unless NEXT_PUBLIC_DEMO_LOGIN=true.
 */
import { createClient } from "@/lib/supabase/client";
import { demoLoginOn, resolveLogin, writeDemoSession } from "@/lib/demo-session";

/** Both public Supabase keys were present at build time (NEXT_PUBLIC_* are baked into the page). */
export const SUPABASE_READY = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);

/** Turns Supabase's error into a sentence for the login form. */
function loginError(code: string | undefined, message: string | undefined): string {
  if (code === "invalid_credentials" || /invalid login/i.test(message ?? "")) return "That email and password don't match. Try again.";
  if (code === "email_not_confirmed") return "Confirm your email first (check your inbox), then log in.";
  return message || "We couldn't log you in. Try again.";
}

/** Tries a real Supabase password login. Returns null when logged in, else a sentence. Never throws. */
export async function supabaseLogIn(email: string, password: string): Promise<string | null> {
  if (!SUPABASE_READY) return "Login isn't connected to Supabase on this deploy.";
  if (!looksLikeEmail(email)) return "Type the email you signed up with.";
  try {
    const res = await withTimeout(createClient().auth.signInWithPassword({ email: email.trim(), password }), 8000);
    if (!res) return "The login server took too long. Check your connection and try again.";
    if (res.error || !res.data.session) return loginError(res.error?.code, res.error?.message);
    return null;
  } catch {
    return "Can't reach the login server. Check your connection and try again.";
  }
}

/** true = the prototype fallback is on (see lib/demo-session.ts demoLoginOn). */
export const DEMO_LOGIN = demoLoginOn();

/**
 * Logs in. Real accounts: Supabase must accept the email + password, or this throws
 * a sentence to show. Demo fallback (only when DEMO_LOGIN): anything else logs you in.
 * `name` / `program` come from the Sign up form.
 */
export async function logIn(identifier: string, password: string, extra: { name?: string; program?: string } = {}) {
  const problem = await supabaseLogIn(identifier, password);
  if (!problem) return "supabase" as const;
  if (!DEMO_LOGIN) throw new Error(problem);
  writeDemoSession(resolveLogin(identifier, extra.name, extra.program));
  return "demo" as const;
}
