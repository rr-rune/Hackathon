"use client";

/**
 * app/(auth)/login/page.tsx — log in (CLAUDE.md Section 3 rule 5, prototype version).
 * Any non-empty email, name or tap code plus any non-empty password logs you in:
 *   - a Supabase account (email + its real password) → a real Supabase session
 *   - "ana", "ben", "ana@…", a tap code like "BEN-2402" → that demo student
 *   - anything else ("juan", "judge@hau.edu.ph") → your own new profile with 3 credits
 * How: components/auth/log-in.ts. Supabase checks real passwords; we never see or store them.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError, nextPath } from "@/components/auth/auth-card";
import { DEMO_LOGIN, logIn, looksLikeEmail } from "@/components/auth/log-in";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError(DEMO_LOGIN ? "Type your email or name, and a password." : "Type your email and password.");
      return;
    }
    if (!DEMO_LOGIN && !looksLikeEmail(identifier)) {
      setError("Type the email you signed up with, like you@hau.edu.ph.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await logIn(identifier, password);
      // Next.js keeps this page alive in the background: leave it clean for the next login.
      setIdentifier("");
      setPassword("");
      router.push(nextPath()); // back to the page you first opened, or home
      router.refresh(); // re-run the middleware with the new login cookie
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't log you in. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Log in"
      subtitle="Your next teacher might be sitting beside you."
      footer={{ text: "New to PeerLink?", linkLabel: "Create an account", href: "/signup" }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Field
          label={DEMO_LOGIN ? "Email or name" : "Email"}
          id="identifier"
          type={DEMO_LOGIN ? "text" : "email"}
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={DEMO_LOGIN ? "e.g. ana or you@hau.edu.ph" : "you@hau.edu.ph"}
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <FormError message={error} />
        <Button type="submit" disabled={loading} className="min-h-12 text-base">
          {loading ? "Logging in…" : "Log in"}
        </Button>
        {DEMO_LOGIN && <p className="text-sm text-muted">Prototype: type ana or ben with any password to run the demo.</p>}
      </form>
    </AuthCard>
  );
}
