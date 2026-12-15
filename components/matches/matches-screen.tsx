"use client";

/**
 * components/matches/matches-screen.tsx — the Matches page (/matches).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Every classmate you overlap with, ranked by the rule-based score
 * (teach↔want = 3 points each, shared interest = 1, same program = 1; Section 6).
 * Each card says WHY in one line, with its rank and score in a small badge.
 * Dec 15: you can also match with Organizations & Councils (OrgMatchCard): an org
 * matches when it recruits a skill you teach. A switch picks All / Peers / Orgs & councils.
 * Data: getMatches() + getOrgs() via lib/api.ts (no new API).
 */
import Link from "next/link";
import { useState } from "react";
import { getMatches, getOrgs, previewData } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { PeerCard } from "@/components/home/peer-card";
import { PageHeader } from "@/components/shared/page-header";
import { AvatarGroup } from "@/components/motion/avatar-group";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { OrgMatchCard, orgOverlap } from "./org-match-card";

const VIEWS = [
  { key: "all", label: "All" },
  { key: "peers", label: "Peers" },
  { key: "orgs", label: "Orgs & councils" },
] as const;
type View = (typeof VIEWS)[number]["key"];

export function MatchesScreen() {
  const { myId, me, people, version } = useApp();
  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const orgs = useAsync(() => getOrgs(), []);
  const peers = usePeerModals();
  const [view, setView] = useState<View>("all");
  const list = (matches.data?.matches ?? []).filter((m) => m.score > 0);

  // Orgs: the ones recruiting a skill you teach first; in "All" only those that match.
  const myTeach = me?.teach ?? [];
  const allOrgs = orgs.data?.orgs ?? [];
  const ranked = [...allOrgs].sort((a, b) => orgOverlap(b, myTeach).length - orgOverlap(a, myTeach).length);
  const orgList = view === "all" ? ranked.filter((o) => orgOverlap(o, myTeach).length > 0) : ranked;
  const showPeers = view !== "orgs";
  const showOrgs = view !== "peers";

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

      {/* All / Peers / Orgs & councils */}
      <div role="group" aria-label="Show matches with" className="flex w-full max-w-md rounded-full border border-line bg-card p-1 sm:w-auto">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            aria-pressed={view === v.key}
            onClick={() => setView(v.key)}
            className={`tap min-h-10 flex-1 whitespace-nowrap rounded-full px-3 text-sm font-semibold sm:px-5 ${
              view === v.key ? "bg-maroon text-white" : "text-muted hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {showPeers && view === "all" && <h2 className="-mb-2 font-display text-xl">Peers</h2>}
      {showPeers && matches.status === "loading" && <SkeletonCards count={3} label="Loading your matches" />}
      {showPeers && matches.status === "error" && <ErrorState message={matches.error ?? ""} onRetry={matches.reload} />}
      {showPeers && matches.status === "success" &&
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
          <ol className="reveal-in grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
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

      {showOrgs && (
        <section aria-labelledby="org-matches-title" className="grid gap-4">
          <h2 id="org-matches-title" className={view === "all" ? "-mb-2 mt-2 font-display text-xl" : "sr-only"}>
            Organizations &amp; councils
          </h2>
          {orgs.status === "loading" && <SkeletonCards count={2} label="Loading organizations" />}
          {orgs.status === "error" && <ErrorState message={orgs.error ?? ""} onRetry={orgs.reload} />}
          {orgs.status === "success" &&
            (orgList.length === 0 ? (
              <EmptyState
                art="crest"
                title={view === "all" ? "No organization needs your skills yet" : "No organizations listed yet"}
                body="Organizations and councils match you when they recruit a skill you teach. Add one on your profile."
              />
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {orgList.map((o) => (
                  <li key={o.id} className="flex">
                    <OrgMatchCard org={o} index={Math.max(0, allOrgs.indexOf(o))} myTeach={myTeach} />
                  </li>
                ))}
              </ul>
            ))}
        </section>
      )}
      {peers.modals}
    </div>
  );
}
