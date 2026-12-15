"use client";

/**
 * components/home/sessions-panel.tsx — your sessions as a short list in the right rail.
 * OWNER: Front end · Dec 15 (dashboard layout)
 *
 * One row per session: skill, who with, and who still has to confirm. If it's you,
 * the row has a Confirm button. Credits move only when BOTH sides confirm
 * (CLAUDE.md Section 3 rule 2); the full slips with signatures are on /sessions.
 * When a day is picked on the calendar, only that day's sessions are listed.
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Session } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { confirmAndDescribe, isOpen, needsMe, newestFirst } from "@/components/sessions/session-slip";
import { firstName } from "./match-reason";
import { sessionDay } from "./calendar-panel";

const SHOW = 4;

export function SessionsPanel({
  me,
  people,
  state,
  day,
  onClearDay,
  onChanged,
}: {
  me: StudentWithSkills;
  people: StudentWithSkills[];
  state: { status: "loading" | "error" | "success"; data?: { sessions: Session[] }; error?: string; reload: () => void };
  day: string | null; // "2026-12-15" from the calendar, or null for all
  onClearDay: () => void;
  onChanged: () => void;
}) {
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const all = state.data?.sessions ?? [];
  // Needs me → still open → done; newest first inside each group.
  const rank = (s: Session) => (needsMe(s, me.id) ? 0 : isOpen(s) ? 1 : 2);
  const list = all.filter((s) => !day || sessionDay(s) === day).sort((a, b) => rank(a) - rank(b) || newestFirst(a, b));
  const shown = list.slice(0, SHOW);

  const nameOf = (id: string) => (id === me.id ? "you" : firstName(people.find((p) => p.id === id)?.name ?? "Classmate"));
  const statusLine = (s: Session) => {
    if (s.status === "completed") return "Completed · credits moved";
    if (s.status === "cancelled") return "Cancelled";
    const waiting = [!s.teacher_confirmed_at && s.teacher_id, !s.learner_confirmed_at && s.learner_id].filter(Boolean) as string[];
    return `Waiting for ${waiting.map(nameOf).join(" and ")}`;
  };

  const confirm = async (s: Session) => {
    setBusyId(s.id);
    const r = await confirmAndDescribe(s, me.id);
    // On success keep the button disabled until the refreshed list hides it (no double confirm).
    if (!r.ok) setBusyId(null);
    setNotice({ ok: r.ok, text: r.text });
    if (r.ok) onChanged();
  };

  const dayLabel = day ? new Date(`${day}T00:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric" }) : "";

  return (
    <section aria-labelledby="sessions-title" className="bento rounded-3xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="sessions-title" className="text-lg font-bold">
          Sessions{day && <span className="font-normal text-muted"> · {dayLabel}</span>}
        </h2>
        {day ? (
          <button type="button" onClick={onClearDay} className="min-h-11 text-sm font-semibold text-maroon">
            Show all
          </button>
        ) : (
          all.length > 0 && (
            <Link href="/sessions" className="link-more inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-maroon">
              All {all.length} <ArrowRight className="link-more-arrow size-4" aria-hidden="true" />
            </Link>
          )
        )}
      </div>

      {notice && (
        <p role="status" className="mb-2 mt-1">
          <FeedbackNote ok={notice.ok} text={notice.text} />
        </p>
      )}

      {state.status === "loading" && <SkeletonCards count={1} label="Loading your sessions" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (shown.length === 0 ? (
          <EmptyState
            art="slip"
            title={day ? "Nothing on this day" : "No sessions yet"}
            body={day ? "Pick a highlighted day, or show all sessions." : "Request a session from Browse and it shows up here."}
          />
        ) : (
          <ul className="mt-1 divide-y divide-line">
            {shown.map((s) => {
              const other = s.teacher_id === me.id ? s.learner_id : s.teacher_id;
              const otherName = people.find((p) => p.id === other)?.name ?? "Classmate";
              const teaching = s.teacher_id === me.id;
              return (
                <li key={s.id} className="py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={otherName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{s.skill_name}</p>
                      <p className="truncate text-sm text-muted">
                        {teaching ? `You teach ${firstName(otherName)}` : `${firstName(otherName)} teaches you`}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      s.status === "completed" ? "text-teach-fg" : s.status === "cancelled" ? "text-muted" : "text-ink"
                    }`}
                  >
                    {statusLine(s)}
                  </p>
                  {needsMe(s, me.id) && (
                    <Button className="mt-2 w-full" onClick={() => confirm(s)} disabled={busyId === s.id}>
                      {busyId === s.id ? "Signing…" : "Confirm session happened"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
    </section>
  );
}
