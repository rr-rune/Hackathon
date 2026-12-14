"use client";

/**
 * components/home/home-page.tsx — the PeerLink homepage (Step 1).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Owns the page state and passes data down to each section:
 *   - who "I am" (useCurrentStudent)
 *   - students + skills (useDirectory), matches, sessions, orgs (useAsync + lib/api.ts)
 *   - which preview modal is open
 * `version` bumps after anything changes (session requested/confirmed) so every
 * section reloads and shows fresh credits.
 *
 * Layout: phone = one column, sections ordered by importance; desktop (lg) =
 * left sidebar nav + main column + right rail.
 */
import { useState } from "react";
import { getMatches, getOrgs, getSessions, previewData, type Match } from "@/lib/api";
import { useActiveSection } from "@/hooks/use-active-section";
import { useAsync } from "@/hooks/use-async";
import { useCurrentStudent } from "@/hooks/use-current-student";
import { useDirectory, type StudentWithSkills } from "@/hooks/use-directory";
import { AppNav, type NavKey } from "@/components/layout/app-nav";
import { TopBar } from "@/components/layout/top-bar";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { CampusPassCard } from "./campus-pass-card";
import { ConnectModal } from "./connect-modal";
import { DirectoryFeed } from "./directory-feed";
import { OrgDiscovery } from "./org-discovery";
import { ProfileModal } from "./profile-modal";
import { RequestModal } from "./request-modal";
import { SessionsPreview } from "./sessions-preview";
import { SmartMatches } from "./smart-matches";
import { TapConnectPreview } from "./tap-connect-preview";

const SECTION_TO_NAV: Record<string, NavKey> = { pass: "home", connect: "connect", matches: "matches", sessions: "sessions" };

export function HomePage() {
  const { studentId, setStudentId } = useCurrentStudent();
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);

  const directory = useDirectory(version);
  const people = directory.data ?? [];

  // Who "I am". If the saved id isn't in the list (e.g. the real database uses
  // different ids than the mock data), fall back to Ana, then to the first student.
  const me =
    people.find((p) => p.id === studentId) ??
    people.find((p) => p.name.toLowerCase().startsWith("ana")) ??
    people[0];
  const myId = me?.id ?? studentId;

  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const sessions = useAsync(() => getSessions({ studentId: myId }), [myId, version]);
  const orgs = useAsync(() => getOrgs(), []);

  // `n` counts opens; used as a React key so the modal starts fresh every time.
  const [connect, setConnect] = useState({ open: false, focusCode: false, n: 0 });
  const [requestFor, setRequestFor] = useState<{ peer: StudentWithSkills; match?: Match } | null>(null);
  const [viewing, setViewing] = useState<{ peer: StudentWithSkills; match?: Match } | null>(null);

  // Highlight the nav item for the section in view (pass → Home).
  const [nav, setNav] = useActiveSection<NavKey>(SECTION_TO_NAV, "home", !!me);

  const matchList = matches.data?.matches ?? [];
  const top = matchList[0];

  const openTap = () => setConnect((c) => ({ open: true, focusCode: false, n: c.n + 1 }));
  const openCode = () => setConnect((c) => ({ open: true, focusCode: true, n: c.n + 1 }));
  const onRequest = (peer: StudentWithSkills, match?: Match) => {
    setViewing(null);
    setRequestFor({ peer, match });
  };
  const onView = (peer: StudentWithSkills, match?: Match) => setViewing({ peer, match });

  return (
    <div id="top" className="min-h-dvh">
      {/* Keyboard users can jump past the header and nav */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-maroon focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <TopBar students={people} currentId={myId} onChange={setStudentId} />

      <div className="mx-auto max-w-7xl px-4 pb-36 pt-5 lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pb-12">
        <AppNav
          active={nav}
          onSelect={setNav}
          onTap={() => {
            openTap();
          }}
        />

        <main id="main" tabIndex={-1} className="min-w-0 focus:outline-none">
          {directory.status === "loading" && <SkeletonCards count={3} label="Loading PeerLink" />}
          {directory.status === "error" && <ErrorState message={directory.error} onRetry={directory.reload} />}
          {directory.status === "success" && !me && (
            <EmptyState title="No students yet" body="Once students are added to the database, pick yourself from “I am:” to begin." />
          )}

          {me && (
            // Phone: one flex column, sections ordered with order-*.
            // Desktop: two-column grid; `contents` wrappers become real columns.
            <div className="flex min-w-0 flex-col gap-7 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
              <div className="contents lg:flex lg:flex-col lg:gap-10">
                <div className="order-1 lg:order-none">
                  <CampusPassCard me={me} onTap={openTap} onCode={openCode} />
                </div>
                <div className="order-3 lg:order-none">
                  <SmartMatches state={matches} people={people} activeIds={previewData.activeNowIds} onRequest={onRequest} onView={onView} />
                </div>
                <div className="order-5 lg:order-none">
                  <DirectoryFeed me={me} people={people} matches={matchList} activeIds={previewData.activeNowIds} onRequest={onRequest} onView={onView} />
                </div>
              </div>

              <aside aria-label="Tap, sessions and orgs" className="contents lg:sticky lg:top-20 lg:flex lg:flex-col lg:gap-6">
                <div id="connect" className="order-2 scroll-mt-24 lg:order-none">
                  <TapConnectPreview me={me} top={top} onTry={openTap} />
                </div>
                <div className="order-4 lg:order-none">
                  <SessionsPreview me={me} people={people} state={sessions} slots={previewData.suggestedSlots} onChanged={refresh} />
                </div>
                <div className="order-6 lg:order-none">
                  <OrgDiscovery me={me} state={orgs} />
                </div>
              </aside>
            </div>
          )}
        </main>
      </div>

      {me && (
        <>
          <ConnectModal
            key={connect.n}
            open={connect.open}
            focusCode={connect.focusCode}
            onClose={() => setConnect((c) => ({ ...c, open: false }))}
            me={me}
            demoCode={top?.student.nfc_code}
            onChanged={refresh}
          />
          <RequestModal
            key={requestFor?.peer.id ?? "none"}
            peer={requestFor?.peer ?? null}
            me={me}
            suggested={requestFor?.match?.theyTeachYouWant[0]}
            onClose={() => setRequestFor(null)}
            onChanged={refresh}
          />
          <ProfileModal
            peer={viewing?.peer ?? null}
            match={viewing?.match}
            onClose={() => setViewing(null)}
            onRequest={() => viewing && onRequest(viewing.peer, viewing.match)}
          />
        </>
      )}
    </div>
  );
}
