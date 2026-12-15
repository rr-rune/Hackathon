"use client";

/**
 * app/(auth)/signup/page.tsx — create an account (CLAUDE.md Section 3 rule 5, prototype version).
 *   1. If this deploy has Supabase set up and you gave a real email + a 6+ character password,
 *      POST /api/auth/signup makes the login AND the linked student row (3 credits, a short
 *      tap code), then we log the browser in.
 *   2. Errors (email already used, weak password…) are shown as they are. Only when the
 *      prototype fallback is on (no Supabase keys, or NEXT_PUBLIC_DEMO_LOGIN=true) does a
 *      failed sign-up log you in as a new demo profile instead (components/auth/log-in.ts).
 * We only ask for what the app needs (Data Privacy Act spirit, CLAUDE.md Section 12).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/shared/button";
import { AuthCard, Field, FormError } from "@/components/auth/auth-card";
import { DEMO_LOGIN, logIn, looksLikeEmail, SUPABASE_READY, supabaseLogIn } from "@/components/auth/log-in";

/** Real Supabase sign-up: makes the account + student row, then logs in. Returns null or a sentence. */
async function supabaseSignUp(form: { name: string; program: string; email: string; password: string }): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, email: form.email.trim(), name: form.name.trim(), program: form.program.trim() }),
    });
    const json = await res.json();
    if (json.ok !== true) return json.message || "We couldn't create your account. Try again.";
    return await supabaseLogIn(form.email, form.password);
  } catch {
    return "Can't reach the server. Check your connection and try again.";
  }
}

/** What's missing from the form, in one sentence, or null. */
function formProblem(form: { name: string; program: string; email: string; password: string }): string | null {
  if (!form.name.trim() || !form.program.trim() || !form.email.trim() || !form.password)
    return "Fill in your name, program, email and a password.";
  if (!looksLikeEmail(form.email)) return "Type a real email, like you@hau.edu.ph.";
  if (form.password.length < 6) return "Use a password with at least 6 characters.";
  return null;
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
    const problem = DEMO_LOGIN
      ? !form.email.trim() || !form.password
        ? "Type your email or name, and a password."
        : null
      : formProblem(form);
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Real account first (when Supabase is set up and the form is complete).
      const failed = SUPABASE_READY && !formProblem(form) ? await supabaseSignUp(form) : "skip";
      if (failed) {
        if (!DEMO_LOGIN) throw new Error(failed);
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
          label={DEMO_LOGIN ? "Email or username" : "Email"}
          id="email"
          type={DEMO_LOGIN ? "text" : "email"}
          inputMode="email"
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
          placeholder="At least 6 characters"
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
