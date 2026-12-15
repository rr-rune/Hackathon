"use client";

/**
 * components/layout/app-nav.tsx — main navigation.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *   Phone/tablet: floating rounded bar at the bottom, lifted above the iOS home
 *                 indicator / Android gesture bar with env(safe-area-inset-bottom).
 *   Desktop (lg): a sticky left sidebar with one "Explore" group covering every page,
 *                 from Home down to Organizations.
 *
 * Phones show the five everyday screens in the bottom bar; Directory and
 * Organizations are linked from the homepage sections on phones.
 */
import { CalendarClock, Flag, Home, Nfc, Sparkles, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";

export type NavKey = "home" | "connect" | "matches" | "sessions" | "profile" | "directory" | "orgs";

type Item = { key: NavKey; label: string; href: string; Icon: typeof Home };

const main: Item[] = [
  { key: "home", label: "Home", href: "/", Icon: Home },
  { key: "connect", label: "Tap / Connect", href: "/tap", Icon: Nfc },
  { key: "matches", label: "Matches", href: "/matches", Icon: Sparkles },
  { key: "sessions", label: "Sessions", href: "/sessions", Icon: CalendarClock },
  { key: "profile", label: "My Profile", href: "/profile", Icon: UserRound },
];
const more: Item[] = [
  { key: "directory", label: "Directory", href: "/directory", Icon: UsersRound },
  { key: "orgs", label: "Organizations", href: "/orgs", Icon: Flag },
];
const all: Item[] = [...main, ...more];

/** Which nav item a URL belongs to. */
export function navKeyFor(pathname: string): NavKey {
  const hit = all.find((i) => i.href !== "/" && pathname.startsWith(i.href));
  return hit?.key ?? "home";
}

function SideLink({ item: { label, href, Icon }, on }: { item: Item; on: boolean }) {
  return (
    <li>
      <Link
        href={href}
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
}

export function AppNav({ active }: { active: NavKey }) {
  return (
    <>
      {/* Phone / tablet: floating bottom bar */}
      <nav aria-label="Main" className="bottom-safe fixed inset-x-3 z-40 lg:hidden">
        <ul className="mx-auto flex max-w-md items-stretch justify-between glass rounded-[1.4rem] p-1.5 shadow-lift">
          {main.map(({ key, label, href, Icon }) => {
            const on = active === key;
            return (
              <li key={key} className="flex-1">
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors duration-200 text-[11px] font-semibold leading-tight ${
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

      {/* Desktop: sidebar. One Explore group holds every page, Home to Organizations. */}
      <nav aria-labelledby="explore-label" className="sticky top-20 hidden self-start lg:block">
        <p id="explore-label" className="mb-2 px-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          Explore
        </p>
        <ul className="grid gap-1">
          {all.map((item) => (
            <SideLink key={item.key} item={item} on={active === item.key} />
          ))}
        </ul>
      </nav>
    </>
  );
}
