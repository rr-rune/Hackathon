"use client";

/**
 * app/(auth)/signup/page.tsx — create an account (CLAUDE.md Section 3 rule 5, prototype version).
 *   1. If this deploy has Supabase set up and you gave a real email + a 6+ character password,
 *      POST /api/auth/signup makes the login AND the linked student row (3 credits, a short
 *      tap code), then we log the browser in.
 *   2. If that isn't possible or fails, you're logged in with the prototype fallback cookie
 *      as a new profile with your name and 3 credits (components/auth/log-in.ts).
 * We only ask for what the app needs (Data Privacy Act spirit, CLAUDE.md Section 12).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError } from "@/components/auth/auth-card";
import { logIn, looksLikeEmail, SUPABASE_READY, supabaseLogIn } from "@/components/auth/log-in";

/** Real Supabase sign-up. true = account made and logged in. Never throws. */
async function supabaseSignUp(form: { name: string; program: string; email: string; password: string }) {
  if (!SUPABASE_READY || !looksLikeEmail(form.email) || form.password.length < 6 || !form.name.trim() || !form.program.trim())
    return false;
  try {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    return json.ok === true && (await supabaseLogIn(form.email, form.password));
  } catch {
    return false; // server unreachable
  }
}

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", program: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Type your email or name, and a password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!(await supabaseSignUp(form))) {
        await logIn(form.email, form.password, { name: form.name, program: form.program });
      }
      setForm({ name: "", program: "", email: "", password: "" }); // clean form if you come back
      router.push("/profile"); // first stop: add what you can teach and want to learn
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't create your profile. Try again.");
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
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Full name" id="name" autoComplete="name" value={form.name} onChange={update("name")} />
        <Field label="Program" id="program" placeholder="e.g. BS Computer Science" value={form.program} onChange={update("program")} />
        <Field
          label="Email or username"
          id="email"
          type="text"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={form.email}
          onChange={update("email")}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={update("password")}
        />
        <FormError message={error} />
        <Button type="submit" disabled={loading} className="min-h-12 text-base">
          {loading ? "Creating account…" : "Sign up"}
        </Button>
      </form>
    </AuthCard>
  );
}
