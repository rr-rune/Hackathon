/**
 * components/shared/page-header.tsx — the top of every full page:
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 * a typewritten eyebrow (where you are), a varsity-lettered title, and one plain sentence.
 * The title rises out of a mask on arrival (TextReveal); the sentence fades in after it.
 */
import type { ReactNode } from "react";
import { TextReveal } from "@/components/motion/text-reveal";

export function PageHeader({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-maroon">{eyebrow}</p>
        <h1 className="mt-1 font-display text-[2rem] leading-tight sm:text-[2.4rem]">
          <TextReveal lines={title} />
        </h1>
        {sub && (
          <p className="reveal-in mt-1 max-w-2xl text-[15px] text-muted" style={{ animationDelay: "120ms" }}>
            {sub}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}
