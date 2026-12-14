"use client";

/**
 * components/home/directory-teaser.tsx — the homepage's door into the Directory.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * The homepage already shows your top matches as full cards, so repeating the
 * whole directory here made the phone page very long. Instead:
 *   - "Active on campus now" faces (tap one to see their profile)
 *   - a search box that opens /directory?q=… with the results
 * Phones reach Directory from here (it isn't in the 5-item bottom bar).
 */
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Match } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { firstName } from "./match-reason";

export function DirectoryTeaser({
  me,
  people,
  matches,
  activeIds,
  onView,
}: {
  me: StudentWithSkills;
  people: StudentWithSkills[];
  matches: Match[];
  activeIds: string[];
  onView: (peer: StudentWithSkills, m?: Match) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const others = people.filter((p) => p.id !== me.id);
  const active = others.filter((p) => activeIds.includes(p.id));
  const matchOf = (id: string) => matches.find((m) => m.student.id === id);

  return (
    <section aria-labelledby="dir-teaser-title" className="rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading
        id="dir-teaser-title"
        title="Browse directory"
        sub={`${others.length} classmates on PeerLink.`}
        action={
          <Link href="/directory" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-maroon underline underline-offset-4">
            Open <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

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

      <form
        role="search"
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(query.trim() ? `/directory?q=${encodeURIComponent(query.trim())}` : "/directory");
        }}
      >
        <label htmlFor="home-search" className="text-sm font-semibold">
          Search students or skills
        </label>
        <div className="mt-1.5 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="home-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “Figma” or “Calculus”"
              className="min-h-12 w-full rounded-xl border border-field bg-card pl-10 pr-3 text-base"
            />
          </div>
          <Button type="submit" variant="secondary" className="min-h-12">
            Search
          </Button>
        </div>
      </form>
    </section>
  );
}
