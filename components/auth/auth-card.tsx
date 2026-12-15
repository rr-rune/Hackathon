"use client";

/**
 * components/auth/auth-card.tsx — shared frame + labelled fields for the Log in / Sign up pages.
 * Every input has a visible <label> (CLAUDE.md Section 7 design rules); focus rings come
 * from the global :focus-visible style in app/globals.css.
 *
 * Look: a centred frosted-glass card on a soft maroon glow (Apple-style onboarding).
 * Motion (components/motion/, all off for reduced motion):
 *   - the card shakes once when `shakeKey` changes (a failed attempt)
 *   - `success` swaps the emblem for a check that draws itself
 *   - password fields get a show/hide eye that crossfades (IconSwap)
 *   - text fields get a × that dissolves the text (ClearableInput)
 */
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { PeerLinkEmblem } from "@/components/shared/graphics";
import { ClearableInput } from "@/components/motion/clearable-input";
import { IconSwap } from "@/components/motion/icon-swap";
import { SuccessCheck } from "@/components/motion/success-check";
import { useShake } from "@/components/motion/use-shake";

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
  success = false,
  shakeKey = 0,
}: {
  title: string;
  subtitle: string;
  footer: { text: string; linkLabel: string; href: string };
  children: ReactNode;
  success?: boolean; // true → the drawn check replaces the emblem
  shakeKey?: number; // bump it after a failed attempt to shake the card once
}) {
  const [cardRef, shake] = useShake();
  useEffect(() => {
    if (shakeKey > 0) shake();
  }, [shakeKey, shake]);

  return (
    <main
      className="grid min-h-dvh place-items-center px-4 py-10"
      style={{ background: "radial-gradient(90% 60% at 50% -10%, rgb(122 18 43 / 0.16), transparent 70%), var(--color-canvas)" }}
    >
      <div ref={cardRef} className="glass reveal-in w-full max-w-[26rem] rounded-[1.75rem] p-7 shadow-lift sm:p-9">
        <div className="flex flex-col items-center text-center">
          {success ? <SuccessCheck size={52} className="text-maroon" /> : <PeerLinkEmblem size={52} />}
          <h1 className="mt-4 font-display text-[1.9rem] leading-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>
        </div>

        {!LOGIN_CONFIGURED && (
          <p role="alert" className="mt-6 rounded-xl border border-maroon/40 bg-maroon-50 p-3 text-sm text-ink">
            Login isn&apos;t set up on this server yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to the environment variables, then redeploy.
          </p>
        )}

        <div className="mt-7">{children}</div>

        <p className="mt-6 text-center text-sm text-muted">
          {footer.text}{" "}
          <Link href={footer.href} className="link-more font-semibold text-maroon">
            {footer.linkLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}

const fieldClass = (invalid: boolean) =>
  `min-h-12 w-full rounded-xl border bg-white px-3.5 text-base text-ink transition-colors ${
    invalid ? "border-maroon ring-2 ring-maroon/20" : "border-field"
  }`;

type FieldProps = { label: string; id: string; error?: string | null; invalid?: boolean; hint?: string } & InputHTMLAttributes<HTMLInputElement>;

/**
 * A label + input pair. 16px text so iOS Safari never zooms into the field.
 *   type="password" → adds a show/hide toggle
 *   onClear given   → adds a × that dissolves the text
 *   error           → crimson border + the message under the field (linked with aria-describedby)
 *   invalid         → crimson border only (the form-level message explains, e.g. wrong password)
 */
export function Field({ label, id, error, invalid = false, hint, onClear, ...input }: FieldProps & { onClear?: () => void }) {
  const [show, setShow] = useState(false);
  const isPassword = input.type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const common = {
    id,
    name: id,
    "aria-invalid": error || invalid ? true : undefined,
    "aria-describedby": describedBy,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {isPassword ? (
        <div className="relative">
          <input {...input} {...common} type={show ? "text" : "password"} className={`${fieldClass(!!error || invalid)} pr-12`} />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={show}
            className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-black/5"
          >
            <IconSwap on={show} onIcon={<EyeOff className="size-5" />} offIcon={<Eye className="size-5" />} />
          </button>
        </div>
      ) : onClear ? (
        <ClearableInput
          {...input}
          {...common}
          value={String(input.value ?? "")}
          onClear={onClear}
          clearLabel={`Clear ${label.toLowerCase()}`}
          className={fieldClass(!!error || invalid)}
        />
      ) : (
        <input {...input} {...common} className={fieldClass(!!error || invalid)} />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-maroon">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Error line read out by screen readers as soon as it appears. */
export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" className="min-h-5 text-sm font-semibold text-maroon empty:min-h-0">
      {message}
    </p>
  );
}
