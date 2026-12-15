"use client";

/**
 * app/(auth)/login/page.tsx — email + password log in (Supabase Auth, CLAUDE.md Section 3 rule 5).
 * Supabase checks the password and sets a login cookie; we never see or store passwords.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError, nextPath } from "@/components/auth/auth-card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await createClient().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("That email and password don't match. Try again.");
      return;
    }

    router.push(nextPath()); // back to the page you first opened, or home
    router.refresh(); // re-run the middleware with the new login cookie
  }

  return (
    <AuthCard
      title="Log in"
      subtitle="Your next teacher might be sitting beside you."
      footer={{ text: "New to PeerLink?", linkLabel: "Create an account", href: "/signup" }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Email" id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" id="password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <FormError message={error} />
        <Button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}
