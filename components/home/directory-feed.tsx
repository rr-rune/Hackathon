"use client";

/**
 * components/home/directory-feed.tsx — Browse directory preview.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *   - Search box with a visible <label> (16px text so iOS doesn't zoom)
 *   - Filter pills: All, Smart Matches, WebDev, Figma, Editing, Photo, Math
 *   - "Active on Campus Now" avatar strip
 *   - Peer cards with Can Teach / Want to Learn tags
 * Filtering happens on the already-loaded list so typing feels instant.
 */
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { EmptyState } from "@/components/shared/states";
import { PeerCard } from "./peer-card";
import { firstName } from "./match-reason";
import { SectionHeading } from "@/components/shared/section-heading";
import { CATEGORIES, inCategory, type Category } from "./skill-categories";

export function DirectoryFeed({
  me,
  people,
  matches,
  activeIds,
  onRequest,
  onView,
  showHeading = true,
  initialQuery = "",
  limit,
}: {
  showHeading?: boolean; // the Directory page has its own page title
  initialQuery?: string; // e.g. /directory?q=Figma from an org card
  limit?: number; // homepage shows a few, then links to the full page
  me: StudentWithSkills;
  people: StudentWithSkills[];
  matches: Match[];
  activeIds: string[];
  onRequest: (peer: StudentWithSkills, m?: Match) => void;
  onView: (peer: StudentWithSkills, m?: Match) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [cat, setCat] = useState<Category>("All");

  const others = people.filter((p) => p.id !== me.id);
  const matchOf = (id: string) => matches.find((m) => m.student.id === id);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return others.filter((p) => {
      const skills = [...p.teach, ...p.want];
      const okQuery =
        !q || p.name.toLowerCase().includes(q) || p.program.toLowerCase().includes(q) || skills.some((s) => s.toLowerCase().includes(q));
      const okCat =
        cat === "All" ? true : cat === "Smart Matches" ? (matchOf(p.id)?.score ?? 0) > 0 : inCategory(p.teach, cat);
      return okQuery && okCat;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, cat, people, matches, me.id]);

  const active = others.filter((p) => activeIds.includes(p.id));

  return (
    <section aria-labelledby="dir-title">
      {showHeading ? (
        <SectionHeading
          id="dir-title"
          title="Browse directory"
          sub="Search classmates by skill, name or program."
          action={
            limit ? (
              <Link href="/directory" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-maroon underline underline-offset-4">
                Open directory
              </Link>
            ) : undefined
          }
        />
      ) : (
        <h2 id="dir-title" className="sr-only">
          Students
        </h2>
      )}

      {/* Active on campus strip */}
      <div className="mb-4 rounded-2xl border border-line bg-card p-3">
        <h3 className="mb-2 font-mono text-[12px] font-bold uppercase tracking-[0.1em] text-muted">Active on campus now</h3>
        {active.length === 0 ? (
          <p className="text-sm text-muted">No one is active right now. Check back between classes.</p>
        ) : (
          <ul className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
            {active.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onView(p, matchOf(p.id))}
                  className="flex w-16 flex-col items-center gap-1 rounded-xl p-1 text-xs font-semibold"
                  aria-label={`View ${p.name}, on campus now`}
                >
                  <Avatar name={p.name} ring />
                  <span className="w-full truncate text-center">{firstName(p.name)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Search */}
      <label htmlFor="dir-search" className="text-sm font-semibold">
        Search students or skills
      </label>
      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="dir-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try “Figma” or “Calculus”"
          className="min-h-12 w-full rounded-xl border border-field bg-card pl-10 pr-3 text-base"
        />
      </div>

      {/* Filter pills (a radio-like group of toggle buttons) */}
      <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${
              cat === c ? "border-maroon bg-maroon text-white" : "border-line bg-card text-ink hover:bg-canvas"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} students shown
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {visible.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-1 xl:col-span-2">
            <EmptyState art="search" title="No one matches that yet" body="Try another skill or pick All. New classmates join after every tap." />
          </div>
        ) : (
          (limit ? visible.slice(0, limit) : visible).map((p) => (
            <PeerCard
              key={p.id}
              peer={p}
              match={matchOf(p.id)}
              active={activeIds.includes(p.id)}
              onRequest={() => onRequest(p, matchOf(p.id))}
              onView={() => onView(p, matchOf(p.id))}
            />
          ))
        )}
      </div>
    </section>
  );
}
