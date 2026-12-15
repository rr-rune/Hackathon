"use client";

/**
 * app/(auth)/signup/page.tsx — create an account (Supabase Auth, CLAUDE.md Section 3 rule 5).
 * POST /api/auth/signup makes the login AND the linked student row (3 credits, a short
 * manual tap code). Then we log the browser in so the login cookie is set.
 * We only ask for what the app needs (Data Privacy Act spirit, CLAUDE.md Section 12).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError } from "@/components/auth/auth-card";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", program: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.message);
        return;
      }

      // The account exists now. Log this browser in so the session cookie is set.
      const { error: signInError } = await createClient().auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (signInError) {
        setError("Account created, but we couldn't log you in. Try logging in.");
        return;
      }

      router.push("/profile"); // first stop: add what you can teach and want to learn
      router.refresh();
    } catch {
      setError("Can't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="You start with 3 learning credits. Teach to earn more."
      footer={{ text: "Already have an account?", linkLabel: "Log in", href: "/login" }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Full name" id="name" autoComplete="name" required value={form.name} onChange={update("name")} />
        <Field label="Program" id="program" placeholder="e.g. BS Computer Science" required value={form.program}
          onChange={update("program")} />
        <Field label="Email" id="email" type="email" autoComplete="email" required value={form.email}
          onChange={update("email")} />
        <Field label="Password (at least 6 characters)" id="password" type="password" autoComplete="new-password"
          minLength={6} required value={form.password} onChange={update("password")} />
        <FormError message={error} />
        <Button type="submit" disabled={loading}>
          {loading ? "Creating account…" : "Sign up"}
        </Button>
      </form>
    </AuthCard>
  );
}
