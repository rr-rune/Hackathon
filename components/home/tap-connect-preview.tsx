"use client";

/**
 * components/home/tap-connect-preview.tsx — small, static Tap-to-Connect preview on Home.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Shows your ID next to your best match's ID and what you'd swap, then one button
 * to the real Tap / Connect screen. No animation.
 */
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { ContactlessMark } from "@/components/shared/graphics";
import { MiniPass } from "@/components/shared/mini-pass";
import { SectionHeading } from "@/components/shared/section-heading";
import { SkillTag } from "@/components/shared/skill-tag";

export function TapConnectPreview({ me, top, onTry }: { me: StudentWithSkills; top?: Match; onTry: () => void }) {
  const hasOverlap = top && (top.theyTeachYouWant.length > 0 || top.youTeachTheyWant.length > 0);

  return (
    <section aria-labelledby="tap-title" className="card-tactile rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="tap-title" title="Tap to connect" />

      {top ? (
        <div className="rounded-2xl bg-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <MiniPass name={me.name} program={me.program} code={me.nfc_code} />
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold text-ink" aria-hidden="true">
              <ContactlessMark className="size-4" />
            </span>
            <MiniPass name={top.student.name} program={top.student.program} code={top.student.nfc_code} />
          </div>
          {hasOverlap && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {top.theyTeachYouWant.map((s) => (
                <SkillTag key={`t-${s}`} name={s} type="want" />
              ))}
              {top.youTeachTheyWant.map((s) => (
                <SkillTag key={`y-${s}`} name={s} type="teach" />
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">Add a skill you want to learn and your best match shows here.</p>
      )}

      <Button variant="outline" className="mt-4 w-full" onClick={onTry}>
        Try a real tap
      </Button>
    </section>
  );
}
