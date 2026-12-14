"use client";

/**
 * components/home/profile-modal.tsx — "View Profile" preview: bio, interests, skills, credits, match reason.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 */
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { Modal } from "@/components/shared/modal";
import { programLine } from "@/components/shared/student-line";
import { SkillRow } from "@/components/shared/skill-tag";
import { MatchNote } from "@/components/shared/match-note";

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
  return (
    <Modal open onClose={onClose} title={peer.name} description={programLine(peer)}>
      <div className="flex items-center gap-3">
        <Avatar name={peer.name} size="lg" />
        <p className="text-sm">{peer.bio || "No bio yet."}</p>
      </div>
      {match && <MatchNote match={match} className="mt-5" />}
      <div className="mt-4 grid gap-2">
        <SkillRow label="Can teach" skills={peer.teach} type="teach" />
        <SkillRow label="Want to learn" skills={peer.want} type="want" />
      </div>
      <p className="mt-4 text-sm">
        <span className="font-semibold">Interests:</span> {peer.interests.join(", ") || "None listed"}
      </p>
      <p className="mt-1 text-sm">
        <span className="font-semibold">Credits:</span> {peer.credits}
      </p>
      <Button className="mt-5 w-full" onClick={onRequest} disabled={peer.teach.length === 0}>
        Request 1-Cr Session
      </Button>
    </Modal>
  );
}
