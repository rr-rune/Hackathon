"use client";

/**
 * components/matches/matches-screen.tsx — the Matches page (/matches).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Every classmate you overlap with, ranked by the rule-based score
 * (teach↔want = 3 points each, shared interest = 1, same program = 1; Section 6).
 * Each card says WHY in one line, with its rank and score in a small badge.
 * Data: getMatches() via lib/api.ts.
 */
import Link from "next/link";
import { getMatches, previewData } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { PeerCard } from "@/components/home/peer-card";
import { PageHeader } from "@/components/shared/page-header";
import { AvatarGroup } from "@/components/motion/avatar-group";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";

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
        sub="Ranked by skill overlap. Each card says why."
        action={
          list.length > 0 ? (
            <div className="flex items-center gap-3">
              <AvatarGroup names={list.map((m) => m.student.name)} label={`${list.length} matches: ${list.map((m) => m.student.name).join(", ")}`} />
              <span className="text-sm font-semibold text-muted">
                <span className="tabular">{list.length}</span> {list.length === 1 ? "match" : "matches"}
              </span>
            </div>
          ) : undefined
        }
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
          <ol className="reveal-in grid grid-cols-1 gap-4 xl:grid-cols-2">
            {list.map((m, i) => {
              const peer = people.find((p) => p.id === m.student.id);
              if (!peer) return null;
              return (
                <li key={m.student.id} className="flex">
                  <PeerCard
                    peer={peer}
                    match={m}
                    rank={i + 1}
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
