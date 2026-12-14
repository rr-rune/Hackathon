/**
 * components/home/tap-connect-preview.tsx — explains Tap-to-Connect at a glance:
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * two mini ID cards meeting, and the overlap they unlock instantly.
 * Uses the current student's best real match from the mock API.
 */
import { ArrowLeftRight, Nfc } from "lucide-react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SkillTag } from "@/components/ui/skill-tag";
import { firstName, matchReason } from "./match-reason";
import { SectionHeading } from "./section-heading";

function MiniId({ name, program, code }: { name: string; program: string; code: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl border border-line bg-canvas p-3 text-center">
      <Avatar name={name} />
      <p className="truncate text-sm font-semibold">{firstName(name)}</p>
      <p className="w-full truncate text-xs text-muted">{program.replace("BS ", "")}</p>
      <p className="font-mono text-[11px] text-muted">{code}</p>
    </div>
  );
}

export function TapConnectPreview({ me, top, onTry }: { me: StudentWithSkills; top?: Match; onTry: () => void }) {
  return (
    <section aria-labelledby="tap-title" className="rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="tap-title" title="Tap to connect" sub="Two IDs touch. Both profiles swap. Overlap shows instantly." />

      <div className="flex items-center gap-2">
        <MiniId name={me.name} program={me.program} code={me.nfc_code} />
        <div className="flex flex-col items-center gap-1 text-maroon" aria-hidden="true">
          <Nfc className="size-5" />
          <ArrowLeftRight className="size-5" />
        </div>
        {top ? (
          <MiniId name={top.student.name} program={top.student.program} code={top.student.nfc_code} />
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-line p-3 text-center text-xs text-muted">
            Your next connection
          </div>
        )}
      </div>

      {top ? (
        <div className="mt-3 rounded-xl bg-gold-50 p-3 ring-1 ring-gold/40">
          <p className="text-sm font-semibold">Preview: you tap {firstName(top.student.name)}</p>
          <p className="mt-0.5 text-sm">{matchReason(top)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {top.theyTeachYouWant.map((s) => (
              <SkillTag key={`t-${s}`} name={`Learn ${s}`} type="want" />
            ))}
            {top.youTeachTheyWant.map((s) => (
              <SkillTag key={`y-${s}`} name={`Teach ${s}`} type="teach" />
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">Add a skill you want to learn and your best overlap will show here.</p>
      )}

      <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-muted">
        <li className="rounded-xl bg-canvas p-2"><span className="block text-maroon">1</span>Tap IDs</li>
        <li className="rounded-xl bg-canvas p-2"><span className="block text-maroon">2</span>See overlap</li>
        <li className="rounded-xl bg-canvas p-2"><span className="block text-maroon">3</span>Book a session</li>
      </ol>

      <Button className="mt-4 w-full" onClick={onTry}>
        Try a tap now
      </Button>
    </section>
  );
}
