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
import { SkillRow } from "@/components/shared/skill-tag";
import { matchReason } from "./match-reason";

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
    <Modal open onClose={onClose} title={peer.name} description={`${peer.program} · Year ${peer.year_level}`}>
      <div className="flex items-center gap-3">
        <Avatar name={peer.name} size="lg" />
        <p className="text-sm">{peer.bio}</p>
      </div>
      {match && match.score > 0 && <p className="mt-4 rounded-xl bg-gold-50 p-3 text-sm ring-1 ring-gold/40">{matchReason(match)}</p>}
      <div className="mt-4 grid gap-2">
        <SkillRow label="Can teach" skills={peer.teach} type="teach" />
        <SkillRow label="Wants to learn" skills={peer.want} type="want" />
      </div>
      <p className="mt-4 text-sm">
        <span className="font-semibold">Interests:</span> {peer.interests.join(", ")}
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
