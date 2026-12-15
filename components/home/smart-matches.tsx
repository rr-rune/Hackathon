/**
 * components/home/smart-matches.tsx — "Your smart matches": top 3 ranked matches,
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * each with its plain-English reason in a gold banner. Data: getMatches().
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { PeerCard } from "./peer-card";
import { SectionHeading } from "@/components/shared/section-heading";

export function SmartMatches({
  state,
  people,
  activeIds,
  onRequest,
  onView,
}: {
  state: { status: "loading" | "error" | "success"; data?: { matches: Match[] }; error?: string; reload: () => void };
  people: StudentWithSkills[];
  activeIds: string[];
  onRequest: (peer: StudentWithSkills, m?: Match) => void;
  onView: (peer: StudentWithSkills, m?: Match) => void;
}) {
  return (
    <section id="matches" aria-labelledby="matches-title" className="scroll-mt-24">
      <SectionHeading
        id="matches-title"
        title="Your smart matches"
        action={
          <Link href="/matches" className="link-more inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-maroon">
            All matches <ArrowRight className="link-more-arrow size-4" aria-hidden="true" />
          </Link>
        }
      />
      {state.status === "loading" && <SkeletonCards label="Loading your matches" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (state.data!.matches.length === 0 ? (
          <EmptyState art="pad" title="No matches yet" body="Add a skill you can teach or want to learn, and classmates with overlap will show up here." />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {state.data!.matches.slice(0, 2).map((m) => {
              const peer = people.find((p) => p.id === m.student.id);
              if (!peer) return null;
              return (
                <PeerCard
                  key={m.student.id}
                  peer={peer}
                  match={m}
                  active={activeIds.includes(peer.id)}
                  onRequest={() => onRequest(peer, m)}
                  onView={() => onView(peer, m)}
                />
              );
            })}
          </div>
        ))}
    </section>
  );
}
