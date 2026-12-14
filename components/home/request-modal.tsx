"use client";

/**
 * components/home/request-modal.tsx — "Request 1-Cr Session" preview.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * Pick one of the peer's teach skills, see the credit cost, send the request.
 * Calls requestSession() in lib/api.ts, which blocks learners with 0 credits
 * (INSUFFICIENT_CREDITS, Section 3 rule 3). Credits only move later, after BOTH confirm.
 */
import { useState } from "react";
import { requestSession } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { firstName } from "./match-reason";

export function RequestModal({
  peer,
  me,
  suggested,
  onClose,
  onChanged,
}: {
  peer: StudentWithSkills | null;
  me: StudentWithSkills;
  suggested?: string; // pre-select the skill they teach that you want
  onClose: () => void;
  onChanged: () => void;
}) {
  // The parent remounts this modal (new `key`) for each peer, so these start fresh.
  const [skill, setSkill] = useState(
    peer && suggested && peer.teach.includes(suggested) ? suggested : peer?.teach[0] ?? "",
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!peer) return <Modal open={false} onClose={onClose} title="">{null}</Modal>;

  const isMe = peer.id === me.id;

  const send = async () => {
    setBusy(true);
    const res = await requestSession({ teacherId: peer.id, learnerId: me.id, skillName: skill });
    setBusy(false);
    setMsg({ ok: res.ok, text: res.ok ? `Request sent. ${firstName(peer.name)} needs to confirm, then you confirm. Your credit moves only after both.` : res.message });
    if (res.ok) onChanged();
  };

  return (
    <Modal open onClose={onClose} title={`Learn from ${firstName(peer.name)}`} description="Sessions cost 1 learning credit. Nothing moves until you both confirm.">
      {isMe ? (
        <p className="text-sm">That’s you! Pick someone else to learn from.</p>
      ) : (
        <>
          <label htmlFor="req-skill" className="text-sm font-semibold">
            What do you want to learn?
          </label>
          <select
            id="req-skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-line bg-card px-3 text-base"
          >
            {peer.teach.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-canvas p-3">
              <p className="text-muted">Cost</p>
              <p className="font-semibold">1 credit</p>
            </div>
            <div className="rounded-xl bg-gold-50 p-3 ring-1 ring-gold/40">
              <p className="text-muted">Your balance</p>
              <p className="font-semibold">{me.credits} credits</p>
            </div>
          </div>

          {msg ? (
            <p role="status" className={`mt-4 rounded-xl p-3 text-sm ${msg.ok ? "bg-teach-bg text-teach-fg" : "bg-maroon-50 text-maroon"}`}>
              {msg.text}
            </p>
          ) : (
            <Button className="mt-4 w-full" onClick={send} disabled={busy || !skill}>
              {busy ? "Sending…" : `Request ${skill} session`}
            </Button>
          )}
        </>
      )}
    </Modal>
  );
}
