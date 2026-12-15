"use client";

/**
 * components/home/home-page.tsx — the PeerLink homepage (dashboard layout, Dec 15).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * The top bar, sidebar and student list come from the app shell (useApp).
 * This page loads its own extras and passes them to each section:
 *   - matches, sessions, orgs (useAsync + lib/api.ts)
 *   - the profile/request modals (usePeerModals)
 * After a change (session requested/confirmed) `refresh()` bumps `version`, so every
 * section reloads and shows fresh credits.
 *
 * Layout: four stat tiles on top (StatTiles), then
 *   wide screens (xl) → Browse on the left; right rail = Calendar, Organizations, Sessions
 *   tablet / laptop   → Browse first, then the rail panels in two columns underneath
 *   phone             → one column: Browse, Sessions, Calendar, Organizations
 *                       (Sessions moves up on phones: it holds the Confirm button)
 */
import { useState, type CSSProperties } from "react";
import { getMatches, getOrgs, getSessions } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { BrowseSection } from "./browse-section";
import { CalendarPanel } from "./calendar-panel";
import { OrgsPanel } from "./orgs-panel";
import { SessionsPanel } from "./sessions-panel";
import { StatTiles } from "./stat-tiles";
import { needsMe } from "@/components/sessions/session-slip";

export function HomePage() {
  const { people, me: maybeMe, myId, refresh, version } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists

  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const sessions = useAsync(() => getSessions({ studentId: myId }), [myId, version]);
  const orgs = useAsync(() => getOrgs(), []);

  const peers = usePeerModals();
  const [day, setDay] = useState<string | null>(null); // calendar pick → filters Sessions

  // Numbers for the four tiles at the top, from data already loaded above.
  const all = sessions.data?.sessions ?? [];
  const stats = {
    credits: me.credits,
    matches: (matches.data?.matches ?? []).filter((m) => m.score > 0).length,
    needsYou: all.filter((s) => needsMe(s, me.id)).length,
    completed: all.filter((s) => s.status === "completed").length,
    total: all.filter((s) => s.status !== "cancelled").length,
  };
  const at = (i: number) => ({ "--i": i }) as CSSProperties; // stagger position

  return (
    <>
      <h1 className="sr-only">PeerLink home</h1>
      <StatTiles stats={stats} />

      <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start xl:gap-8">
        <div className="rise min-w-0" style={at(2)}>
          <BrowseSection me={me} people={people} matches={matches} onRequest={peers.request} onView={peers.view} />
        </div>

        <aside aria-label="Calendar, organizations and sessions" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-1">
          <div className="rise order-2 md:order-none" style={at(3)}>
            <CalendarPanel sessions={sessions.data?.sessions ?? []} selected={day} onSelect={setDay} />
          </div>
          <div className="rise order-3 md:order-none" style={at(4)}>
            <OrgsPanel me={me} state={orgs} />
          </div>
          <div className="rise order-1 md:order-none md:col-span-2 xl:col-span-1" style={at(5)}>
            <SessionsPanel me={me} people={people} state={sessions} day={day} onClearDay={() => setDay(null)} onChanged={refresh} />
          </div>
        </aside>
      </div>

      {peers.modals}
    </>
  );
}
