"use client";

/**
 * components/sessions/session-slip.tsx — one session, drawn as a registrar slip.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Two-sided confirmation (CLAUDE.md Section 3 rule 2) made visible:
 *   - a signature box for the teacher and one for the learner; each gets a small
 *     ink check when that person confirms
 *   - a rubber stamp over the slip: "WAITING FOR ANA" until both have confirmed,
 *     then "VERIFIED & COMPLETED" (peer sessions are free since Dec 15: no credits move)
 *   - one primary button, "Confirm session happened", only for whoever still has to sign
 *   - when the second signature lands (credits move), a short confetti burst
 *
 * Also exports the small helpers the Sessions page and the homepage preview share.
 */
import { useRef, useState } from "react";
import { confirmSession, type Session } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { ConfirmStamp } from "@/components/shared/graphics";
import { firstName } from "@/components/home/match-reason";
import { confettiBurst } from "@/components/motion/confetti";
import { DrawnTick } from "@/components/motion/success-check";
import { TextSwap } from "@/components/motion/text-swap";

/** Newest first, so the slip you just requested is on top. */
export const newestFirst = (a: Session, b: Session) => b.created_at.localeCompare(a.created_at);

export const isOpen = (s: Session) => s.status !== "completed" && s.status !== "cancelled";

/** True when *I* still have to confirm this session. */
export const needsMe = (s: Session, myId: string) =>
  isOpen(s) && ((s.teacher_id === myId && !s.teacher_confirmed_at) || (s.learner_id === myId && !s.learner_confirmed_at));

/** Ids of the people who still have to confirm. */
const missing = (s: Session) =>
  [!s.teacher_confirmed_at && s.teacher_id, !s.learner_confirmed_at && s.learner_id].filter(Boolean) as string[];

/** Confirm and describe what happened in one sentence. */
export async function confirmAndDescribe(s: Session, myId: string) {
  const res = await confirmSession(s.id, { byStudentId: myId });
  if (!res.ok) return { ok: false, completed: false, text: res.message };
  return {
    ok: true,
    completed: res.data?.session.status === "completed",
    text:
      res.data?.session.status === "completed"
        ? `Verified. ${s.skill_name} session completed. Peer sessions are free, so no credits moved.`
        : "Signed. Waiting for the other side to confirm.",
  };
}

function SignatureBox({ role, name, signed }: { role: string; name: string; signed: boolean }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-canvas/60 px-2.5 pb-2 pt-1.5">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{role}</p>
      <div className="mt-1 flex min-h-7 items-end justify-between gap-2 border-b border-dashed border-field">
        <span className="truncate text-[15px] font-semibold">{name}</span>
        {signed ? (
          <span className="mb-0.5 inline-flex shrink-0 items-center gap-1 font-mono text-[12px] font-bold text-teach-fg">
            <DrawnTick className="size-4" /> Signed
          </span>
        ) : (
          <span className="mb-0.5 shrink-0 font-mono text-[12px] text-muted">Not yet</span>
        )}
      </div>
    </div>
  );
}

export function SessionSlip({
  session: s,
  me,
  people,
  onConfirmed,
}: {
  session: Session;
  me: StudentWithSkills;
  people: StudentWithSkills[];
  onConfirmed: (text: string, ok: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const nameOf = (id: string) => (id === me.id ? "You" : firstName(people.find((p) => p.id === id)?.name ?? "Classmate"));
  const teaching = s.teacher_id === me.id;
  const waiting = missing(s);
  const waitingLine =
    s.status === "completed"
      ? "Both signed. Session completed."
      : s.status === "cancelled"
        ? "Cancelled. Kept on record."
        : `Waiting for ${waiting.map((id) => (id === me.id ? "you" : nameOf(id))).join(" and ")}`;
  const stampState = s.status === "completed" ? "verified" : s.status === "cancelled" ? "cancelled" : "waiting";
  // The stamp names who we're waiting on; if it's both, name the other person.
  const stampName = waiting.length === 1 ? (waiting[0] === me.id ? firstName(me.name) : nameOf(waiting[0])) : "BOTH";

  const confirm = async () => {
    setBusy(true);
    const r = await confirmAndDescribe(s, me.id);
    // On success keep the button disabled: the refreshed slip will hide it.
    // (Re-enabling it here would let a double tap send a second confirm.)
    if (!r.ok) setBusy(false);
    // Milestone: both sides signed and credits moved → a short confetti burst from the button.
    if (r.completed) {
      const box = button.current?.getBoundingClientRect();
      confettiBurst(box ? { x: box.left + box.width / 2, y: box.top } : undefined);
    }
    onConfirmed(r.text, r.ok);
  };

  return (
    <article aria-label={`${s.skill_name} session`} className="card-tactile relative overflow-hidden rounded-2xl border border-line bg-card p-4">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        Session slip · No. {s.id.slice(-4).toUpperCase()}
      </p>
      <div className="mt-1 min-h-14 pr-32 sm:pr-40">
        <h3 className="font-display text-[1.3rem] leading-tight">{s.skill_name}</h3>
        <p className="text-sm text-muted">{teaching ? `You teach ${nameOf(s.learner_id)}` : `${nameOf(s.teacher_id)} teaches you`} · free</p>
      </div>

      {/* The stamp, pressed a little crooked over the corner. Re-stamps when the status changes. */}
      <div key={stampState + stampName} className="seal-pop pointer-events-none absolute right-3 top-9 w-32 -rotate-6 sm:w-36">
        <ConfirmStamp state={stampState} waitingFor={stampName} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <SignatureBox role="Teacher" name={nameOf(s.teacher_id)} signed={!!s.teacher_confirmed_at} />
        <SignatureBox role="Learner" name={nameOf(s.learner_id)} signed={!!s.learner_confirmed_at} />
      </div>

      <p className="mt-2.5 text-[15px] font-semibold">{waitingLine}</p>
      {needsMe(s, me.id) && (
        <Button ref={button} className="mt-3 w-full" onClick={confirm} disabled={busy}>
          <TextSwap text={busy ? "Signing…" : "Confirm session happened"} />
        </Button>
      )}
    </article>
  );
}
