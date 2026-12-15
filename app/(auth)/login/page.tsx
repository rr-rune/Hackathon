"use client";

/**
 * app/(auth)/login/page.tsx — email + password log in (Supabase Auth, CLAUDE.md Section 3 rule 5).
 * Supabase checks the password and sets a login cookie; we never see or store passwords.
 *
 * Feedback (components/motion/):
 *   - email is checked as you leave the field (format only, inline message)
 *   - wrong email/password → both fields turn crimson, the card shakes once, message below
 *   - button label slides "Log in" → "Logging in…" → "Welcome back", and a check draws in
 * The first-visit intro (app/layout.tsx) plays over this page for logged-out visitors,
 * because the middleware sends them here.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError, nextPath } from "@/components/auth/auth-card";
import { TextSwap } from "@/components/motion/text-swap";

const emailProblem = (v: string) =>
  !v.trim() ? "Enter your school email." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "That doesn’t look like an email address.";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "loading" | "welcome">("idle");
  const [shakeKey, setShakeKey] = useState(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bad = emailProblem(email) ?? (password ? null : "Enter your password.");
    if (bad) {
      setError(bad);
      setShakeKey((k) => k + 1);
      return;
    }
    setPhase("loading");
    setError(null);

    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setPhase("idle");
      setError("That email and password don't match. Try again.");
      setShakeKey((k) => k + 1);
      return;
    }

    setPhase("welcome");
    // Let the check draw, then go back to the page you first opened, or home.
    setTimeout(() => {
      router.push(nextPath());
      router.refresh(); // re-run the middleware with the new login cookie
    }, 700);
  }

  const wrong = !!error && error.includes("don't match");
  const label = phase === "loading" ? "Logging in…" : phase === "welcome" ? "Welcome back" : "Log in";

  return (
    <AuthCard
      title="Log in"
      subtitle="Your next teacher might be sitting beside you."
      footer={{ text: "New to PeerLink?", linkLabel: "Create an account", href: "/signup" }}
      success={phase === "welcome"}
      shakeKey={shakeKey}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field
          label="School email"
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="ana@peerlink.demo"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(emailProblem(e.target.value));
          }}
          onBlur={() => email && setEmailError(emailProblem(email))}
          onClear={() => {
            setEmail("");
            setEmailError(null);
          }}
          error={emailError}
          invalid={wrong}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          invalid={wrong}
        />
        <FormError message={error} />
        <Button
          type="submit"
          className={`min-h-12 text-base ${phase === "welcome" ? "disabled:opacity-100" : ""}`}
          disabled={phase !== "idle"}
        >
          <TextSwap text={label} />
        </Button>
        <p className="sr-only" aria-live="polite">
          {phase === "welcome" ? "Logged in. Opening PeerLink." : ""}
        </p>
      </form>
    </AuthCard>
  );
}
