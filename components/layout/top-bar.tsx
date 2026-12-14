"use client";

/**
 * components/layout/top-bar.tsx — sticky header.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Shows the PeerLink wordmark, the verified "HAU · School of Computing" pill,
 * and the "I am:" profile switcher (no real login, CLAUDE.md Section 3 rule 5).
 */
import { BadgeCheck, ChevronDown } from "lucide-react";
import type { Student } from "@/lib/api";
import { PeerLinkEmblem } from "@/components/shared/graphics";

export function TopBar({
  students,
  currentId,
  onChange,
  live,
}: {
  students: Student[];
  currentId: string;
  onChange: (id: string) => void;
  live?: boolean; // false → show the "Demo data" tag so nobody mistakes mock data for real
}) {
  const me = students.find((s) => s.id === currentId);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2">
            <PeerLinkEmblem size={30} />
            <span className="font-display text-[1.2rem] text-ink sm:text-[1.55rem]">
              Peer<span className="text-maroon">Link</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gold-50 px-2 py-1 text-[11px] sm:px-2.5 sm:text-xs font-semibold text-ink ring-1 ring-gold/50">
            <BadgeCheck className="size-3.5 text-gold-800" aria-hidden="true" />
            HAU · School of Computing
          </span>
        </div>

        <div className="ml-auto flex w-full items-center justify-end gap-2 sm:w-auto">
          {live === false && (
            <span
              title="Showing built-in demo data. Add the Supabase keys to .env.local for live data."
              className="mr-auto inline-flex rounded-md border border-dashed border-field px-2 py-1 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-muted sm:mr-0"
            >
              Demo data
            </span>
          )}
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
          {/* Announces profile switches to screen readers */}
          <p className="sr-only" aria-live="polite">
            {me ? `Now viewing as ${me.name}, ${me.credits} credits` : ""}
          </p>
          {me && (
            // New key when the number changes → the chip re-stamps (seal-pop in globals.css)
            <span key={`${me.id}-${me.credits}`} className="seal-pop tabular hidden rounded-full bg-gold px-3 py-1.5 font-display text-sm text-ink sm:inline-flex">
              {me.credits} Credits
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
