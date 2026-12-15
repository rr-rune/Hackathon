"use client";

/**
 * components/layout/top-bar.tsx — sticky header across the top of the content area.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend) · reworked Dec 15 (dashboard layout)
 *
 * Desktop (lg), left to right, like the "dashboard" reference:
 *   greeting ("Good afternoon, Ana") · search (opens the Directory) · credits · who you are
 * Phone: the PeerLink wordmark, credits and Log out (the sidebar is hidden on phones).
 *
 *   login mode → your name, program, credits and Log out (CLAUDE.md Section 3 rule 5)
 *   demo mode  → the "I am:" profile switcher (offline mock demo, no accounts)
 */
import { ChevronDown, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Student } from "@/lib/api";
import { PeerLinkEmblem } from "@/components/shared/graphics";
import { Avatar } from "@/components/shared/avatar";
import { programLine } from "@/components/shared/student-line";
import { CountUp } from "@/components/motion/count-up";
import { LogoutButton } from "@/components/layout/logout-button";

/** "Good morning" / "Good afternoon" / "Good evening" from the device clock. */
function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function TopBar({
  students,
  currentId,
  onChange,
  live,
  loginMode = false,
}: {
  students: Student[];
  currentId: string;
  onChange: (id: string) => void;
  live?: boolean; // false → show the "Demo data" tag so nobody mistakes mock data for real
  loginMode?: boolean; // true → show the logged-in student + Log out instead of the dropdown
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const me = students.find((s) => s.id === currentId);

  return (
    <header className="glass-canvas sticky top-0 z-20 border-b border-line">
      <div className="flex min-h-16 items-center gap-3 px-4 py-2 lg:h-20 lg:gap-5 lg:px-8">
        {/* Phone: wordmark (desktop shows it in the sidebar) */}
        <span className="flex items-center gap-2 lg:hidden">
          <PeerLinkEmblem size={28} />
          <span className="font-display text-[1.2rem] text-ink">
            Peer<span className="text-maroon">Link</span>
          </span>
        </span>

        {/* Desktop: greeting. Only rendered once we know who you are (client side),
            so the server never guesses the wrong time of day. */}
        {me && (
          <div className="hidden min-w-0 shrink-0 lg:block">
            <p className="text-sm text-muted">{greeting(new Date().getHours())},</p>
            <p className="truncate text-lg font-bold leading-tight">{me.name}</p>
          </div>
        )}

        {/* Desktop: search. Opens the Directory with the results. */}
        <form
          role="search"
          className="mx-auto hidden w-full max-w-md lg:block"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(query.trim() ? `/directory?q=${encodeURIComponent(query.trim())}` : "/directory");
          }}
        >
          <label htmlFor="top-search" className="sr-only">
            Search students or skills
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="top-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a skill or a classmate"
              className="min-h-11 w-full rounded-xl border border-line bg-card pl-11 pr-3 text-base"
            />
          </div>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0 lg:gap-3">
          {live === false && (
            <span
              title="Showing built-in demo data. Add the Supabase keys to .env.local for live data."
              className="hidden rounded-md border border-dashed border-field px-2 py-1 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-muted sm:inline-flex"
            >
              Demo data
            </span>
          )}

          {me && (
            <span className="tabular inline-flex rounded-full bg-gold px-3 py-1.5 font-display text-sm text-ink">
              <CountUp value={me.credits} />&nbsp;{me.credits === 1 ? "Credit" : "Credits"}
            </span>
          )}

          {loginMode ? (
            <>
              {/* Desktop: who is signed in (Log out lives at the bottom of the sidebar) */}
              {me && (
                <span className="hidden items-center gap-3 border-l border-line pl-4 lg:flex">
                  <Avatar name={me.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block max-w-44 truncate text-sm font-bold">
                      <span className="sr-only">Signed in as </span>
                      {me.name}
                    </span>
                    <span className="block max-w-44 truncate text-xs text-muted">{programLine(me)}</span>
                  </span>
                </span>
              )}
              {/* Phone: Log out stays in the top bar. key: a new login gets a fresh button. */}
              <span className="lg:hidden">
                <LogoutButton key={currentId} />
              </span>
            </>
          ) : (
            <>
              <label htmlFor="i-am" className="text-sm font-semibold text-muted">
                I am:
              </label>
              <div className="relative">
                {/* text-base (16px) so iOS Safari never zooms into the field */}
                <select
                  id="i-am"
                  value={currentId}
                  onChange={(e) => onChange(e.target.value)}
                  disabled={students.length === 0}
                  className="min-h-11 appearance-none rounded-xl border border-field bg-card py-2 pl-3 pr-9 text-base font-semibold"
                >
                  {students.length === 0 && <option>Loading…</option>}
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.split(" ")[0]} · {s.credits} cr
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              </div>
            </>
          )}
          {/* Announces profile switches to screen readers */}
          <p className="sr-only" aria-live="polite">
            {me ? `Now viewing as ${me.name}, ${me.credits} ${me.credits === 1 ? "credit" : "credits"}` : ""}
          </p>
        </div>
      </div>
    </header>
  );
}
