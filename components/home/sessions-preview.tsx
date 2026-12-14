"use client";

/**
 * components/home/sessions-preview.tsx — Sessions + Scheduling preview.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *   1. Your sessions: status, who still needs to confirm, and a Confirm button.
 *      confirmSession() moves credits only when BOTH sides confirm (Section 3 rule 2).
 *   2. Suggested meetup slots with "Propose Time & Spot" (preview only, no API yet).
 */
import { CalendarClock, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { confirmSession, type Session } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { Modal } from "@/components/shared/modal";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { firstName } from "./match-reason";
import { SectionHeading } from "@/components/shared/section-heading";

type Slot = { id: string; place: string; when: string };

const statusLabel: Record<Session["status"], string> = {
  requested: "Requested",
  teacher_confirmed: "Teacher confirmed",
  learner_confirmed: "Learner confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function SessionsPreview({
  me,
  people,
  state,
  slots,
  onChanged,
}: {
  me: StudentWithSkills;
  people: StudentWithSkills[];
  state: { status: "loading" | "error" | "success"; data?: { sessions: Session[] }; error?: string; reload: () => void };
  slots: Slot[];
  onChanged: () => void;
}) {
  const [proposeOpen, setProposeOpen] = useState(false);
  const [slotId, setSlotId] = useState(slots[0]?.id ?? "");
  const [proposed, setProposed] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const name = (id: string) => firstName(people.find((p) => p.id === id)?.name ?? "Someone");

  /** Plain-English "who still needs to confirm" line. */
  const waitingOn = (s: Session) => {
    if (s.status === "completed") return "Done. Credits moved.";
    if (s.status === "cancelled") return "This session was cancelled.";
    const missing = [!s.teacher_confirmed_at && s.teacher_id, !s.learner_confirmed_at && s.learner_id].filter(Boolean) as string[];
    return `Waiting for ${missing.map((id) => (id === me.id ? "you" : name(id))).join(" and ")}`;
  };

  const canConfirm = (s: Session) =>
    (s.status !== "completed" && s.status !== "cancelled") &&
    ((s.teacher_id === me.id && !s.teacher_confirmed_at) || (s.learner_id === me.id && !s.learner_confirmed_at));

  const confirm = async (s: Session) => {
    const res = await confirmSession(s.id, { byStudentId: me.id });
    setNotice(res.ok ? (res.data?.creditsMoved ? "Session completed. Credits moved: teacher +1, learner −1." : "Confirmed. Credits move once the other side confirms.") : res.message);
    onChanged();
  };

  return (
    <section id="sessions" aria-labelledby="sessions-title" className="card-tactile scroll-mt-24 rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="sessions-title" title="Sessions" sub="Credits move only after both of you confirm." />

      {notice && (
        <p role="status" className="mb-3 rounded-xl bg-teach-bg p-3 text-sm text-teach-fg">
          {notice}
        </p>
      )}

      {state.status === "loading" && <SkeletonCards count={1} label="Loading your sessions" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (state.data!.sessions.length === 0 ? (
          <EmptyState title="No sessions yet" body="Request a session from a match and it will show up here." />
        ) : (
          <ul className="grid grid-cols-1 gap-2">
            {state.data!.sessions.map((s) => {
              const teaching = s.teacher_id === me.id;
              return (
                <li key={s.id} className="rounded-2xl border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{s.skill_name}</p>
                      <p className="text-sm text-muted">
                        {teaching ? `You teach ${name(s.learner_id)}` : `${name(s.teacher_id)} teaches you`}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${s.status === "completed" ? "bg-teach-bg text-teach-fg" : "bg-amber-chip text-ink"}`}>
                      {statusLabel[s.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{waitingOn(s)}</p>
                  {canConfirm(s) && (
                    <Button className="mt-2 w-full" onClick={() => confirm(s)}>
                      Confirm session happened
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        ))}

      <h3 className="mt-5 font-mono text-[12px] font-bold uppercase tracking-[0.1em] text-muted">Suggested meetup spots</h3>
      <ul className="mt-2 grid grid-cols-1 gap-2">
        {slots.map((slot) => (
          <li key={slot.id} className="flex items-center gap-3 rounded-2xl bg-canvas px-3 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-maroon shadow-[0_1px_0_#e5e2dc]" aria-hidden="true">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{slot.place}</span>
              <span className="flex items-center gap-1 text-sm text-muted">
                <Clock className="size-3.5" aria-hidden="true" /> {slot.when}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="mt-3 w-full" onClick={() => { setProposed(null); setProposeOpen(true); }}>
        <CalendarClock className="size-5" aria-hidden="true" /> Propose Time &amp; Spot
      </Button>

      <Modal open={proposeOpen} onClose={() => setProposeOpen(false)} title="Propose a time and spot" description="Preview. Scheduling is saved in a later step.">
        <fieldset>
          <legend className="text-sm font-semibold">Pick a slot</legend>
          <div className="mt-2 grid gap-2">
            {slots.map((slot) => (
              <label key={slot.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${slotId === slot.id ? "border-maroon bg-maroon-50" : "border-line"}`}>
                <input type="radio" name="slot" value={slot.id} checked={slotId === slot.id} onChange={() => setSlotId(slot.id)} className="size-4 accent-maroon" />
                <span>
                  <span className="font-semibold">{slot.place}</span> · {slot.when}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {proposed ? (
          <p role="status" className="mt-4 rounded-xl bg-teach-bg p-3 text-sm text-teach-fg">{proposed}</p>
        ) : (
          <Button
            className="mt-4 w-full"
            onClick={() => {
              // TODO(frontend+backend): save scheduled_at/location on the session (no endpoint in Section 6 yet).
              const s = slots.find((x) => x.id === slotId);
              setProposed(`Preview: you'd propose ${s?.place}, ${s?.when}. Saving comes in the Sessions step.`);
            }}
          >
            Send proposal
          </Button>
        )}
      </Modal>
    </section>
  );
}
