/**
 * lib/mock-data.ts — seeded demo data (FRONT-END OWNED)
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * This file stands in for the Supabase database until Pau's API routes are live.
 * The shapes follow CLAUDE.md Section 5 (students, skills, sessions, orgs) exactly,
 * so swapping to the real backend only changes lib/api.ts, never the UI.
 *
 * Demo script (Section 8) depends on:
 *   - Ana: 3 credits, teaches Python, wants Figma
 *   - Ben: 3 credits, teaches Figma, wants Python
 *
 * Every student starts with 3 credits (Section 3, rule 3).
 * All names and codes are fictional demo data. No real student information.
 */

import type { Org, Session, Skill, Student } from "./api";

export const students: Student[] = [
  {
    id: "stu-ana",
    name: "Ana Reyes",
    program: "BS Computer Science",
    year_level: 2,
    bio: "Loves automating boring stuff with Python. Wants to make her projects look as good as they work.",
    interests: ["Hackathons", "UI Design", "Coffee chats"],
    nfc_code: "ANA-2401",
    credits: 3,
  },
  {
    id: "stu-ben",
    name: "Ben Santos",
    program: "BS Computer Science",
    year_level: 3,
    bio: "Designs app screens in Figma for org pubs. Trying to learn enough Python to build what he designs.",
    interests: ["UI Design", "Photography", "Hackathons"],
    nfc_code: "BEN-2402",
    credits: 3,
  },
  {
    id: "stu-carla",
    name: "Carla Dizon",
    program: "BS Entertainment & Multimedia Computing",
    year_level: 3,
    bio: "Edits org event videos in Premiere and DaVinci. Happy to show shortcuts that save hours.",
    interests: ["Film", "Photography", "Music"],
    nfc_code: "CAR-2403",
    credits: 3,
  },
  {
    id: "stu-dan",
    name: "Dan Mercado",
    program: "BS Information Technology",
    year_level: 4,
    bio: "Builds full-stack web apps with Next.js. Struggling with Discrete Math proofs, send help.",
    interests: ["Web Dev", "Gaming", "Hackathons"],
    nfc_code: "DAN-2404",
    credits: 3,
  },
  {
    id: "stu-elle",
    name: "Elle Manalang",
    program: "BS Mathematics",
    year_level: 2,
    bio: "Tutors Calculus and Discrete Math for fun. Wants to learn to build a personal site.",
    interests: ["Puzzles", "Coffee chats", "Music"],
    nfc_code: "ELL-2405",
    credits: 3,
  },
  {
    id: "stu-franco",
    name: "Franco Lansang",
    program: "BS Entertainment & Multimedia Computing",
    year_level: 1,
    bio: "Shoots portraits and campus events. Wants to learn video editing for reels.",
    interests: ["Photography", "Film", "Gaming"],
    nfc_code: "FRA-2406",
    credits: 3,
  },
];

/** Skills: one row per (student, name, type), matching the unique constraint in Section 5. */
export const skills: Skill[] = [
  // Ana
  { id: "sk-1", student_id: "stu-ana", name: "Python", type: "teach" },
  { id: "sk-2", student_id: "stu-ana", name: "Git & GitHub", type: "teach" },
  { id: "sk-3", student_id: "stu-ana", name: "Figma", type: "want" },
  // Ben
  { id: "sk-4", student_id: "stu-ben", name: "Figma", type: "teach" },
  { id: "sk-5", student_id: "stu-ben", name: "Python", type: "want" },
  { id: "sk-6", student_id: "stu-ben", name: "Photography", type: "want" },
  // Carla
  { id: "sk-7", student_id: "stu-carla", name: "Video Editing", type: "teach" },
  { id: "sk-8", student_id: "stu-carla", name: "Figma", type: "teach" },
  { id: "sk-9", student_id: "stu-carla", name: "Calculus", type: "want" },
  // Dan
  { id: "sk-10", student_id: "stu-dan", name: "Next.js", type: "teach" },
  { id: "sk-11", student_id: "stu-dan", name: "Python", type: "teach" },
  { id: "sk-12", student_id: "stu-dan", name: "Discrete Math", type: "want" },
  // Elle
  { id: "sk-13", student_id: "stu-elle", name: "Calculus", type: "teach" },
  { id: "sk-14", student_id: "stu-elle", name: "Discrete Math", type: "teach" },
  { id: "sk-15", student_id: "stu-elle", name: "HTML & CSS", type: "want" },
  // Franco
  { id: "sk-16", student_id: "stu-franco", name: "Photography", type: "teach" },
  { id: "sk-17", student_id: "stu-franco", name: "Video Editing", type: "want" },
];

/**
 * Sessions: starts with one request between two non-demo students so the
 * Sessions preview has something to show. Status is "requested", so no credits moved
 * (Ana and Ben stay at 3 for the demo).
 */
export const sessions: Session[] = [
  {
    id: "ses-1",
    teacher_id: "stu-elle",
    learner_id: "stu-dan",
    skill_name: "Discrete Math",
    status: "requested",
    teacher_confirmed_at: null,
    learner_confirmed_at: null,
    scheduled_at: "2026-12-15T08:00:00.000Z", // 4:00 PM Manila
    location: "HAU Library 2F",
    created_at: "2026-12-14T06:00:00.000Z",
  },
];

export const orgs: Org[] = [
  {
    id: "org-loop",
    name: "League of Outstanding Programmers",
    short_name: "LOOP",
    description: "Builds and ships student projects together every semester.",
    recruiting_skills: ["Next.js", "Python", "Figma"],
    logo_url: "/orgs/loop.png",
    apply_url: null,
  },
  {
    id: "org-csc-soc",
    name: "College Student Council – School of Computing",
    short_name: "CSC-SOC",
    description: "School of Computing student council. Runs events like MINDCRAFT.",
    recruiting_skills: ["Video Editing", "Photography"],
    logo_url: "/orgs/csc-soc.png",
    apply_url: null,
  },
  {
    id: "org-code-geeks",
    name: "Code Geeks",
    short_name: "CG",
    description: "Peer coding sessions, study jams, and hackathon teams.",
    recruiting_skills: ["Figma", "Video Editing"],
    logo_url: "/orgs/code-geeks.png",
    apply_url: null,
  },
];

/* ------------------------------------------------------------------ */
/* UI-only preview data (NOT part of the Section 5 data model).        */
/* The backend does not need to store these; they only decorate the    */
/* homepage until real features exist.                                 */
/* ------------------------------------------------------------------ */

/** Students shown in the "Active on Campus Now" strip. */
export const activeNowIds: string[] = ["stu-ben", "stu-elle", "stu-franco"];

/** Suggested meetup slots for the Session Scheduling preview. */
export const suggestedSlots = [
  { id: "slot-1", place: "HAU Library 2F", when: "Today · 4:00 PM" },
  { id: "slot-2", place: "SJH Lobby study tables", when: "Tomorrow · 10:00 AM" },
  { id: "slot-3", place: "PGN 3F hallway benches", when: "Tomorrow · 1:00 PM" },
];
