"use client";

/**
 * hooks/use-app.tsx — data every page needs, shared through React context.
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 *
 * The app shell (components/layout/app-shell.tsx) loads the student list once and
 * works out who "I am". Any page reads it with `useApp()` instead of loading it again:
 *   people   all students with their skills
 *   me       the current student (from the "I am:" picker)
 *   refresh  call after something changes (new session, confirm) so every page reloads
 *   version  a number that goes up on each refresh (use it as a dependency)
 */
import { createContext, useContext } from "react";
import type { StudentWithSkills } from "./use-directory";

export type AppState = {
  people: StudentWithSkills[];
  me: StudentWithSkills | undefined;
  myId: string;
  setStudentId: (id: string) => void;
  refresh: () => void;
  version: number;
  /** true when talking to Pau's API, false on demo data, undefined while checking */
  live: boolean | undefined;
};

export const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp() must be used inside <AppShell>");
  return ctx;
}
