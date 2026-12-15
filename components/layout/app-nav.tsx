"use client";

/**
 * components/layout/app-nav.tsx — main navigation.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend) · reworked Dec 15 (dashboard layout)
 *
 *   Phone/tablet: floating rounded bar at the bottom, lifted above the iOS home
 *                 indicator / Android gesture bar with env(safe-area-inset-bottom).
 *   Phone/tablet: also a drawer with every page (MobileDrawer, from the top bar's menu button).
 *   Desktop (lg): a full-height left sidebar fixed to the side of the window
 *                 (layout from the "dashboard" reference): wordmark at the top,
 *                 every page in the middle, My Profile + Log out pinned to the bottom.
 *
 * Phones show the five everyday screens in the bottom bar; Directory and
 * Organizations are reached from the homepage on phones.
 */
import { CalendarClock, Flag, LayoutGrid, Nfc, Sparkles, UserRound, UsersRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PeerLinkEmblem } from "@/components/shared/graphics";
import { LogoutButton } from "./logout-button";

export type NavKey = "home" | "connect" | "matches" | "sessions" | "profile" | "directory" | "orgs";

type Item = { key: NavKey; label: string; href: string; Icon: typeof LayoutGrid };

const home: Item = { key: "home", label: "Home", href: "/", Icon: LayoutGrid };
const connect: Item = { key: "connect", label: "Tap / Connect", href: "/tap", Icon: Nfc };
const matches: Item = { key: "matches", label: "Matches", href: "/matches", Icon: Sparkles };
const sessions: Item = { key: "sessions", label: "Sessions", href: "/sessions", Icon: CalendarClock };
const profile: Item = { key: "profile", label: "My Profile", href: "/profile", Icon: UserRound };
const directory: Item = { key: "directory", label: "Directory", href: "/directory", Icon: UsersRound };
const orgs: Item = { key: "orgs", label: "Organizations", href: "/orgs", Icon: Flag };

/** Phone bottom bar: the five everyday screens. */
const phone: Item[] = [home, connect, matches, sessions, profile];
/** Desktop sidebar: every page; My Profile sits at the bottom with Log out. */
const side: Item[] = [home, connect, matches, sessions, directory, orgs];
const all: Item[] = [...side, profile];

/** Which nav item a URL belongs to. */
export function navKeyFor(pathname: string): NavKey {
  const hit = all.find((i) => i.href !== "/" && pathname.startsWith(i.href));
  return hit?.key ?? "home";
}

function SideLink({ item: { label, href, Icon }, on, onNavigate }: { item: Item; on: boolean; onNavigate?: () => void }) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={on ? "page" : undefined}
        className={`side-link relative z-10 flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors duration-200 ${
          on ? "font-bold text-white" : "font-semibold text-muted hover:bg-canvas hover:text-ink"
        }`}
      >
        <Icon className="side-icon size-5" aria-hidden="true" />
        {label}
      </Link>
    </li>
  );
}

/** The main links with a maroon pill that slides to the active one.
 *  Each link is 44px tall with a 4px gap, so the pill sits at index × 48px. */
function MainLinks({ active, onNavigate }: { active: NavKey; onNavigate?: () => void }) {
  const index = side.findIndex((i) => i.key === active);
  return (
    <ul className="relative grid gap-1">
      <li
        aria-hidden="true"
        className="nav-indicator pointer-events-none absolute inset-x-0 top-0 h-11 rounded-xl bg-maroon shadow-[0_6px_16px_-8px_rgb(122_18_43/0.6)]"
        style={{ transform: `translateY(${Math.max(index, 0) * 48}px)`, opacity: index < 0 ? 0 : 1 }}
      />
      {side.map((item) => (
        <SideLink key={item.key} item={item} on={active === item.key} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

/** Bottom utility zone: My Profile + Log out, split from the main links by a line. */
function UtilityLinks({ active, loginMode, onNavigate }: { active: NavKey; loginMode: boolean; onNavigate?: () => void }) {
  return (
    <ul className="mt-auto grid gap-1 border-t border-line pt-4">
      <li>
        <Link
          href={profile.href}
          onClick={onNavigate}
          aria-current={active === "profile" ? "page" : undefined}
          className={`side-link flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors ${
            active === "profile" ? "bg-maroon font-bold text-white" : "font-semibold text-muted hover:bg-canvas hover:text-ink"
          }`}
        >
          <profile.Icon className="side-icon size-5" aria-hidden="true" />
          {profile.label}
        </Link>
      </li>
      {loginMode && (
        <li>
          <LogoutButton variant="nav" />
        </li>
      )}
    </ul>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex h-20 shrink-0 items-center gap-2.5 px-6" aria-label="PeerLink home">
      <PeerLinkEmblem size={32} />
      <span className="font-display text-[1.5rem] text-ink">
        Peer<span className="text-maroon">Link</span>
      </span>
    </Link>
  );
}

/** Phone/tablet: the whole navigation in a drawer, opened from the top bar's menu button. */
export function MobileDrawer({ loginMode, onClose }: { loginMode: boolean; onClose: () => void }) {
  const active = navKeyFor(usePathname());
  // Escape closes it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button type="button" aria-label="Close menu" onClick={onClose} className="fade-in absolute inset-0 bg-ink/40" />
      <div className="drawer-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-card shadow-2xl">
        <div className="flex items-center justify-between pr-3">
          <Brand />
          <button type="button" onClick={onClose} aria-label="Close menu" className="tap grid size-11 place-items-center rounded-xl text-muted hover:bg-canvas" autoFocus>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Menu" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-6 pt-2">
          <MainLinks active={active} onNavigate={onClose} />
          <UtilityLinks active={active} loginMode={loginMode} onNavigate={onClose} />
        </nav>
      </div>
    </div>
  );
}

export function AppNav({ active, loginMode = true }: { active: NavKey; loginMode?: boolean }) {
  return (
    <>
      {/* Phone / tablet: floating bottom bar */}
      <nav aria-label="Main" className="bottom-safe fixed inset-x-3 z-40 lg:hidden">
        <ul className="mx-auto flex max-w-md items-stretch justify-between glass rounded-[1.4rem] p-1.5 shadow-lift">
          {phone.map(({ key, label, href, Icon }) => {
            const on = active === key;
            return (
              <li key={key} className="flex-1">
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`tap flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold leading-tight ${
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

      {/* Desktop: full-height sidebar on the left edge of the window */}
      <aside className="settle fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-card lg:flex">
        {/* Same height as the top bar, so the wordmark lines up with the greeting */}
        <Brand />
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col px-4 pb-5 pt-3">
          <MainLinks active={active} />
          <UtilityLinks active={active} loginMode={loginMode} />
        </nav>
      </aside>
    </>
  );
}
