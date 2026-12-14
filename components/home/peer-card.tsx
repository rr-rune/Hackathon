/**
 * components/home/peer-card.tsx — one scannable student card (LinkedIn/X feed feel).
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * Shows: name, program, credits, gold "why you match" banner (if any),
 * Can Teach / Want to Learn tags, and the two actions.
 */
import { Sparkles } from "lucide-react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SkillRow } from "@/components/ui/skill-tag";
import { isSwap, matchReason } from "./match-reason";

export function PeerCard({
  peer,
  match,
  active = false,
  onRequest,
  onView,
}: {
  peer: StudentWithSkills;
  match?: Match;
  active?: boolean;
  onRequest: () => void;
  onView: () => void;
}) {
  const highlightTeach = match?.theyTeachYouWant ?? [];
  const highlightWant = match?.youTeachTheyWant ?? [];

  return (
    <article aria-labelledby={`peer-${peer.id}`} className="rounded-2xl border border-line bg-card p-4 shadow-[0_1px_0_rgba(17,24,39,0.04)]">
      <div className="flex items-start gap-3">
        <Avatar name={peer.name} ring={active} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <h3 id={`peer-${peer.id}`} className="font-semibold">
              {peer.name}
            </h3>
            {active && <span className="text-xs font-semibold text-teach-fg">● On campus now</span>}
          </div>
          <p className="truncate text-sm text-muted">
            {peer.program} · Year {peer.year_level}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-bold text-ink ring-1 ring-gold/40">
          {peer.credits} cr
        </span>
      </div>

      {match && match.score > 0 && (
        <p className="mt-3 flex gap-2 rounded-xl bg-gold-50 p-3 text-sm text-ink ring-1 ring-gold/40">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-gold-800" aria-hidden="true" />
          <span>
            {isSwap(match) && <strong className="font-semibold">Perfect swap. </strong>}
            {matchReason(match)}
          </span>
        </p>
      )}

      <div className="mt-3 grid gap-2">
        <SkillRow label="Can teach" skills={peer.teach} type="teach" highlight={highlightTeach} />
        <SkillRow label="Wants to learn" skills={peer.want} type="want" highlight={highlightWant} />
      </div>

      <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-2">
        <Button onClick={onRequest} disabled={peer.teach.length === 0} aria-label={`Request a 1-credit session with ${peer.name}`}>
          Request 1-Cr Session
        </Button>
        <Button variant="secondary" onClick={onView} aria-label={`View ${peer.name}'s profile`}>
          View Profile
        </Button>
      </div>
    </article>
  );
}
