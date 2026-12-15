"use client";

/**
 * components/home/browse-section.tsx — "Browse", the first thing on the homepage.
 * OWNER: Front end · Dec 15 (dashboard layout)
 *
 * Every classmate as a small, quiet card, best matches first. A search box and the
 * same skill pills as the Directory narrow the list right here (no page change).
 * Each card says in one sentence WHY you match (CLAUDE.md Section 7 design rule),
 * and has two actions: Request session and View profile.
 */
import { ArrowRight, ArrowUpRight, Nfc, Repeat, Search } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { formatSkill } from "@/components/shared/format";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { programLine } from "@/components/shared/student-line";
import { CATEGORIES, inCategory, type Category } from "@/components/directory/skill-categories";
import { isSwap, matchReason } from "./match-reason";

// "Smart Matches" is a Directory-only pill; here the list is already sorted by match.
const PILLS = CATEGORIES.filter((c) => c !== "Smart Matches") as Exclude<Category, "Smart Matches">[];
const FIRST_PAGE = 6;

export function BrowseSection({
  me,
  people,
  matches,
  onRequest,
  onView,
}: {
  me: StudentWithSkills;
  people: StudentWithSkills[];
  matches: { status: "loading" | "error" | "success"; data?: { matches: Match[] }; error?: string; reload: () => void };
  onRequest: (peer: StudentWithSkills, m?: Match) => void;
  onView: (peer: StudentWithSkills, m?: Match) => void;
}) {
  const [query, setQuery] = useState("");
  const [pill, setPill] = useState<(typeof PILLS)[number]>("All");
  const [showAll, setShowAll] = useState(false);

  const list = matches.data?.matches ?? [];
  const matchOf = (id: string) => list.find((m) => m.student.id === id);
  const score = (id: string) => matchOf(id)?.score ?? 0;

  // Everyone but me, filtered by the search box and the pill, best match first.
  const q = query.trim().toLowerCase();
  const shown = people
    .filter((p) => p.id !== me.id)
    .filter((p) => pill === "All" || inCategory([...p.teach, ...p.want], pill))
    .filter((p) => !q || [p.name, p.program ?? "", ...p.teach, ...p.want].some((t) => t.toLowerCase().includes(q)))
    .sort((a, b) => score(b.id) - score(a.id) || a.name.localeCompare(b.name));
  const visible = showAll ? shown : shown.slice(0, FIRST_PAGE);

  return (
    <section aria-labelledby="browse-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="browse-title" className="font-display text-[1.6rem] leading-tight sm:text-[1.9rem]">
            Browse classmates
          </h2>
          <p className="mt-1 text-muted">Find a classmate who teaches what you want to learn.</p>
        </div>
        {/* The one main action: meet someone in person */}
        <Link
          href="/tap"
          className="press tap inline-flex min-h-11 items-center gap-2 rounded-xl bg-maroon px-4 text-sm font-semibold text-white hover:bg-maroon-600"
        >
          <Nfc className="size-5" aria-hidden="true" />
          Tap to connect
        </Link>
      </div>

      {/* Search + skill pills */}
      <div className="mt-4 rounded-3xl border border-line bg-card p-3 sm:p-4">
        <label htmlFor="browse-search" className="sr-only">
          Search classmates by name, program or skill
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id="browse-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAll(false);
            }}
            placeholder="Search by name, program or skill"
            className="min-h-12 w-full rounded-full border border-line bg-canvas pl-11 pr-4 text-base transition-colors focus:border-maroon/40"
          />
        </div>
        <div role="group" aria-label="Filter by skill" className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-0.5">
          {PILLS.map((c) => {
            const on = pill === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setPill(c);
                  setShowAll(false);
                }}
                className={`tap min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${
                  on ? "border-maroon bg-maroon text-white" : "border-line bg-card text-muted hover:text-ink"
                }`}
              >
                {c === "WebDev" ? "Web dev" : c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      <div className="mt-5">
        {matches.status === "loading" && <SkeletonCards count={4} label="Loading classmates" />}
        {matches.status === "error" && <ErrorState message={matches.error ?? ""} onRetry={matches.reload} />}
        {matches.status === "success" &&
          (shown.length === 0 ? (
            <EmptyState
              art="pad"
              title="No one fits that yet"
              body="Try another skill, or clear the search to see every classmate."
            />
          ) : (
            <>
              <p className="sr-only" aria-live="polite">
                {shown.length} {shown.length === 1 ? "classmate" : "classmates"} found
              </p>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {visible.map((p, i) => {
                  const m = matchOf(p.id);
                  return (
                    <li key={p.id} className="rise flex" style={{ "--i": Math.min(i, 8) } as CSSProperties}>
                      <BrowseCard peer={p} match={m} onRequest={() => onRequest(p, m)} onView={() => onView(p, m)} />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                {shown.length > FIRST_PAGE ? (
                  <Button variant="secondary" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Show fewer" : `Show all ${shown.length}`}
                  </Button>
                ) : (
                  <span />
                )}
                <Link href="/directory" className="link-more inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-maroon">
                  Open the full directory <ArrowRight className="link-more-arrow size-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          ))}
      </div>
    </section>
  );
}

/** One classmate. Header row: what kind of match (left) + ↗ to their profile (right).
 *  Body: who they are, why you match, what they teach. Footer: one action. */
function BrowseCard({
  peer,
  match,
  onRequest,
  onView,
}: {
  peer: StudentWithSkills;
  match?: Match;
  onRequest: () => void;
  onView: () => void;
}) {
  const reason = match && match.score > 0 ? matchReason(match) : "";
  const canTeach = peer.teach.length > 0;
  const swap = !!match && isSwap(match);

  return (
    <article aria-labelledby={`browse-${peer.id}`} className="bento flex w-full flex-col rounded-3xl border border-line bg-card p-5 shadow-[var(--shadow-card)]">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        {swap ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-ink">
            <Repeat className="size-3" aria-hidden="true" /> Perfect swap
          </span>
        ) : reason ? (
          <span className="rounded-full bg-maroon-50 px-2.5 py-1 text-xs font-bold text-maroon">Match</span>
        ) : (
          <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">No overlap yet</span>
        )}
        <button
          type="button"
          onClick={onView}
          aria-label={`View ${peer.name}'s profile`}
          className="corner-arrow tap grid size-10 place-items-center rounded-full border border-line bg-card text-ink"
        >
          <ArrowUpRight className="size-[18px]" aria-hidden="true" />
        </button>
      </div>

      {/* Body */}
      <div className="mt-3 flex items-center gap-3">
        <Avatar name={peer.name} />
        <div className="min-w-0">
          <h3 id={`browse-${peer.id}`} className="truncate text-[1.1rem] font-bold">
            {peer.name}
          </h3>
          <p className="truncate text-sm text-muted">{programLine(peer)}</p>
        </div>
      </div>

      {/* Why you match, in one sentence (or an honest hint) */}
      <p className={`mt-4 text-sm leading-6 ${reason ? "text-ink" : "text-muted"}`}>
        {reason || "Add a skill you want to learn to find a match."}
      </p>

      <p className="mt-2 text-sm text-muted">
        <span className="font-semibold text-ink">Teaches </span>
        {canTeach ? peer.teach.map(formatSkill).join(", ") : "nothing yet"}
      </p>

      {/* Footer: one action */}
      <div className="mt-auto pt-5">
        <Button
          variant="outline"
          onClick={onRequest}
          disabled={!canTeach}
          aria-label={canTeach ? `Request a 1-credit session with ${peer.name}` : undefined}
          className="tap w-full"
        >
          {canTeach ? "Request session" : "Nothing to teach yet"}
        </Button>
      </div>
    </article>
  );
}
