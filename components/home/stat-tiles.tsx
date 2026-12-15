/**
 * components/home/stat-tiles.tsx — the four "at a glance" tiles at the top of Home.
 * OWNER: Front end · Dec 15 (redesign/ui-overhaul)
 *
 * Each tile has the same inside: small icon + label, one big number, a short line
 * under it, and a round ↗ in the corner. The whole tile is a link to the page with
 * the details. Numbers come from data the page already loads (no new API calls).
 */
import { ArrowUpRight, CheckCheck, Coins, PenLine, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CountUp } from "@/components/motion/count-up";

export type Stats = {
  credits: number;
  matches: number; // classmates with any overlap
  needsYou: number; // sessions waiting for your confirmation
  completed: number;
  total: number; // all sessions that weren't cancelled
};

type Tile = { label: string; value: number; sub: string; href: string; Icon: LucideIcon; tint: string; bar?: number };

export function StatTiles({ stats }: { stats: Stats }) {
  const tiles: Tile[] = [
    { label: "Credits", value: stats.credits, sub: "Earned from organizations", href: "/orgs", Icon: Coins, tint: "bg-gold-50" },
    { label: "Matches", value: stats.matches, sub: stats.matches === 1 ? "classmate fits you" : "classmates fit you", href: "/matches", Icon: Sparkles, tint: "bg-maroon-50" },
    {
      label: "Needs you",
      value: stats.needsYou,
      sub: stats.needsYou ? "waiting for your confirmation" : "you're all caught up",
      href: "/sessions",
      Icon: PenLine,
      tint: "bg-want-bg",
    },
    {
      label: "Completed",
      value: stats.completed,
      sub: `of ${stats.total} ${stats.total === 1 ? "session" : "sessions"}`,
      href: "/sessions",
      Icon: CheckCheck,
      tint: "bg-teach-bg",
      bar: stats.total ? stats.completed / stats.total : 0,
    },
  ];

  return (
    <section aria-labelledby="overview-title">
      <h2 id="overview-title" className="sr-only">
        At a glance
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map((t, i) => (
          <li key={t.label} className="rise flex" style={{ "--i": i } as CSSProperties}>
            <Link
              href={t.href}
              className={`bento flex w-full flex-col rounded-3xl border border-line p-4 sm:p-5 ${t.tint}`}
              aria-label={`${t.label}: ${t.value}, ${t.sub}. Open`}
            >
              {/* Header row: icon + label */}
              <span className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-card" aria-hidden="true">
                  <t.Icon className="size-4 text-maroon" />
                </span>
                <span className="text-sm font-semibold">{t.label}</span>
              </span>

              {/* Focal point: one number */}
              <span className="tabular mt-4 font-display text-[2.4rem] leading-none sm:text-[2.8rem]">
                <CountUp value={t.value} />
              </span>
              <span className="mt-1.5 pr-10 text-sm text-muted">{t.sub}</span>
              {t.bar !== undefined && (
                <span className="mr-12 mt-3 block h-1.5 overflow-hidden rounded-full bg-card" aria-hidden="true">
                  <span className="bar-fill block h-full rounded-full bg-teach-fg" style={{ width: `${Math.round(t.bar * 100)}%` }} />
                </span>
              )}

              {/* Corner action */}
              <span className="corner-arrow absolute bottom-4 right-4 grid size-9 place-items-center rounded-full bg-card text-ink shadow-sm" aria-hidden="true">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
