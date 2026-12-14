/**
 * components/shared/match-note.tsx — "why you match", written on a yellow intermediate pad.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * Every match reason in PeerLink sits on this ruled paper (gold-tint #FDF6E7, faint
 * rules, red margin line). When both of you can teach each other, a pen note
 * "Perfect swap!" is scribbled on top in Kalam (the only place that font appears).
 */
import type { Match } from "@/lib/api";
import { isSwap, matchReason } from "@/components/home/match-reason";

export function MatchNote({ match, className = "" }: { match: Match; className?: string }) {
  if (match.score <= 0) return null;
  return (
    <div className={`relative ${className}`}>
      {isSwap(match) && (
        <span className="absolute -top-3 right-2 z-10 -rotate-3 font-hand text-[15px] text-maroon">Perfect swap!</span>
      )}
      <p className="yellow-pad rounded-lg py-[0.6rem] pl-9 pr-3 text-[15px] leading-6 text-ink shadow-[0_1px_0_rgb(204_152_49/0.5)] ring-1 ring-gold/40">
        {matchReason(match)}
      </p>
    </div>
  );
}
