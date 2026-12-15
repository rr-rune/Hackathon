"use client";

/**
 * components/layout/top-bar.tsx — sticky header across the top of the content area.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend) · reworked Dec 15 (redesign/ui-overhaul)
 *
 * Three zones, all vertically centred:
 *   left   → greeting ("Good afternoon, Ana"); on phones the menu button + wordmark
 *   centre → pill search (press "/" to jump into it); opens the Directory with results
 *   right  → credits pill · "needs you" bell · light/dark switch · profile menu, divided by thin lines
 *
 *   login mode → profile menu with My Profile + Log out (CLAUDE.md Section 3 rule 5)
 *   demo mode  → the "I am:" profile switcher (offline mock demo, no accounts)
 *
 * The bell is NOT a notification system (notifications are out of scope, CLAUDE.md
 * Section 2). It only lists sessions that are already waiting for your confirmation.
 */
import { Bell, ChevronDown, Coins, Menu, Moon, Search, Sun, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSessions, type Student } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { PeerLinkEmblem } from "@/components/shared/graphics";
import { Avatar } from "@/components/shared/avatar";
import { programLine } from "@/components/shared/student-line";
import { CountUp } from "@/components/motion/count-up";
import { LogoutButton } from "@/components/layout/logout-button";
import { needsMe } from "@/components/sessions/session-slip";
import { firstName } from "@/components/home/match-reason";
import { MobileDrawer } from "./app-nav";
import { Dropdown } from "./dropdown";
import { useTheme } from "./theme";

