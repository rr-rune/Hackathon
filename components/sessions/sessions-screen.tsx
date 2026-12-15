"use client";

/**
 * components/sessions/sessions-screen.tsx — the Sessions page (/sessions).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * CLAUDE.md Section 7: request, status, who still needs to confirm, confirm button.
 * Sessions are sorted into three piles so the next step is obvious:
 *   1. Needs your signature  → the one primary action on this page
 *   2. Waiting on the other side
 *   3. Done (completed or cancelled; never deleted, Section 3 rule 6)
 * Data: getSessions() via lib/api.ts. After a confirm, refresh() reloads every page,
 * so the credit stamp in the top bar and on your pass updates too.
 */
import Link from "next/link";
import { useState } from "react";
import { getSessions } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { MeetupSpots } from "./meetup-spots";
import { SessionSlip, isOpen, needsMe, newestFirst } from "./session-slip";

export function SessionsScreen() {
  const { me: maybeMe, myId, people, refresh, version } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists
  const sessions = useAsync(() => getSessions({ studentId: myId }), [myId, version]);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const list = [...(sessions.data?.sessions ?? [])].sort(newestFirst);
  const piles = [
    { id: "mine", title: "Needs your signature", items: list.filter((s) => needsMe(s, myId)) },
    { id: "theirs", title: "Waiting on the other side", items: list.filter((s) => isOpen(s) && !needsMe(s, myId)) },
    { id: "done", title: "Done", items: list.filter((s) => !isOpen(s)) },
  ].filter((p) => p.items.length > 0);

  const onConfirmed = (text: string, ok: boolean) => {
    setNotice({ ok, text });
    refresh();
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="grid min-w-0 grid-cols-1 gap-6">
        <PageHeader
          eyebrow="Sessions"
          title="Your session slips"
          sub="A session costs the learner 1 credit. Credits move only after both of you sign."
        />

        {notice && (
          <p role="status">
            <FeedbackNote ok={notice.ok} text={notice.text} className="text-[15px]" />
          </p>
        )}

        {sessions.status === "loading" && <SkeletonCards count={2} label="Loading your sessions" />}
        {sessions.status === "error" && <ErrorState message={sessions.error ?? ""} onRetry={sessions.reload} />}
        {sessions.status === "success" &&
          (list.length === 0 ? (
            <EmptyState
              art="slip"
              title="No session slips yet"
              body="Find a classmate who teaches what you want, request a session, and the slip lands here."
              action={
                <Link href="/matches" className="press inline-flex min-h-11 items-center rounded-xl bg-maroon px-4 text-sm font-semibold text-white">
                  See your matches
                </Link>
              }
            />
          ) : (
            piles.map((pile) => (
              <section key={pile.id} aria-labelledby={`pile-${pile.id}`}>
                <h2 id={`pile-${pile.id}`} className="mb-2 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
                  {pile.title} · {pile.items.length}
                </h2>
                <div className="reveal-in grid grid-cols-1 gap-3 xl:grid-cols-2">
                  {pile.items.map((s) => (
                    <SessionSlip key={s.id} session={s} me={me} people={people} onConfirmed={onConfirmed} />
                  ))}
                </div>
              </section>
            ))
          ))}
      </div>

      <aside aria-label="Meetup spots" className="lg:sticky lg:top-20">
        <MeetupSpots />
      </aside>
    </div>
  );
}
