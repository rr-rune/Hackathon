"use client";

/**
 * lib/org-credits.ts — DEMO of org-issued credits (Dec 15, approved by rune).
 * OWNER: Front end
 *
 * The new rule: classmates can't give each other credits any more (two friends could
 * farm them). Only organizations and councils award credits, when a student attends
 * their workshop as a TUTEE or helps run it as a TUTOR. Students spend credits on
 * REWARDS each org chooses to offer.
 *
 * PROTOTYPE ONLY: orgs don't have their own logins yet, so the workshops and rewards
 * below are sample data, and "Org confirms attendance" is a demo button. The balance
 * is kept in this browser (localStorage), added on top of the student's database
 * credits by the app shell. In the real version the org confirms from its own account
 * and the server records it.
 */
import { useCallback, useSyncExternalStore } from "react";

export type Role = "tutee" | "tutor";
export type Workshop = { id: string; title: string; when: string; where: string; tuteeCredits: number; tutorCredits: number };
export type Reward = { id: string; title: string; cost: number };

/** Sample workshops and rewards, keyed by the org's short name (works for mock and live ids). */
export const ORG_PROGRAMS: Record<string, { workshops: Workshop[]; rewards: Reward[] }> = {
  LOOP: {
    workshops: [
      { id: "loop-py", title: "Python for Beginners", when: "Thu, Dec 18 · 3:00 PM", where: "SJH-201", tuteeCredits: 1, tutorCredits: 2 },
      { id: "loop-next", title: "Ship a Next.js app in 2 hours", when: "Sat, Dec 20 · 10:00 AM", where: "PGN-311", tuteeCredits: 1, tutorCredits: 2 },
    ],
    rewards: [
      { id: "loop-shirt", title: "LOOP shirt", cost: 5 },
      { id: "loop-priority", title: "Priority slot at the next hackathon", cost: 3 },
    ],
  },
  "CSC-SOC": {
    workshops: [{ id: "csc-video", title: "Video Editing Review Session", when: "Fri, Dec 19 · 1:00 PM", where: "SJH-305", tuteeCredits: 1, tutorCredits: 2 }],
    rewards: [{ id: "csc-cert", title: "Certificate of peer tutoring", cost: 2 }],
  },
  CG: {
    workshops: [{ id: "cg-figma", title: "Figma Study Jam", when: "Mon, Dec 22 · 4:00 PM", where: "Library 2F", tuteeCredits: 1, tutorCredits: 2 }],
    rewards: [{ id: "cg-sticker", title: "Code Geeks sticker pack", cost: 1 }],
  },
};

/**
 * Which of our three orgs this is ("LOOP" | "CSC-SOC" | "CG"), matched loosely on the
 * short name OR the full name, so it works whatever the live database rows look like.
 */
export function orgKey(org: { short_name?: string | null; name: string }): "LOOP" | "CSC-SOC" | "CG" | null {
  const text = `${org.short_name ?? ""} ${org.name}`.toLowerCase();
  if (/\bloop\b|outstanding programmers/.test(text)) return "LOOP";
  if (/csc|council/.test(text)) return "CSC-SOC";
  if (/code ?geeks|\bcg\b/.test(text)) return "CG";
  return null;
}

/** Logo files in public/orgs/, used when the database row has no logo_url. */
export const ORG_LOGOS: Record<string, string> = { LOOP: "/orgs/loop.png", "CSC-SOC": "/orgs/csc-soc.png", CG: "/orgs/code-geeks.png" };

export const programFor = (org: { short_name?: string | null; name: string }) =>
  ORG_PROGRAMS[orgKey(org) ?? ""] ?? { workshops: [], rewards: [] };

const ALL_WORKSHOPS = Object.values(ORG_PROGRAMS).flatMap((p) => p.workshops);
const ALL_REWARDS = Object.values(ORG_PROGRAMS).flatMap((p) => p.rewards);

type Ledger = { roles: Record<string, Role>; attended: Record<string, true>; redeemed: Record<string, true> };
const EMPTY: Ledger = { roles: {}, attended: {}, redeemed: {} };
const key = (studentId: string) => `peerlink-org-ledger:${studentId}`;

// Tiny store over localStorage so every component sees changes at once.
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const cache = new Map<string, { raw: string | null; value: Ledger }>();
function read(studentId: string): Ledger {
  if (!studentId || typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key(studentId));
  } catch {
    // storage blocked: empty ledger
  }
  const hit = cache.get(studentId);
  if (hit && hit.raw === raw) return hit.value; // same object → no extra re-renders
  let value = EMPTY;
  try {
    value = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache.set(studentId, { raw, value });
  return value;
}
function write(studentId: string, next: Ledger) {
  try {
    localStorage.setItem(key(studentId), JSON.stringify(next));
  } catch {
    // storage blocked: change is lost on reload
  }
  listeners.forEach((fn) => fn());
}

/** Credits earned from orgs minus credits spent on rewards. */
export function netCredits(l: Ledger) {
  const earned = ALL_WORKSHOPS.filter((w) => l.attended[w.id]).reduce(
    (sum, w) => sum + (l.roles[w.id] === "tutor" ? w.tutorCredits : w.tuteeCredits),
    0,
  );
  const spent = ALL_REWARDS.filter((r) => l.redeemed[r.id]).reduce((sum, r) => sum + r.cost, 0);
  return earned - spent;
}

export function useOrgLedger(studentId: string) {
  const ledger = useSyncExternalStore(subscribe, () => read(studentId), () => EMPTY);
  const update = useCallback((fn: (l: Ledger) => Ledger) => write(studentId, fn(read(studentId))), [studentId]);
  return {
    ledger,
    net: netCredits(ledger),
    /** Sign up for a workshop as tutee or tutor (or switch role before it's confirmed). */
    join: (id: string, role: Role) => update((l) => ({ ...l, roles: { ...l.roles, [id]: role } })),
    /** DEMO: what the org would press from its own account after the workshop. */
    confirm: (id: string) => update((l) => ({ ...l, attended: { ...l.attended, [id]: true } })),
    redeem: (id: string) => update((l) => ({ ...l, redeemed: { ...l.redeemed, [id]: true } })),
  };
}