/** "Good morning" / "Good afternoon" / "Good evening" from the device clock. */
function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const iconBtn = "tap relative grid size-11 place-items-center rounded-xl border border-line bg-card text-muted hover:border-maroon/30 hover:text-ink";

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
  loginMode?: boolean; // true → show the logged-in student + profile menu instead of the dropdown
}) {
  const router = useRouter();
  const { version } = useApp();
  const [query, setQuery] = useState("");
  const [drawer, setDrawer] = useState(false);
  const { theme, toggle } = useTheme();
  const search = useRef<HTMLInputElement>(null);
  const me = students.find((s) => s.id === currentId);

  // Sessions waiting for me → the bell's list and its dot. Reloads after every change.
  const sessions = useAsync(() => getSessions({ studentId: currentId }), [currentId, version]);
  const waiting = (sessions.data?.sessions ?? []).filter((s) => needsMe(s, currentId));
  const nameOf = (id: string) => firstName(students.find((p) => p.id === id)?.name ?? "Classmate");

  // "/" jumps into the search box (unless you're already typing somewhere).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || t.closest("input, textarea, select, [contenteditable=true]")) return;
      e.preventDefault();
      search.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="settle glass-canvas sticky top-0 z-30 border-b border-line">
      <div className="flex min-h-16 items-center gap-3 px-4 py-2 lg:h-20 lg:gap-6 lg:px-8">
        {/* ---------- Left zone ---------- */}
        {/* Phone: menu button (opens the full nav drawer) + wordmark */}
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className={`${iconBtn} lg:hidden`}>
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <span className="flex items-center gap-2 lg:hidden">
          <PeerLinkEmblem size={26} />
          <span className="hidden font-display text-[1.15rem] text-ink min-[400px]:inline">
            Peer<span className="text-maroon">Link</span>
          </span>
        </span>

        {/* Desktop: greeting. Only rendered once we know who you are (client side),
            so the server never guesses the wrong time of day. */}
        {me && (
          <div className="hidden min-w-0 shrink-0 lg:block">
            <p className="text-sm text-muted">{greeting(new Date().getHours())},</p>
            <p className="truncate text-lg font-bold leading-tight">{firstName(me.name)}</p>
          </div>
        )}

        {/* ---------- Centre zone: search ---------- */}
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
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              ref={search}
              id="top-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a skill or a classmate"
              aria-keyshortcuts="/"
              className="min-h-11 w-full rounded-full border border-line bg-card pl-12 pr-12 text-base transition-colors focus:border-maroon/40"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-xs text-muted" aria-hidden="true">
              /
            </kbd>
          </div>
        </form>

        {/* ---------- Right zone: credits · bell · profile ---------- */}
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0 lg:gap-3">
          {live === false && (
            <span
              title="Showing built-in demo data. Add the Supabase keys to .env.local for live data."
              className="hidden rounded-md border border-dashed border-field px-2 py-1 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-muted 2xl:inline-flex"
            >
              Demo data
            </span>
          )}

          {/* Credits pill → how credits work */}
          {me && (
            <Dropdown
              label={`${me.credits} ${me.credits === 1 ? "credit" : "credits"}. How credits work`}
              buttonClassName="tap tabular inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-card px-3.5 font-display text-sm text-gold-800 hover:border-gold-600"
              panelClassName="p-4"
              button={
                <>
                  <Coins className="size-4" aria-hidden="true" />
                  <CountUp value={me.credits} />
                  <span className="hidden sm:inline">{me.credits === 1 ? "Credit" : "Credits"}</span>
                </>
              }
            >
              {(close) => (
                <>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Learning credits</p>
                  <p className="mt-1 font-display text-3xl">
                    {me.credits} <span className="text-base text-muted">{me.credits === 1 ? "credit" : "credits"}</span>
                  </p>
                  <ul className="mt-3 grid gap-1.5 text-sm">
                    <li>
                      <span className="font-semibold text-teach-fg">+1</span> when you teach a session
                    </li>
                    <li>
                      <span className="font-semibold text-maroon">−1</span> when you learn from someone
                    </li>
                    <li className="text-muted">Credits move only after both of you confirm. No money involved.</li>
                  </ul>
                  <Link href="/sessions" onClick={close} className="tap mt-3 flex min-h-11 items-center justify-center rounded-xl bg-maroon text-sm font-semibold text-white hover:bg-maroon-600">
                    See my sessions
                  </Link>
                </>
              )}
            </Dropdown>
          )}

          {/* Bell → sessions waiting for your confirmation */}
          {me && (
            <Dropdown
              label={waiting.length ? `${waiting.length} ${waiting.length === 1 ? "session needs" : "sessions need"} your confirmation` : "Nothing needs you"}
              buttonClassName={`bell-btn ${iconBtn}`}
              button={
                <>
                  <Bell className="bell-icon size-5" aria-hidden="true" />
                  {waiting.length > 0 && (
                    <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-maroon ring-2 ring-card" aria-hidden="true" />
                  )}
                </>
              }
            >
              {(close) => (
                <>
                  <p className="px-3 pb-1 pt-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Needs you</p>
                  {waiting.length === 0 ? (
                    <p className="px-3 pb-3 pt-1 text-sm text-muted">You&apos;re all caught up. Sessions waiting for your confirmation show up here.</p>
                  ) : (
                    <ul>
                      {waiting.map((s) => {
                        const other = s.teacher_id === currentId ? s.learner_id : s.teacher_id;
                        return (
                          <li key={s.id}>
                            <Link href="/sessions" onClick={close} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-canvas">
                              <Avatar name={nameOf(other)} size="sm" />
                              <span className="min-w-0 text-sm">
                                <span className="block truncate font-semibold">Confirm {s.skill_name}</span>
                                <span className="block truncate text-muted">
                                  {s.teacher_id === currentId ? `You taught ${nameOf(other)}` : `${nameOf(other)} taught you`}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </Dropdown>
          )}

          {/* Light / dark switch */}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={theme === "dark"}
            className={iconBtn}
          >
            {theme === "dark" ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
          </button>

          {loginMode ? (
            me && (
              <Dropdown
                wrapperClassName="lg:border-l lg:border-line lg:pl-3"
                label={`Account menu, signed in as ${me.name}`}
                buttonClassName="tap flex min-h-11 items-center gap-3 rounded-xl px-1 hover:bg-card lg:px-2"
                panelClassName="w-64"
                button={(open) => (
                  <>
                    <Avatar name={me.name} size="sm" />
                    <span className="hidden min-w-0 text-left lg:block">
                      <span className="block max-w-40 truncate text-sm font-bold">{me.name}</span>
                      <span className="block max-w-40 truncate text-xs text-muted">{programLine(me)}</span>
                    </span>
                    <ChevronDown className={`hidden size-4 text-muted transition-transform lg:block ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </>
                )}
              >
                {(close) => (
                  <>
                    <div className="border-b border-line px-3 pb-3 pt-2">
                      <p className="truncate font-bold">{me.name}</p>
                      <p className="truncate text-sm text-muted">{programLine(me)}</p>
                    </div>
                    <Link href="/profile" onClick={close} className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold hover:bg-canvas">
                      <UserRound className="size-5 text-muted" aria-hidden="true" /> My Profile
                    </Link>
                    {/* key: a new login gets a fresh button (not one stuck on "Logging out…") */}
                    <LogoutButton key={currentId} variant="nav" />
                  </>
                )}
              </Dropdown>
            )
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

      {drawer && <MobileDrawer loginMode={loginMode} onClose={() => setDrawer(false)} />}
    </header>
  );
}
