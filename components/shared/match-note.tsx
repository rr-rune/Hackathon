/**
 * components/shared/match-note.tsx — "why you match", in one calm line.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Every match reason in PeerLink sits in this soft gold box. When both of you can
 * teach each other, a small "Perfect swap" badge sits in front of the sentence.
 */
import { Repeat } from "lucide-react";
import type { Match } from "@/lib/api";
import { isSwap, matchReason } from "@/components/home/match-reason";

export function MatchNote({ match, className = "" }: { match: Match; className?: string }) {
  if (match.score <= 0) return null;
  return (
    <div className={`rounded-xl bg-gold-50 px-3 py-2.5 text-sm leading-6 text-ink ring-1 ring-gold/40 ${className}`}>
      {isSwap(match) && (
        <span className="mr-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 align-middle text-xs font-bold text-ink">
          <Repeat className="size-3" aria-hidden="true" />
          Perfect swap
        </span>
      )}
      {matchReason(match)}
    </div>
  );
}
