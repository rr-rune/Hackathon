// Row types for the back end (CLAUDE.md Section 5).
//
// Single source of truth for now: we re-use the shapes the front end already
// typed in lib/api.ts ("import type" is erased at build time, so no front-end
// code is bundled into the API). When the shared types/index.ts is created
// (both sides together), change this one line to import from "@/types".
export type { Student, Skill, SkillType, Session, SessionStatus, Org, Match } from "@/lib/api";
