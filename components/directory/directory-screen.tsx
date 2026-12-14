"use client";

/**
 * components/directory/directory-screen.tsx — Browse Directory (/directory), a "Could" feature.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * The full searchable list of classmates (search box with a visible label, category
 * pills, "Active on campus now"). Reuses the homepage DirectoryFeed without a limit.
 * `?q=Figma` pre-fills the search (used by "Find classmates who teach…" on Orgs).
 * Data: the student list the app shell already loaded + getMatches() for the why-notes.
 */
import { useSearchParams } from "next/navigation";
import { getMatches, previewData } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { usePeerModals } from "@/hooks/use-peer-modals";
import { DirectoryFeed } from "@/components/home/directory-feed";
import { PageHeader } from "@/components/shared/page-header";

export function DirectoryScreen() {
  const { me: maybeMe, myId, people, version } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists
  const q = useSearchParams().get("q") ?? "";
  const matches = useAsync(() => getMatches(myId), [myId, version]);
  const peers = usePeerModals();

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <PageHeader
        eyebrow="Directory"
        title="Browse classmates"
        sub={`${people.length - 1} HAU students on PeerLink. Search by skill, name or program.`}
      />
      <DirectoryFeed
        key={q} // a new ?q= starts a fresh search
        me={me}
        people={people}
        matches={matches.data?.matches ?? []}
        activeIds={previewData.activeNowIds}
        onRequest={peers.request}
        onView={peers.view}
        showHeading={false}
        initialQuery={q}
      />
      {peers.modals}
    </div>
  );
}
