"use client";

/**
 * components/home/home-page.tsx — the PeerLink homepage.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * The top bar, nav and student list come from the app shell (useApp).
 * This page loads its own extras and passes them to each section:
 *   - matches, sessions, orgs (useAsync + lib/api.ts)
 *   - which preview modal is open
 * After a change (session requested/confirmed) `refresh()` bumps `version`, so every
 * section reloads and shows fresh credits.
 *
 * Layout: phone = one column, sections ordered by importance; desktop (lg) =
 * main column + right rail (the sidebar nav comes from the shell).
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getMatches, getOrgs, getSessions, previewData, type Match } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { CampusPassCard } from "./campus-pass-card";
import { DirectoryFeed } from "./directory-feed";
import { OrgDiscovery } from "./org-discovery";
import { ProfileModal } from "./profile-modal";
import { RequestModal } from "./request-modal";
import { SessionsPreview } from "./sessions-preview";
import { SmartMatches } from "./smart-matches";
import { TapConnectPreview } from "./tap-connect-preview";

export function HomePage() {
  const router = useRouter();
  const { people, me: maybeMe, myId, refresh, version } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists

  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const sessions = useAsync(() => getSessions({ studentId: myId }), [myId, version]);
  const orgs = useAsync(() => getOrgs(), []);

  const [requestFor, setRequestFor] = useState<{ peer: StudentWithSkills; match?: Match } | null>(null);
  const [viewing, setViewing] = useState<{ peer: StudentWithSkills; match?: Match } | null>(null);

  const matchList = matches.data?.matches ?? [];
  const top = matchList[0];

  // Hero buttons open the real Tap / Connect screen.
  const openTap = () => router.push("/tap");
  const openCode = () => router.push("/tap?enter=code");
  const onRequest = (peer: StudentWithSkills, match?: Match) => {
    setViewing(null);
    setRequestFor({ peer, match });
  };
  const onView = (peer: StudentWithSkills, match?: Match) => setViewing({ peer, match });

  return (
    <>
      {/* Phone: one flex column, sections ordered with order-*.
          Desktop: two-column grid; `contents` wrappers become real columns. */}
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
  );
}
