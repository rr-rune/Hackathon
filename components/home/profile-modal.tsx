"use client";

/**
 * components/home/profile-modal.tsx — "View profile" opens a hero profile card.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Maroon hero with the avatar, name, program and credits, then (in order of
 * usefulness) why you match, what they teach / want, interests, bio, and the
 * one main action: request a session.
 */
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { initials } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { Modal } from "@/components/shared/modal";
import { programLine } from "@/components/shared/student-line";
import { SkillRow } from "@/components/shared/skill-tag";
import { MatchNote } from "@/components/shared/match-note";
import { formatSkill } from "@/components/shared/format";

export function ProfileModal({
  peer,
  match,
  onClose,
  onRequest,
}: {
  peer: StudentWithSkills | null;
  match?: Match;
  onClose: () => void;
  onRequest: () => void;
}) {
  if (!peer) return <Modal open={false} onClose={onClose} title="">{null}</Modal>;
  const canTeach = peer.teach.length > 0;

  return (
    <Modal open bare onClose={onClose} title={peer.name} description={programLine(peer)}>
      {/* Hero */}
      <div className="bg-hau-pass rounded-t-3xl px-5 pb-5 pt-8 text-white sm:px-6">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/10 font-display text-3xl text-gold-200 ring-1 ring-gold/50"
          >
            {initials(peer.name)}
          </span>
          <div className="min-w-0 pr-10">
            <p className="truncate font-display text-[1.6rem] leading-tight">{peer.name}</p>
            <p className="mt-0.5 text-sm text-white/85">{programLine(peer)}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="tabular rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">{peer.credits} credits</span>
          {match && match.score > 0 && (
            <span className="tabular rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">{match.score} match pts</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="grid gap-4 p-5 sm:p-6">
        {match && <MatchNote match={match} />}

        <div className="grid gap-2">
          <SkillRow label="Teaches" skills={peer.teach} type="teach" highlight={match?.theyTeachYouWant ?? []} />
          <SkillRow label="Wants" skills={peer.want} type="want" highlight={match?.youTeachTheyWant ?? []} />
        </div>

        {peer.interests.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 w-16 shrink-0 text-xs font-semibold text-muted">Interests</span>
            {peer.interests.map((i) => (
              <span key={i} className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line">
                {formatSkill(i)}
              </span>
            ))}
          </div>
        )}

        {peer.bio && <p className="text-[15px] leading-relaxed">{peer.bio}</p>}

        <Button className="min-h-12 w-full text-base" onClick={onRequest} disabled={!canTeach}>
          {canTeach ? "Request a session · 1 credit" : "Nothing to teach yet"}
        </Button>
      </div>
    </Modal>
  );
}
