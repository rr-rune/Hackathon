"use client";

/**
 * components/layout/app-nav.tsx — main navigation.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 *   Phone/tablet: floating rounded bar at the bottom, lifted above the iOS home
 *                 indicator / Android gesture bar with env(safe-area-inset-bottom).
 *   Desktop (lg): a sticky left sidebar.
 *
 * For Step 1 the items scroll to homepage sections (or open the Tap modal).
 * TODO(frontend): swap the hrefs to real routes (/connect, /matches, ...) when those pages exist.
 */
import { CalendarClock, Home, Nfc, Sparkles, UserRound } from "lucide-react";

export type NavKey = "home" | "connect" | "matches" | "sessions" | "profile";

const items: { key: NavKey; label: string; href: string; Icon: typeof Home }[] = [
  { key: "home", label: "Home", href: "#top", Icon: Home },
  { key: "connect", label: "Tap / Connect", href: "#connect", Icon: Nfc },
  { key: "matches", label: "Matches", href: "#matches", Icon: Sparkles },
  { key: "sessions", label: "Sessions", href: "#sessions", Icon: CalendarClock },
  { key: "profile", label: "My Profile", href: "#pass", Icon: UserRound },
];

export function AppNav({
  active,
  onSelect,
  onTap,
}: {
  active: NavKey;
  onSelect: (k: NavKey) => void;
  onTap: () => void; // "Tap / Connect" opens the connect preview
}) {
  const handle = (k: NavKey) => (e: React.MouseEvent) => {
    onSelect(k);
    if (k === "connect") {
      e.preventDefault();
      onTap();
    }
  };

  return (
    <>
      {/* Phone / tablet: floating bottom bar */}
      <nav aria-label="Main" className="bottom-safe fixed inset-x-3 z-40 lg:hidden">
        <ul className="mx-auto flex max-w-md items-stretch justify-between rounded-2xl border border-line bg-card/95 p-1.5 shadow-lg backdrop-blur">
          {items.map(({ key, label, href, Icon }) => {
            const on = active === key;
            return (
              <li key={key} className="flex-1">
                <a
                  href={href}
                  onClick={handle(key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold leading-tight ${
                    on ? "bg-maroon text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-center">{label}</span>
                </a>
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
                <a
                  href={href}
                  onClick={handle(key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                    on ? "bg-maroon text-white" : "text-muted hover:bg-card hover:text-ink"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
