/**
 * components/home/campus-pass-card.tsx — the HAU Maroon & Gold "Campus Pass" hero.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * Shows who you are (from the "I am:" picker), your credits, your skills,
 * and the two connect actions. "Enter Code" is always visible (NFC fallback rule).
 */
import { KeyRound, Nfc } from "lucide-react";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { initials } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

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
    <section id="pass" aria-labelledby="pass-title" className="bg-hau-pass relative overflow-hidden rounded-3xl p-5 text-white shadow-xl sm:p-6">
      {/* Decorative seal rings (pure CSS, hidden from screen readers) */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border-[18px] border-white/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-4 top-20 size-24 rounded-full border-4 border-gold/20" />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-200">HAU Campus Pass</p>
          <h1 id="pass-title" className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Hi, {me.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-white/90">
            {me.program} · Year {me.year_level}
          </p>
        </div>
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10 font-display text-xl font-semibold ring-1 ring-white/25" aria-hidden="true">
          {initials(me.name)}
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-3">
        <div className="flex items-baseline gap-2 rounded-2xl bg-gold px-4 py-2.5 text-ink shadow">
          <span className="font-display text-3xl font-bold leading-none">{me.credits}</span>
          <span className="text-sm font-bold">Learning Credits</span>
        </div>
        <p className="text-sm text-white/90">
          Your code: <span className="font-mono font-semibold text-gold-200">{me.nfc_code}</span>
        </p>
      </div>

      <dl className="relative mt-4 grid gap-1 text-sm">
        <div className="flex flex-wrap gap-x-2">
          <dt className="font-semibold text-gold-200">Can teach:</dt>
          <dd>{me.teach.join(", ") || "Add a skill to start earning"}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="font-semibold text-gold-200">Wants to learn:</dt>
          <dd>{me.want.join(", ") || "Nothing yet"}</dd>
        </div>
      </dl>

      <div className="relative mt-5 grid gap-2 sm:grid-cols-2">
        <Button variant="gold" onClick={onTap} className="min-h-12 text-base">
          <Nfc className="size-5" aria-hidden="true" />
          Tap / Scan Student ID
        </Button>
        <Button variant="ghost-light" onClick={onCode} className="min-h-12 text-base">
          <KeyRound className="size-5" aria-hidden="true" />
          Enter Code
        </Button>
      </div>
      <p className="relative mt-3 text-xs text-white/80">
        Nothing is shared until you tap. Each tap or code shows only name, program and skills.
      </p>
    </section>
  );
}
