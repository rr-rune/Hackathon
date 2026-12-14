"use client";

/**
 * components/home/tap-connect-preview.tsx — interactive Tap-to-Connect explainer.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Two mini ID cards slide together, the contactless waves pulse, and the overlap
 * (what each can teach the other) appears. "Play the handshake" replays the
 * animation by remounting the stage with a new `key`. Animations live in
 * app/globals.css (.hs-*) and are switched off for reduced-motion users.
 * Uses the current student's best real match from the mock API.
 */
import { Play } from "lucide-react";
import { useState } from "react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { ContactlessMark, Guilloche } from "@/components/shared/graphics";
import { SectionHeading } from "@/components/shared/section-heading";
import { SkillTag } from "@/components/shared/skill-tag";
import { firstName, matchReason } from "./match-reason";

function MiniPass({ name, program, code, side }: { name: string; program: string; code: string; side: "left" | "right" }) {
  return (
    <div className={`hs-${side} bg-hau-pass relative w-[46%] overflow-hidden rounded-2xl p-3 text-white shadow-lg`}>
      <Guilloche className="pointer-events-none absolute -right-10 -top-10 size-32 text-gold-200 opacity-20" />
      <p className="relative text-[10px] font-bold uppercase tracking-[0.18em] text-gold-200">HAU Pass</p>
      <p className="relative mt-3 truncate font-display text-lg font-bold leading-tight">{firstName(name)}</p>
      <p className="relative truncate text-[11px] text-white/85">{program.replace("BS ", "")}</p>
      <p className="relative mt-2 font-mono text-[11px] font-bold tracking-wider text-gold-200">{code}</p>
    </div>
  );
}

export function TapConnectPreview({ me, top, onTry }: { me: StudentWithSkills; top?: Match; onTry: () => void }) {
  const [run, setRun] = useState(0); // bump to replay the animation

  return (
    <section aria-labelledby="tap-title" className="card-tactile rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="tap-title" title="Tap to connect" sub="Two IDs touch. Profiles swap. Overlap shows instantly." />

      {top ? (
        <>
          <div key={run} className={`${run > 0 ? "hs-play" : ""} rounded-2xl bg-canvas p-4`}>
            <div className="relative flex items-center justify-between">
              <MiniPass side="left" name={me.name} program={me.program} code={me.nfc_code} />
              <span className="hs-wave absolute left-1/2 top-1/2 z-10 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink shadow-md">
                <ContactlessMark className="size-5" />
              </span>
              <MiniPass side="right" name={top.student.name} program={top.student.program} code={top.student.nfc_code} />
            </div>

            <div className="hs-reveal mt-4" aria-live="polite">
              <p className="text-sm font-semibold">Overlap with {firstName(top.student.name)}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {top.theyTeachYouWant.map((s) => (
                  <SkillTag key={`t-${s}`} name={`You learn ${s}`} type="want" />
                ))}
                {top.youTeachTheyWant.map((s) => (
                  <SkillTag key={`y-${s}`} name={`You teach ${s}`} type="teach" />
                ))}
                {top.sharedInterests.map((s) => (
                  <span key={`i-${s}`} className="rounded-full bg-amber-chip px-2.5 py-1 text-xs font-semibold text-ink">
                    Both like {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm">{matchReason(top)}</p>
          <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
            <Button variant="secondary" onClick={() => setRun((r) => r + 1)} aria-label="Play the tap handshake animation">
              <Play className="size-4" aria-hidden="true" /> Play
            </Button>
            <Button onClick={onTry}>Try a real tap</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">Add a skill you want to learn and your best overlap will show here.</p>
          <Button className="mt-4 w-full" onClick={onTry}>
            Try a real tap
          </Button>
        </>
      )}
    </section>
  );
}
