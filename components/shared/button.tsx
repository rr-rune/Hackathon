/**
 * components/shared/button.tsx — the three button styles used across PeerLink.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *   primary   = HAU Maroon fill (one main action per card)
 *   secondary = white with border
 *   outline   = maroon text + border on white (the same action repeated down a list, so
 *               a page of cards doesn't become a wall of maroon; the first one can stay primary)
 *   gold      = HAU Gold fill with dark ink text (credits / on the maroon hero)
 * All are at least 44px tall for thumbs (WCAG 2.5.8 target size).
 */
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "gold" | "ghost-light";

const styles: Record<Variant, string> = {
  primary: "bg-maroon text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-maroon-600",
  secondary: "border border-line bg-card text-ink hover:bg-canvas",
  outline: "border border-maroon/70 bg-card text-maroon hover:bg-maroon-50",
  gold: "bg-gold text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_0_#7a5410] hover:brightness-105",
  "ghost-light": "border border-white/40 bg-white/10 text-white hover:bg-white/20",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...props}
      className={`press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    />
  );
}
