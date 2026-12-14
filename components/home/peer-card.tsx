/**
 * components/home/peer-card.tsx — one scannable student card (LinkedIn/X feed feel).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Shows: name, program, credits, gold "why you match" banner (if any),
 * Can Teach / Want to Learn tags, and the two actions.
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
  onRequest,
  onView,
}: {
  peer: StudentWithSkills;
  match?: Match;
  active?: boolean;
  featured?: boolean; // the best match gets the filled maroon button; the rest are outlined
  onRequest: () => void;
  onView: () => void;
}) {
  const highlightTeach = match?.theyTeachYouWant ?? [];
  const highlightWant = match?.youTeachTheyWant ?? [];

  return (
    <article aria-labelledby={`peer-${peer.id}`} className="@container card-tactile rounded-2xl border border-line bg-card p-4">
      <div className="flex items-start gap-3">
        <Avatar name={peer.name} ring={active} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <h3 id={`peer-${peer.id}`} className="text-[1.05rem] font-bold">
              {peer.name}
            </h3>
            {active && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-teach-fg">
                <span className="inline-block size-2 rounded-full bg-teach-fg" aria-hidden="true" />
                On campus now
              </span>
            )}
          </div>
          <p className="text-sm text-muted">{programLine(peer)}</p>
        </div>
        <span className="tabular shrink-0 rounded-md bg-gold-50 px-2 py-1 font-mono text-[13px] font-bold text-ink ring-1 ring-gold/40">
          {peer.credits} cr
        </span>
      </div>

      {/* Why you match, written on a yellow-pad note */}
      {match && <MatchNote match={match} className="mt-3" />}

      <div className="mt-3 grid gap-2">
        <SkillRow label="Can teach" skills={peer.teach} type="teach" highlight={highlightTeach} />
        <SkillRow label="Want to learn" skills={peer.want} type="want" highlight={highlightWant} />
      </div>

      {/* Side by side when the card is wide enough, stacked when narrow (container query) */}
      <div className="mt-4 grid grid-cols-1 gap-2 @[19rem]:grid-cols-[1fr_auto]">
        <Button
          variant={featured ? "primary" : "outline"}
          onClick={onRequest}
          disabled={peer.teach.length === 0}
          aria-label={peer.teach.length ? `Request a 1-credit session with ${peer.name}` : undefined}
          className="whitespace-nowrap"
        >
          {peer.teach.length ? "Request session · 1 cr" : "Nothing to teach yet"}
        </Button>
        <Button variant="secondary" onClick={onView} aria-label={`View ${peer.name}'s profile`} className="whitespace-nowrap">
          View Profile
        </Button>
      </div>
    </article>
  );
}
