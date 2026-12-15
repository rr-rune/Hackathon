/**
 * components/home/peer-card.tsx — one scannable student card.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Kept deliberately quiet: name + program, an optional rank/score badge, one line
 * on why you match, the two skill rows, and two buttons. Everything else
 * (bio, interests, credits) lives in the View Profile card.
 */
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { programLine } from "@/components/shared/student-line";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { SkillRow } from "@/components/shared/skill-tag";
import { MatchNote } from "@/components/shared/match-note";

export function PeerCard({
  peer,
  match,
  active = false,
  featured = false,
  rank,
  onRequest,
  onView,
}: {
  peer: StudentWithSkills;
  match?: Match;
  active?: boolean;
  featured?: boolean; // the best match gets the filled maroon button; the rest are outlined
  rank?: number; // shown on the Matches page ("#1")
  onRequest: () => void;
  onView: () => void;
}) {
  const highlightTeach = match?.theyTeachYouWant ?? [];
  const highlightWant = match?.youTeachTheyWant ?? [];
  const canTeach = peer.teach.length > 0;

  return (
    <article aria-labelledby={`peer-${peer.id}`} className="@container card-tactile card-lift flex w-full flex-col rounded-2xl border border-line bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar name={peer.name} ring={active} />
        <div className="min-w-0 flex-1">
          <h3 id={`peer-${peer.id}`} className="truncate text-[1.05rem] font-bold">
            {peer.name}
          </h3>
          <p className="truncate text-sm text-muted">
            {programLine(peer)}
            {active && <span className="sr-only">, on campus now</span>}
          </p>
        </div>
        {match && match.score > 0 && (
          <span className="tabular shrink-0 rounded-lg bg-maroon-50 px-2 py-1 text-xs font-bold text-maroon">
            {rank ? `#${rank} · ` : ""}
            {match.score} pts
          </span>
        )}
      </div>

      {match && <MatchNote match={match} className="mt-3" />}

      <div className="mt-3 grid gap-2">
        <SkillRow label="Teaches" skills={peer.teach} type="teach" highlight={highlightTeach} />
        <SkillRow label="Wants" skills={peer.want} type="want" highlight={highlightWant} />
      </div>

      {/* Side by side when the card is wide enough, stacked when narrow (container query) */}
      <div className="mt-auto grid grid-cols-1 gap-2 pt-4 @[20rem]:grid-cols-2">
        <Button
          variant={featured ? "primary" : "outline"}
          onClick={onRequest}
          disabled={!canTeach}
          className="whitespace-nowrap"
          aria-label={canTeach ? `Request a 1-credit session with ${peer.name}` : undefined}
        >
          {canTeach ? "Request session" : "Nothing to teach yet"}
        </Button>
        <Button variant="secondary" onClick={onView} className="whitespace-nowrap" aria-label={`View ${peer.name}'s profile`}>
          View profile
        </Button>
      </div>
    </article>
  );
}
