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
 * Layout:
 *   wide screens (xl) → Browse on the left; right rail = Calendar, Organizations, Sessions
 *   tablet / laptop   → Browse first, then the rail panels in two columns underneath
 *   phone             → one column: Browse, Sessions, Calendar, Organizations
 *                       (Sessions moves up on phones: it holds the Confirm button)
 */
import { useState } from "react";
import { getMatches, getOrgs, getSessions } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { BrowseSection } from "./browse-section";
import { CalendarPanel } from "./calendar-panel";
import { OrgsPanel } from "./orgs-panel";
import { SessionsPanel } from "./sessions-panel";

export function HomePage() {
  const { people, me: maybeMe, myId, refresh, version } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists

  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const sessions = useAsync(() => getSessions({ studentId: myId }), [myId, version]);
  const orgs = useAsync(() => getOrgs(), []);

  const peers = usePeerModals();
  const [day, setDay] = useState<string | null>(null); // calendar pick → filters Sessions

  return (
    <>
      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start xl:gap-8">
        <BrowseSection me={me} people={people} matches={matches} onRequest={peers.request} onView={peers.view} />

        <aside aria-label="Calendar, organizations and sessions" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-1">
          <div className="order-2 md:order-none">
            <CalendarPanel sessions={sessions.data?.sessions ?? []} selected={day} onSelect={setDay} />
          </div>
          <div className="order-3 md:order-none">
            <OrgsPanel me={me} state={orgs} />
          </div>
          <div className="order-1 md:order-none md:col-span-2 xl:col-span-1">
            <SessionsPanel me={me} people={people} state={sessions} day={day} onClearDay={() => setDay(null)} onChanged={refresh} />
          </div>
        </aside>
      </div>

      {peers.modals}
    </>
  );
}
