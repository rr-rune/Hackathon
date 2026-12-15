"use client";

/**
 * components/home/sessions-preview.tsx — the homepage's sessions card.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Shows the two slips that matter most (the ones waiting for YOUR signature first),
 * with the same Confirm button as the Sessions page, and a link to see them all.
 * confirmSession() moves credits only when BOTH sides confirm (Section 3 rule 2).
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { useState } from "react";
import type { Session } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { SectionHeading } from "@/components/shared/section-heading";
import { SessionSlip, isOpen, needsMe, newestFirst } from "@/components/sessions/session-slip";

export function SessionsPreview({
  me,
  people,
  state,
  onChanged,
}: {
  me: StudentWithSkills;
  people: StudentWithSkills[];
  state: { status: "loading" | "error" | "success"; data?: { sessions: Session[] }; error?: string; reload: () => void };
  onChanged: () => void;
}) {
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const all = state.data?.sessions ?? [];
  // Needs me → still open → done
  const rank = (s: Session) => (needsMe(s, me.id) ? 0 : isOpen(s) ? 1 : 2);
  const shown = [...all].sort((a, b) => rank(a) - rank(b) || newestFirst(a, b)).slice(0, 2);

  return (
    <section id="sessions" aria-labelledby="sessions-title" className="scroll-mt-24">
      <SectionHeading
        id="sessions-title"
        title="Sessions"
        action={
          all.length > 0 ? (
            <Link href="/sessions" className="link-more inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-maroon">
              All {all.length} <ArrowRight className="link-more-arrow size-4" aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />

      {notice && (
        <p role="status" className="mb-3">
          <FeedbackNote ok={notice.ok} text={notice.text} />
        </p>
      )}

      {state.status === "loading" && <SkeletonCards count={1} label="Loading your sessions" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (shown.length === 0 ? (
          <EmptyState art="slip" title="No sessions yet" body="Request a session from a match and its slip shows up here." />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {shown.map((s) => (
              <SessionSlip
                key={s.id}
                session={s}
                me={me}
                people={people}
                onConfirmed={(text, ok) => {
                  setNotice({ ok, text });
                  onChanged();
                }}
              />
            ))}
          </div>
        ))}
    </section>
  );
}
