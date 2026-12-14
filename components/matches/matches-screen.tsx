"use client";

/**
 * components/matches/matches-screen.tsx — the Matches page (/matches).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Every classmate you overlap with, ranked by the rule-based score
 * (teach↔want = 3 points each, shared interest = 1, same program = 1; Section 6).
 * Each card says WHY on a yellow-pad note. The rank number is real information
 * (order matters), and the score breakdown is spelled out for transparency.
 * Data: getMatches() via lib/api.ts.
 */
import Link from "next/link";
import { getMatches, previewData, type Match } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { PeerCard } from "@/components/home/peer-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";

/** "3 pts: Figma ↔ Python swap · same program" */
function scoreLine(m: Match) {
  const bits: string[] = [];
  const overlap = m.theyTeachYouWant.length + m.youTeachTheyWant.length;
  if (overlap) bits.push(`${overlap} skill overlap${overlap > 1 ? "s" : ""}`);
  if (m.sharedInterests.length) bits.push(`${m.sharedInterests.length} shared interest${m.sharedInterests.length > 1 ? "s" : ""}`);
  return `${m.score} ${m.score === 1 ? "pt" : "pts"}${bits.length ? ` · ${bits.join(" · ")}` : ""}`;
}

export function MatchesScreen() {
  const { myId, people, version } = useApp();
  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const peers = usePeerModals();
  const list = (matches.data?.matches ?? []).filter((m) => m.score > 0);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <PageHeader
        eyebrow="Matches"
        title="Who you click with"
        sub="Ranked by simple rules you can check: teaching what the other wants counts most. No AI guessing."
      />

      {matches.status === "loading" && <SkeletonCards count={3} label="Loading your matches" />}
      {matches.status === "error" && <ErrorState message={matches.error ?? ""} onRetry={matches.reload} />}
      {matches.status === "success" &&
        (list.length === 0 ? (
          <EmptyState
            art="pad"
            title="No matches yet"
            body="Add a skill you can teach or want to learn. Classmates with overlap appear here with the reason."
            action={
              <Link href="/profile#add-skill" className="press inline-flex min-h-11 items-center rounded-xl bg-maroon px-4 text-sm font-semibold text-white">
                Add a skill
              </Link>
            }
          />
        ) : (
          <ol className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {list.map((m, i) => {
              const peer = people.find((p) => p.id === m.student.id);
              if (!peer) return null;
              return (
                <li key={m.student.id} className="grid gap-1.5">
                  <p className="flex items-baseline justify-between gap-2 px-1 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
                    <span>
                      <span className="text-maroon">No. {i + 1}</span>
                      <span className="sr-only"> match:</span>
                    </span>
                    <span className="tabular normal-case tracking-normal">{scoreLine(m)}</span>
                  </p>
                  <PeerCard
                    peer={peer}
                    match={m}
                    active={previewData.activeNowIds.includes(peer.id)}
                    featured={i === 0}
                    onRequest={() => peers.request(peer, m)}
                    onView={() => peers.view(peer, m)}
                  />
                </li>
              );
            })}
          </ol>
        ))}
      {peers.modals}
    </div>
  );
}
