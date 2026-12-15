"use client";

/**
 * components/directory/directory-feed.tsx — the searchable student list on /directory.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Filters (all work together, instantly, on the already-loaded list):
 *   - Search: name, program or skill
 *   - Show: Everyone · Can teach · Wants to learn · My matches
 *   - Program dropdown (built from the real data)
 *   - Skill chips (built from every skill on PeerLink, Title Case, with how many people list it)
 * A results line says how many classmates are shown, with "Clear filters".
 */
import { ClearableInput } from "@/components/motion/clearable-input";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { EmptyState } from "@/components/shared/states";
import { PeerCard } from "@/components/home/peer-card";
import { firstName } from "@/components/home/match-reason";
import { SectionHeading } from "@/components/shared/section-heading";
import { formatSkill, sameSkill } from "@/components/shared/format";

const MODES = [
  { key: "all", label: "Everyone" },
  { key: "teach", label: "Can teach" },
  { key: "want", label: "Wants to learn" },
  { key: "matches", label: "My matches" },
] as const;
type Mode = (typeof MODES)[number]["key"];

export function DirectoryFeed({
  me,
  people,
  matches,
  activeIds,
  onRequest,
  onView,
  showHeading = true,
  initialQuery = "",
}: {
  showHeading?: boolean; // the Directory page has its own page title
  initialQuery?: string; // e.g. /directory?q=Figma
  me: StudentWithSkills;
  people: StudentWithSkills[];
  matches: Match[];
  activeIds: string[];
  onRequest: (peer: StudentWithSkills, m?: Match) => void;
  onView: (peer: StudentWithSkills, m?: Match) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<Mode>("all");
  const [program, setProgram] = useState("all");
  const [skill, setSkill] = useState<string | null>(null);

  const others = useMemo(() => people.filter((p) => p.id !== me.id), [people, me.id]);
  const matchOf = (id: string) => matches.find((m) => m.student.id === id);

  // Programs and skills come from the real list, so filters never point at nothing
  const programs = useMemo(() => [...new Set(others.map((p) => p.program).filter(Boolean))].sort(), [others]);
  const skillCounts = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const p of others) {
      const mine = new Set([...p.teach, ...p.want].map((s) => s.trim().toLowerCase()));
      for (const key of mine) {
        const original = [...p.teach, ...p.want].find((s) => s.trim().toLowerCase() === key)!;
        const hit = counts.get(key);
        if (hit) hit.count += 1;
        else counts.set(key, { label: formatSkill(original), count: 1 });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [others]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return others.filter((p) => {
      const pool = mode === "teach" ? p.teach : mode === "want" ? p.want : [...p.teach, ...p.want];

      const okQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.program.toLowerCase().includes(q) ||
        pool.some((s) => s.toLowerCase().includes(q));
      const okMode =
        mode === "matches" ? (matchOf(p.id)?.score ?? 0) > 0 : mode === "all" ? true : pool.length > 0;
      const okProgram = program === "all" || p.program === program;
      const okSkill = !skill || pool.some((s) => sameSkill(s, skill));

      return okQuery && okMode && okProgram && okSkill;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, mode, program, skill, others, matches]);

  const filtered = query.trim() !== "" || mode !== "all" || program !== "all" || skill !== null;
  const clear = () => {
    setQuery("");
    setMode("all");
    setProgram("all");
    setSkill(null);
  };

  const active = others.filter((p) => activeIds.includes(p.id));

  return (
    <section aria-labelledby="dir-title">
      {showHeading ? (
        <SectionHeading id="dir-title" title="Browse directory" />
      ) : (
        <h2 id="dir-title" className="sr-only">
          Students
        </h2>
      )}

      {/* On campus now */}
      {active.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-xs font-semibold text-muted">On campus now</h3>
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
        </div>
      )}

      {/* Filters */}
      <div className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-line bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <label htmlFor="dir-search" className="sr-only">
              Search by name, program or skill
            </label>
            <Search className="pointer-events-none absolute z-10 left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <ClearableInput
              id="dir-search"
              type="search"
              onClear={() => setQuery("")}
              clearLabel="Clear search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, program or skill"
              className="min-h-12 w-full rounded-xl border border-field bg-card pl-10 pr-3 text-base"
            />
          </div>
          <div>
            <label htmlFor="dir-program" className="sr-only">
              Program
            </label>
            <select
              id="dir-program"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-field bg-card px-3 text-base sm:w-56"
            >
              <option value="all">All programs</option>
              {programs.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Show: who to include */}
        <div role="group" aria-label="Show" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={mode === m.key}
              onClick={() => setMode(m.key)}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${
                mode === m.key ? "border-maroon bg-maroon text-white" : "border-line bg-card text-ink hover:bg-canvas"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Skill chips */}
        {skillCounts.length > 0 && (
          <div role="group" aria-label="Filter by skill" className="flex flex-wrap gap-1.5">
            {skillCounts.map(({ label, count }) => {
              const on = skill !== null && sameSkill(skill, label);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSkill(on ? null : label)}
                  className={`min-h-9 rounded-full px-3 text-xs font-semibold ring-1 ${
                    on ? "bg-maroon-50 text-maroon ring-maroon" : "bg-canvas text-ink ring-line hover:bg-card"
                  }`}
                >
                  {label} <span className="tabular text-muted">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results line */}
      <div className="mt-4 flex min-h-11 items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          Showing {visible.length} of {others.length} classmates
        </p>
        {filtered && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-maroon underline underline-offset-4"
          >
            <X className="size-4" aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>

      <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {visible.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-1 xl:col-span-2">
            <EmptyState art="search" title="No one matches those filters" body="Try another skill, or clear the filters." />
          </div>
        ) : (
          visible.map((p) => (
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
