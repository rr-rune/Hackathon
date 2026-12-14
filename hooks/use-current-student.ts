"use client";

/**
 * hooks/use-current-student.ts — the "I am:" profile picker state.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 *
 * There is no real login in the prototype (CLAUDE.md Section 3 rule 5). The user
 * picks who they are from a dropdown. We remember the choice in localStorage so a
 * refresh keeps the same profile. Defaults to Ana for the demo script.
 *
 * useSyncExternalStore is React's built-in way to read a browser store
 * (localStorage) safely during server rendering and hydration.
 */

import { useSyncExternalStore } from "react";

const KEY = "peerlink:current-student";
const EVENT = "peerlink:student-changed";
export const DEFAULT_STUDENT_ID = "stu-ana";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const read = () => window.localStorage.getItem(KEY) ?? DEFAULT_STUDENT_ID;

export function useCurrentStudent() {
  // On the server there is no localStorage, so render Ana first.
  const studentId = useSyncExternalStore(subscribe, read, () => DEFAULT_STUDENT_ID);

  const setStudentId = (id: string) => {
    window.localStorage.setItem(KEY, id);
    window.dispatchEvent(new Event(EVENT));
  };

  return { studentId, setStudentId };
}
