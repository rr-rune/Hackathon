"use client";

/**
 * components/layout/app-shell.tsx — the frame around every page in app/(pages)/.
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 *
 * Renders the top bar ("I am:" picker), the bottom bar / sidebar navigation and the
 * skip link, loads the student list once, and shares it with pages via useApp().
 * Pages only render their own content.
 */
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { isLive } from "@/lib/api";
import { AppContext } from "@/hooks/use-app";
import { useActiveSection } from "@/hooks/use-active-section";
import { useCurrentStudent } from "@/hooks/use-current-student";
import { useDirectory } from "@/hooks/use-directory";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { AppNav, type NavKey } from "./app-nav";
import { TopBar } from "./top-bar";

/** Homepage sections the nav highlights while you scroll (pass → Home). */
const HOME_SECTIONS: Record<string, NavKey> = { pass: "home", connect: "connect", matches: "matches", sessions: "sessions" };
/** Pages that own a nav item outright. */
const PAGE_NAV: Record<string, NavKey> = { "/tap": "connect" };

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { studentId, setStudentId } = useCurrentStudent();
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const [live, setLive] = useState<boolean | undefined>(undefined);

  // Ask once whether Pau's API is reachable (see isLive in lib/api.ts).
  useEffect(() => {
    isLive().then(setLive);
  }, []);

  const directory = useDirectory(version);
  const people = directory.data ?? [];
  // If the saved id isn't in the list (real database ids differ from mock ids),
  // fall back to Ana, then to the first student.
  const me =
    people.find((p) => p.id === studentId) ?? people.find((p) => p.name.toLowerCase().startsWith("ana")) ?? people[0];
  const myId = me?.id ?? studentId;

  const onHome = pathname === "/";
  const [homeSection, setHomeSection] = useActiveSection<NavKey>(HOME_SECTIONS, "home", onHome && !!me);
  const active: NavKey = PAGE_NAV[pathname] ?? (onHome ? homeSection : "home");

  return (
    <AppContext.Provider value={{ people, me, myId, setStudentId, refresh, version, live }}>
      <div id="top" className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-maroon focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <TopBar students={people} currentId={myId} onChange={setStudentId} live={live} />

        <div className="mx-auto max-w-7xl px-4 pb-36 pt-5 lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pb-12">
          <AppNav active={active} onSelect={setHomeSection} />

          <main id="main" tabIndex={-1} className="min-w-0 focus:outline-none">
            {directory.status === "loading" && <SkeletonCards count={3} label="Loading PeerLink" />}
            {directory.status === "error" && <ErrorState message={directory.error} onRetry={directory.reload} />}
            {directory.status === "success" && !me && (
              <EmptyState title="No students yet" body="Once students are added to the database, pick yourself from “I am:” to begin." />
            )}
            {me && children}
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
}
