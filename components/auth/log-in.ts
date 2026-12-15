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
 * NEXT_PUBLIC_DEMO_LOGIN=false switches step 2 off (strict Supabase-only login).
 */
import { createClient } from "@/lib/supabase/client";
import { demoLoginOn, resolveLogin, writeDemoSession } from "@/lib/demo-session";

/** Both public Supabase keys were present at build time (NEXT_PUBLIC_* are baked into the page). */
export const SUPABASE_READY = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);

/** Tries a real Supabase password login. true = logged in. Never throws. */
export async function supabaseLogIn(email: string, password: string): Promise<boolean> {
  if (!SUPABASE_READY || !looksLikeEmail(email)) return false;
  try {
    const res = await withTimeout(createClient().auth.signInWithPassword({ email: email.trim(), password }), 5000);
    return Boolean(res && !res.error && res.data.session);
  } catch {
    return false; // Supabase unreachable
  }
}

/**
 * Logs in with whatever was typed. Resolves to how it happened, or throws a sentence
 * to show the user (only when the fallback is switched off).
 * `name` / `program` come from the Sign up form.
 */
export async function logIn(identifier: string, password: string, extra: { name?: string; program?: string } = {}) {
  if (await supabaseLogIn(identifier, password)) return "supabase" as const;
  if (!demoLoginOn()) throw new Error("That email and password don't match. Try again.");
  writeDemoSession(resolveLogin(identifier, extra.name, extra.program));
  return "demo" as const;
}
