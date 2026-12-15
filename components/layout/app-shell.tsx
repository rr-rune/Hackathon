"use client";

/**
 * components/layout/app-shell.tsx — the frame around every page in app/(pages)/.
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 *
 * Renders the top bar, the bottom bar / sidebar navigation and the skip link, loads the
 * student list once, and shares it with pages via useApp(). Pages only render their own content.
 *
 * "Who am I" comes from one of two places:
 *   login mode (default)                        → the logged-in student, from GET /api/me
 *                                                 (Supabase login or the prototype login cookie)
 *   demo mode  (NEXT_PUBLIC_REQUIRE_LOGIN=false) → the "I am:" dropdown, saved in localStorage
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { getMe, isLive, LOGIN_REQUIRED, type Student } from "@/lib/api";
import { useAsync } from "@/hooks/use-async";
import { AppContext } from "@/hooks/use-app";
import { useCurrentStudent } from "@/hooks/use-current-student";
import { useDirectory } from "@/hooks/use-directory";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { ToastProvider } from "@/components/motion/toast";
import { readDemoSession } from "@/lib/demo-session";
import { useSpotlight } from "@/components/motion/spotlight";
import { useOrgLedger } from "@/lib/org-credits";
import { AppNav, navKeyFor } from "./app-nav";
import { TopBar } from "./top-bar";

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

  // Which login this browser has right now. Next.js keeps this shell alive (hidden) while
  // you're on /login, so after "Log out → log in as Ben" it must notice the new login
  // and ask again, instead of showing Ana's data for a moment.
  const session = useSyncExternalStore(noSubscribe, sessionKey, () => "");

  // Login mode: ask the server who is logged in (again whenever the login changes).
  // Demo mode: nothing to ask.
  const login = useAsync<{ student: Student } | null>(
    () => (LOGIN_REQUIRED ? getMe() : Promise.resolve({ ok: true, code: "OK" as const, message: "Demo mode", data: null })),
    [session],
  );

  const loggedInId = login.refreshing ? undefined : login.data?.student.id; // never the previous login's id
  // Reload the list once we know who you are: a profile created on its first login
  // may not have been in the list fetched a moment earlier.
  const directory = useDirectory(version, LOGIN_REQUIRED ? loggedInId : undefined);
  const rawPeople = directory.data ?? [];
  // Login mode: always the logged-in student (with fresh credits from the list).
  // Demo mode: the dropdown choice; if that id isn't in the list (real database ids
  // differ from mock ids), fall back to Ana, then to the first student.
  const rawMe = LOGIN_REQUIRED
    ? rawPeople.find((p) => p.id === loggedInId)
    : rawPeople.find((p) => p.id === studentId) ?? rawPeople.find((p) => p.name.toLowerCase().startsWith("ana")) ?? rawPeople[0];
  const myId = rawMe?.id ?? loggedInId ?? studentId;

  // DEMO (Dec 15): credits now come only from organizations. Org credits earned/spent in
  // this browser (lib/org-credits.ts) are added to my database balance everywhere.
  const { net: orgNet } = useOrgLedger(myId);
  const people = orgNet ? rawPeople.map((p) => (p.id === myId ? { ...p, credits: p.credits + orgNet } : p)) : rawPeople;
  const me = people.find((p) => p.id === rawMe?.id);

  // Motion: the cursor-following light on .bento cards, and a short cross-fade + glide
  // of the content whenever the page changes (skipped with "reduce motion").
  useSpotlight();
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    mainRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [pathname]);


  return (
    <AppContext.Provider value={{ people, me, myId, setStudentId, refresh, version, live }}>
      <ToastProvider>
      <div id="top" className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-maroon focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        {/* Desktop: fixed sidebar on the left (from AppNav); everything else sits to its right */}
        {/* key: a new login gets a fresh nav (its Log out button not stuck on "Logging out…") */}
        <AppNav key={myId} active={navKeyFor(pathname)} loginMode={LOGIN_REQUIRED} />

        {/* overflow-x-clip: nothing can make the page scroll sideways (clip keeps the top bar sticky) */}
        <div className="relative min-w-0 overflow-x-clip lg:pl-60">
          <TopBar students={people} currentId={myId} onChange={setStudentId} live={live} loginMode={LOGIN_REQUIRED} />

          <div className="mx-auto max-w-[1440px] px-4 pb-36 pt-5 lg:px-8 lg:pb-12 lg:pt-7">
          <main ref={mainRef} id="main" tabIndex={-1} className="min-w-0 focus:outline-none">
            {(directory.status === "loading" || login.status === "loading" || login.refreshing || (!me && directory.refreshing)) && (
              <SkeletonCards count={3} label="Loading PeerLink" />
            )}
            {directory.status === "error" && <ErrorState message={directory.error} onRetry={directory.reload} />}
            {login.status === "error" && <ErrorState message={login.error} onRetry={login.reload} />}
            {directory.status === "success" && !directory.refreshing && login.status === "success" && !login.refreshing && !me && (
              <EmptyState
                title={LOGIN_REQUIRED ? "We couldn't find your profile" : "No students yet"}
                body={
                  LOGIN_REQUIRED
                    ? "Your account isn't linked to a student profile. Log out and sign up again, or ask the team to link it."
                    : "Once students are added to the database, pick yourself from “I am:” to begin."
                }
              />
            )}
            {me && !login.refreshing && children}
          </main>
          </div>
        </div>
      </div>
      </ToastProvider>
    </AppContext.Provider>
  );
}

/** The login cookies' values (prototype cookie + Supabase's), as one string to compare. */
function sessionKey(): string {
  if (typeof document === "undefined") return "";
  const supabase = document.cookie
    .split("; ")
    .filter((c) => /^sb-.+-auth-token/.test(c))
    .join(";");
  return `${readDemoSession()?.code ?? ""}|${supabase}`;
}
const noSubscribe = () => () => {};
