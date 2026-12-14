/**
 * components/home/campus-pass-card.tsx — the HAU Maroon & Gold "Campus Pass" hero.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Designed like a physical student ID: guilloché security linework, a contactless
 * mark, the student's tap code in mono type, and a gold Learning Credits seal.
 * Shows who you are (from the "I am:" picker) and the two connect actions.
 * "Enter Code" is always visible (NFC fallback rule, CLAUDE.md Section 3 rule 1).
 */
import { KeyRound } from "lucide-react";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { ContactlessMark, CreditSeal, Guilloche, PeerLinkEmblem } from "@/components/shared/graphics";

export function CampusPassCard({
  me,
  onTap,
  onCode,
}: {
  me: StudentWithSkills;
  onTap: () => void;
  onCode: () => void;
}) {
  return (
    <section
      id="pass"
      aria-labelledby="pass-title"
      className="bg-hau-pass relative scroll-mt-24 overflow-hidden rounded-[28px] text-white"
      style={{ boxShadow: "var(--shadow-pass)" }}
    >
      {/* Security-print linework + inner hairline, purely decorative */}
      <Guilloche className="pointer-events-none absolute -right-28 -top-24 size-[420px] text-gold-200 opacity-[0.16]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] rounded-[23px] border border-white/10" />

      <div className="relative p-5 sm:p-7">
        {/* Issuer strip */}
        <div className="flex items-center gap-2.5">
          <PeerLinkEmblem size={28} />
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-gold-200">
            Campus Pass<span className="hidden sm:inline"> · HAU School of Computing</span>
          </p>
          <ContactlessMark className="ml-auto size-6 text-gold-200" />
        </div>

        {/* Holder + credits */}
        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-white/80">Pass holder</p>
            <h1 id="pass-title" className="font-display text-[2.5rem] font-bold leading-[0.95] tracking-[-0.03em] sm:text-5xl">
              {me.name}
            </h1>
            <p className="mt-2 text-sm text-white/90">
              {me.program} · Year {me.year_level}
            </p>
          </div>
          <div className="text-center">
            {/* New key when the number changes → the seal "stamps" again */}
            <div key={`${me.id}-${me.credits}`} className="seal-pop">
              <CreditSeal credits={me.credits} size={96} />
            </div>
            <p className="sr-only">{me.credits} learning credits</p>
          </div>
        </div>

        {/* Data row, like the bottom of an ID card */}
        <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-white/15 pt-4 text-sm sm:grid-cols-[auto_1fr_1fr] sm:gap-6">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-200">Tap code</dt>
            <dd className="mt-0.5 font-mono text-base font-bold tracking-wider">{me.nfc_code}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-200">Can teach</dt>
            <dd className="mt-0.5">{me.teach.join(", ") || "Add a skill to start earning"}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-200">Want to learn</dt>
            <dd className="mt-0.5">{me.want.join(", ") || "Nothing yet"}</dd>
          </div>
        </dl>

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Button variant="gold" onClick={onTap} className="min-h-12 text-base">
            <ContactlessMark className="size-5" />
            Tap / Scan Student ID
          </Button>
          <Button variant="ghost-light" onClick={onCode} className="min-h-12 text-base">
            <KeyRound className="size-5" aria-hidden="true" />
            Enter Code
          </Button>
        </div>
        <p className="mt-3 text-xs text-white/80">Nothing is shared until you tap. A tap shares only your name, program and skills.</p>
      </div>
    </section>
  );
}
