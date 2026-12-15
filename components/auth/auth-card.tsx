/**
 * components/auth/auth-card.tsx — shared frame + labelled field for the Log in / Sign up pages.
 * Every input has a visible <label> (CLAUDE.md Section 7 design rules); focus rings come
 * from the global :focus-visible style in app/globals.css.
 */
import Link from "next/link";
import type { InputHTMLAttributes, ReactNode } from "react";
import { PeerLinkEmblem } from "@/components/shared/graphics";

/** Both public Supabase keys were present at build time (NEXT_PUBLIC_* are baked into the page). */
const LOGIN_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * Where to go after logging in: the page the middleware sent you away from (?next=/tap),
 * or home. Only same-site paths ("/x", never "//evil.com"), so the link can't redirect elsewhere.
 */
export function nextPath(fallback = "/"): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export function AuthCard({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  footer: { text: string; linkLabel: string; href: string };
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-5 py-10">
      <div className="flex items-center gap-2">
        <PeerLinkEmblem size={34} />
        <span className="font-display text-[1.6rem] text-ink">
          Peer<span className="text-maroon">Link</span>
        </span>
      </div>
      <div>
        <h1 className="font-display text-2xl text-ink">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {!LOGIN_CONFIGURED && (
        <p role="alert" className="rounded-xl border border-maroon/40 bg-maroon-50 p-3 text-sm text-ink">
          Login isn&apos;t set up on this server yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to the environment variables, then redeploy.
        </p>
      )}
      {children}
      <p className="text-sm text-muted">
        {footer.text}{" "}
        <Link href={footer.href} className="font-semibold text-maroon underline underline-offset-2">
          {footer.linkLabel}
        </Link>
      </p>
    </main>
  );
}

/** A label + input pair. 16px text so iOS Safari never zooms into the field. */
export function Field({ label, id, ...input }: { label: string; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        name={id}
        {...input}
        className="min-h-11 rounded-xl border border-field bg-card px-3 py-2 text-base text-ink"
      />
    </div>
  );
}

/** Error line read out by screen readers as soon as it appears. */
export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" className="min-h-5 text-sm font-semibold text-maroon">
      {message}
    </p>
  );
}
