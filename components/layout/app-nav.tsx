"use client";

/**
 * components/layout/app-nav.tsx — main navigation.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *   Phone/tablet: floating rounded bar at the bottom, lifted above the iOS home
 *                 indicator / Android gesture bar with env(safe-area-inset-bottom).
 *   Desktop (lg): a sticky left sidebar.
 *
 * Tap / Connect is a real page (/tap). The others still jump to homepage sections.
 * TODO(frontend): point Matches, Sessions and My Profile at their pages (Steps 2B, 2C).
 */
import { CalendarClock, Home, Nfc, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";

export type NavKey = "home" | "connect" | "matches" | "sessions" | "profile";

const items: { key: NavKey; label: string; href: string; Icon: typeof Home }[] = [
  { key: "home", label: "Home", href: "/", Icon: Home },
  { key: "connect", label: "Tap / Connect", href: "/tap", Icon: Nfc },
  { key: "matches", label: "Matches", href: "/#matches", Icon: Sparkles },
  { key: "sessions", label: "Sessions", href: "/#sessions", Icon: CalendarClock },
  { key: "profile", label: "My Profile", href: "/#pass", Icon: UserRound },
];

export function AppNav({ active, onSelect }: { active: NavKey; onSelect: (k: NavKey) => void }) {
  const handle = (k: NavKey) => () => onSelect(k);

  return (
    <>
      {/* Phone / tablet: floating bottom bar */}
      <nav aria-label="Main" className="bottom-safe fixed inset-x-3 z-40 lg:hidden">
        <ul className="mx-auto flex max-w-md items-stretch justify-between rounded-2xl border border-line bg-card/95 p-1.5 shadow-lg backdrop-blur">
          {items.map(({ key, label, href, Icon }) => {
            const on = active === key;
            return (
              <li key={key} className="flex-1">
                <Link
                  href={href}
                  onClick={handle(key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold leading-tight ${
                    on ? "bg-maroon text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-center">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Desktop: sidebar */}
      <nav aria-label="Main" className="sticky top-20 hidden self-start lg:block">
        <ul className="grid gap-1">
          {items.map(({ key, label, href, Icon }) => {
            const on = active === key;
            return (
              <li key={key}>
                <Link
                  href={href}
                  onClick={handle(key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                    on ? "bg-maroon text-white" : "text-muted hover:bg-card hover:text-ink"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
