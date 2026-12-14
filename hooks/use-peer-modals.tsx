"use client";

/**
 * hooks/use-peer-modals.tsx — the "View Profile" and "Request 1-Cr Session" modals,
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 * shared by every page that lists classmates (Home, Matches, Directory).
 *
 *   const peers = usePeerModals();
 *   <PeerCard onRequest={() => peers.request(p, m)} onView={() => peers.view(p, m)} />
 *   {peers.modals}
 */
import { useState } from "react";
import type { Match } from "@/lib/api";
import { useApp } from "./use-app";
import type { StudentWithSkills } from "./use-directory";
import { ProfileModal } from "@/components/home/profile-modal";
import { RequestModal } from "@/components/home/request-modal";

type Open = { peer: StudentWithSkills; match?: Match } | null;

export function usePeerModals() {
  const { me, refresh } = useApp();
  const [requestFor, setRequestFor] = useState<Open>(null);
  const [viewing, setViewing] = useState<Open>(null);

  const request = (peer: StudentWithSkills, match?: Match) => {
    setViewing(null);
    setRequestFor({ peer, match });
  };
  const view = (peer: StudentWithSkills, match?: Match) => setViewing({ peer, match });

  const modals = me ? (
    <>
      {/* New key per peer → the modal starts fresh each time */}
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
        onRequest={() => viewing && request(viewing.peer, viewing.match)}
      />
    </>
  ) : null;

  return { request, view, modals };
}
