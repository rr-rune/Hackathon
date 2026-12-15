/**
 * lib/api.ts — the ONLY way the UI talks to data (FRONT-END OWNED)
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Every function here matches one row of CLAUDE.md Section 6 (API contract) and
 * returns the same envelope the real API will: { ok, code, message, data }.
 *
 * Where the data comes from (decided once, when the page first loads):
 *   live → Pau's real routes in app/api/ (Supabase).
 *   mock → the demo data in lib/mock-data.ts. No database needed; resets on refresh.
 *
 * By default it's AUTOMATIC: we ask GET /api/students once. If Supabase answers
 * (keys in .env.local and the database reachable) → live. Anything else → mock.
 * (We don't use /api/health for this: it's prerendered at build time and only checks
 * that the keys exist, not that the database actually answers.) If the database doesn't
 * answer within 3.5 s (venue Wi-Fi down, Supabase paused) we also fall back to mock, so the
 * demo never hangs on a spinner. To force one, set NEXT_PUBLIC_API_MODE=live or =mock.
 * UI components never know which mode is on (the top bar shows a small "Demo data" tag).
 */

import { orgKey } from "./org-credits";
import * as db from "./mock-data";
import { normalizeCode, parseNfcPayload } from "./nfc";
import { readDemoSession } from "./demo-session";

/* ================================================================== */
/* Types                                                              */
/* types/index.ts does not exist yet (it is a SHARED file). These are */
/* local front-end copies of Section 5/6 shapes. When the shared file */
/* lands, delete these and `export type { ... } from "@/types"`.       */
/* See BACKEND_HANDOFF.md.                                            */
/* ================================================================== */

export type Student = {
  id: string;
  name: string;
  program: string;
  year_level: number | null;
  bio: string;
  interests: string[];
  nfc_code: string;
  credits: number;
};

export type SkillType = "teach" | "want";

export type Skill = {
  id: string;
  student_id: string;
  name: string;
  type: SkillType;
};

export type SessionStatus =
  | "requested"
  | "teacher_confirmed"
  | "learner_confirmed"
  | "completed"
  | "cancelled";

export type Session = {
  id: string;
  teacher_id: string;
  learner_id: string;
  skill_name: string;
  status: SessionStatus;
  teacher_confirmed_at: string | null;
  learner_confirmed_at: string | null;
  scheduled_at?: string | null;
  location?: string | null;
  created_at: string;
};

export type Org = {
  id: string;
  name: string; // full title, e.g. "League of Outstanding Programmers"
  short_name?: string | null; // acronym, e.g. "LOOP"
  description: string;
  recruiting_skills: string[];
  logo_url?: string | null; // e.g. "/orgs/loop.png" (file in public/orgs/); falls back to a crest
  apply_url?: string | null; // where "Join" sends you (sign-up form or the org's page)
};

export type Match = {
  student: Student;
  sharedInterests: string[];
  theyTeachYouWant: string[];
  youTeachTheyWant: string[];
  score: number;
};

export type ApiCode =
  | "OK"
  | "STUDENT_NOT_FOUND"
  | "SKILL_NOT_FOUND"
  | "SESSION_NOT_FOUND"
  | "ALREADY_CONFIRMED"
  | "INSUFFICIENT_CREDITS"
  | "DUPLICATE_SKILL"
  | "BAD_REQUEST"
  | "SERVER_ERROR";

/** The response envelope every endpoint returns (Section 6). */
export type ApiResponse<T> = {
  ok: boolean;
  code: ApiCode;
  message: string;
  data?: T;
};

/* ================================================================== */
/* Small helpers                                                      */
/* ================================================================== */

/** Fake network delay so loading states are visible in the demo. */
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const FORCED_MODE = process.env.NEXT_PUBLIC_API_MODE; // "live" | "mock" | undefined (= automatic)
let liveCheck: Promise<boolean> | null = null;

/** fetch() that gives up after `ms` milliseconds instead of waiting forever. */
async function fetchWithTimeout(path: string, init: RequestInit = {}, ms = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(path, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * true → use Pau's API, false → use mock data. Probes GET /api/students at most once per page load,
 * so the whole session stays on one data source (no mixing real and fake records).
 */
export function isLive(): Promise<boolean> {
  if (FORCED_MODE === "live") return Promise.resolve(true);
  if (FORCED_MODE === "mock" || typeof window === "undefined") return Promise.resolve(false);
  liveCheck ??= fetchWithTimeout("/api/students?search=peerlink-probe", {}, 3500)
    .then(async (res) => res.ok && ((await res.json()) as ApiResponse<unknown>).ok === true)
    .catch(() => false);
  return liveCheck;
}

/** Builds "?a=1&b=2", skipping empty values. */
const qs = (params: Record<string, string | undefined>) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== "") as [string, string][];
  return clean.length ? `?${new URLSearchParams(clean)}` : "";
};

/**
 * Calls one of Pau's /api routes and returns its { ok, code, message, data } JSON.
 * Error statuses (404, 409...) still carry that JSON, so we read the body either way.
 * If the network or server fails completely we still return the same shape.
 */
async function call<T>(path: string, init?: { method: "POST" | "DELETE"; body?: unknown }): Promise<ApiResponse<T>> {
  try {
    const res = await fetchWithTimeout(
      path,
      init ? { method: init.method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(init.body ?? {}) } : {},
    );
    return (await res.json()) as ApiResponse<T>;
  } catch {
    // Offline, timed out (10 s), or the server sent something that isn't our JSON.
    return { ok: false, code: "SERVER_ERROR", message: "Can't reach the server. Check your connection and try again." };
  }
}

/**
 * Database rows can have empty columns (program, bio, interests, year_level are
 * optional in Section 5). Fill them with safe defaults so the UI never crashes on null.
 */
function cleanStudent(s: Student): Student {
  return {
    ...s,
    program: s.program ?? "",
    bio: s.bio ?? "",
    interests: s.interests ?? [],
    year_level: s.year_level ?? null,
    credits: s.credits ?? 0,
  };
}

/** Calls a live route, then cleans every student found in the answer. */
async function callLive<T>(path: string, clean: (data: T) => T, init?: { method: "POST"; body: unknown }) {
  const res = await call<T>(path, init);
  return res.ok && res.data ? { ...res, data: clean(res.data) } : res;
}

const ok = <T>(data: T, message = "Success"): ApiResponse<T> => ({ ok: true, code: "OK", message, data });
const fail = <T>(code: ApiCode, message: string): ApiResponse<T> => ({ ok: false, code, message });

/** Case-insensitive compare, so "figma" and "Figma" count as the same skill. */
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const findStudent = (id: string) => db.students.find((s) => s.id === id);

/**
 * Mock mode + the prototype login cookie (lib/demo-session.ts): make sure the logged-in
 * student exists in the demo data. "ana" → the seeded Ana; a new name → a new student
 * with 3 credits, added once (same tap code → same student after a refresh).
 */
function mockLoggedInStudent(): Student | null {
  const profile = readDemoSession();
  if (!profile) return null;
  const found = db.students.find((s) => same(s.nfc_code, profile.code));
  if (found || profile.seeded) return found ?? null;
  const student: Student = {
    id: `guest-${profile.code.toLowerCase()}`,
    name: profile.name,
    program: profile.program,
    year_level: null,
    bio: "",
    interests: [],
    nfc_code: profile.code,
    credits: 3, // Section 3 rule 3: everyone starts with 3
  };
  db.students.push(student);
  return student;
}
const skillsOf = (studentId: string, type: SkillType) =>
  db.skills.filter((k) => k.student_id === studentId && k.type === type).map((k) => k.name);

/**
 * Rule-based match between two students (Section 3 rule 4 + Section 6 scoring):
 *   teach↔want overlap = 3 points each, shared interest = 1, same program = 1.
 * No AI. Every point can be explained in one sentence.
 */
export function computeMatch(me: Student, other: Student): Match {
  const myTeach = skillsOf(me.id, "teach");
  const myWant = skillsOf(me.id, "want");
  const theirTeach = skillsOf(other.id, "teach");
  const theirWant = skillsOf(other.id, "want");

  const theyTeachYouWant = theirTeach.filter((s) => myWant.some((w) => same(w, s)));
  const youTeachTheyWant = myTeach.filter((s) => theirWant.some((w) => same(w, s)));
  const sharedInterests = me.interests.filter((i) => other.interests.some((j) => same(i, j)));
  const sameProgram = same(me.program, other.program) ? 1 : 0;

  const score =
    theyTeachYouWant.length * 3 + youTeachTheyWant.length * 3 + sharedInterests.length + sameProgram;

  return { student: other, sharedInterests, theyTeachYouWant, youTeachTheyWant, score };
}

/* ================================================================== */
/* Endpoints (one function per row of Section 6)                      */
/* ================================================================== */

/** GET /api/students?search=&skill= */
export async function getStudents(params: { search?: string; skill?: string } = {}) {
  if (await isLive())
    return callLive<{ students: Student[] }>(`/api/students${qs(params)}`, (d) => ({ students: d.students.map(cleanStudent) }));
  await delay();
  mockLoggedInStudent(); // a new logged-in name joins the list
  const search = params.search?.trim().toLowerCase() ?? "";
  const skill = params.skill?.trim() ?? "";
  const students = db.students.filter((s) => {
    const names = db.skills.filter((k) => k.student_id === s.id).map((k) => k.name);
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(search) ||
      s.program.toLowerCase().includes(search) ||
      names.some((n) => n.toLowerCase().includes(search));
    const matchesSkill = !skill || names.some((n) => same(n, skill));
    return matchesSearch && matchesSkill;
  });
  return ok<{ students: Student[] }>({ students });
}

/** GET /api/students/[id] */
export async function getStudentById(id: string) {
  if (await isLive())
    return callLive<{ student: Student; skills: Skill[] }>(`/api/students/${encodeURIComponent(id)}`, (d) => ({
      student: cleanStudent(d.student),
      skills: d.skills ?? [],
    }));
  await delay();
  const student = findStudent(id);
  if (!student) return fail<{ student: Student; skills: Skill[] }>("STUDENT_NOT_FOUND", "We couldn't find that student.");
  const skills = db.skills.filter((k) => k.student_id === id);
  return ok({ student, skills });
}

/** GET /api/students/by-code/[code] — used right after an NFC tap or manual code entry. */
export async function getStudentByCode(code: string) {
  // A pasted NFC Tools link or serial becomes a plain code/serial first (lib/nfc.ts).
  const tap = parseNfcPayload(code);
  if (!tap) return fail<{ student: Student }>("STUDENT_NOT_FOUND", "That code doesn't belong to any student yet.");
  if (await isLive())
    return callLive<{ student: Student }>(`/api/students/by-code/${encodeURIComponent(tap.value)}`, (d) => ({
      student: cleanStudent(d.student),
    }));
  await delay(400);
  const linkedId = tap.kind === "uid" ? mockCardLinks()[tap.normalized] : undefined; // a school ID someone linked
  const student =
    db.students.find((s) => same(s.nfc_code, tap.value) || s.id === linkedId) ??
    db.students.find((s) => normalizeCode(s.nfc_code) === tap.normalized); // "ben2402" → BEN-2402
  if (!student)
    return fail<{ student: Student }>(
      "STUDENT_NOT_FOUND",
      tap.kind === "uid"
        ? "That ID isn't linked to anyone yet. Its owner can link it on My Profile."
        : "That code doesn't belong to any student yet.",
    );
  return ok({ student });
}

/** POST /api/skills { studentId, name, type } */
export async function addSkill(body: { studentId: string; name: string; type: SkillType }) {
  if (await isLive()) return call<{ skill: Skill }>("/api/skills", { method: "POST", body });
  await delay();
  if (!body.name.trim() || (body.type !== "teach" && body.type !== "want"))
    return fail<{ skill: Skill }>("BAD_REQUEST", "Skill name and type are required.");
  if (!findStudent(body.studentId)) return fail<{ skill: Skill }>("STUDENT_NOT_FOUND", "We couldn't find that student.");
  const exists = db.skills.some(
    (k) => k.student_id === body.studentId && k.type === body.type && same(k.name, body.name),
  );
  if (exists) return fail<{ skill: Skill }>("DUPLICATE_SKILL", "You already listed that skill.");
  const skill: Skill = { id: `sk-${Date.now()}`, student_id: body.studentId, name: body.name.trim(), type: body.type };
  db.skills.push(skill);
  return ok({ skill }, "Skill added");
}

/** GET /api/match/[studentId] — ranked matches, highest score first, zero-score peers left out. */
export async function getMatches(studentId: string) {
  if (await isLive())
    return callLive<{ matches: Match[] }>(`/api/match/${encodeURIComponent(studentId)}`, (d) => ({
      matches: d.matches.map((m) => ({ ...m, student: cleanStudent(m.student) })),
    }));
  await delay();
  const me = findStudent(studentId);
  if (!me) return fail<{ matches: Match[] }>("STUDENT_NOT_FOUND", "We couldn't find that student.");
  const matches = db.students
    .filter((s) => s.id !== me.id)
    .map((s) => computeMatch(me, s))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
  return ok({ matches });
}

/** POST /api/connect { studentAId, studentBId } — after a tap, returns both profiles + their match. */
export async function connectStudents(body: { studentAId: string; studentBId: string }) {
  if (await isLive()) {
    // The route names the overlap from A's point of view (bTeachesAWants / aTeachesBWants)
    // and leaves out `student`. Reshape it into the same Match the rest of the UI uses.
    type LiveMatch = { score: number; bTeachesAWants: string[]; aTeachesBWants: string[]; sharedInterests: string[] };
    const res = await call<{ studentA: Student; studentB: Student; match: LiveMatch }>("/api/connect", { method: "POST", body });
    if (!res.ok || !res.data) return { ok: false, code: res.code, message: res.message } as ApiResponse<{ studentA: Student; studentB: Student; match: Match }>;
    const studentA = cleanStudent(res.data.studentA);
    const studentB = cleanStudent(res.data.studentB);
    const m = res.data.match;
    const match: Match = {
      student: studentB,
      theyTeachYouWant: m.bTeachesAWants ?? [],
      youTeachTheyWant: m.aTeachesBWants ?? [],
      sharedInterests: m.sharedInterests ?? [],
      score: m.score,
    };
    return { ...res, data: { studentA, studentB, match } };
  }
  await delay();
  const studentA = findStudent(body.studentAId);
  const studentB = findStudent(body.studentBId);
  if (!studentA || !studentB)
    return fail<{ studentA: Student; studentB: Student; match: Match }>("STUDENT_NOT_FOUND", "We couldn't find one of those students.");
  if (studentA.id === studentB.id)
    return fail<{ studentA: Student; studentB: Student; match: Match }>("BAD_REQUEST", "That's your own ID. Tap someone else's.");
  return ok({ studentA, studentB, match: computeMatch(studentA, studentB) }, "Connected");
}

/** POST /api/sessions/request { teacherId, learnerId, skillName } */
export async function requestSession(body: { teacherId: string; learnerId: string; skillName: string }) {
  if (await isLive()) return call<{ session: Session }>("/api/sessions/request", { method: "POST", body });
  await delay();
  const teacher = findStudent(body.teacherId);
  const learner = findStudent(body.learnerId);
  if (!teacher || !learner) return fail<{ session: Session }>("STUDENT_NOT_FOUND", "We couldn't find one of those students.");
  if (!body.skillName.trim()) return fail<{ session: Session }>("BAD_REQUEST", "Pick a skill to learn.");
  // Dec 15: peer sessions are free (credits now come only from organizations).
  const session: Session = {
    id: `ses-${Date.now()}`,
    teacher_id: teacher.id,
    learner_id: learner.id,
    skill_name: body.skillName.trim(),
    status: "requested",
    teacher_confirmed_at: null,
    learner_confirmed_at: null,
    scheduled_at: null,
    location: null,
    created_at: new Date().toISOString(),
  };
  db.sessions.push(session);
  return ok({ session }, "Session requested");
}

/**
 * POST /api/sessions/[id]/confirm { byStudentId }
 * Two-sided confirmation (Section 3 rule 2): credits move ONLY when both sides confirm.
 * The real backend must do the credit move in one transaction (see BACKEND_HANDOFF.md).
 */
export async function confirmSession(sessionId: string, body: { byStudentId: string }) {
  if (await isLive()) return call<{ session: Session; creditsMoved: boolean }>(`/api/sessions/${encodeURIComponent(sessionId)}/confirm`, { method: "POST", body });
  await delay();
  type Out = { session: Session; creditsMoved: boolean };
  const session = db.sessions.find((s) => s.id === sessionId);
  if (!session) return fail<Out>("SESSION_NOT_FOUND", "We couldn't find that session.");
  if (session.status === "completed" || session.status === "cancelled")
    return fail<Out>("ALREADY_CONFIRMED", "This session is already closed.");

  const now = new Date().toISOString();
  if (body.byStudentId === session.teacher_id) {
    if (session.teacher_confirmed_at) return fail<Out>("ALREADY_CONFIRMED", "You already confirmed this session.");
    session.teacher_confirmed_at = now;
  } else if (body.byStudentId === session.learner_id) {
    if (session.learner_confirmed_at) return fail<Out>("ALREADY_CONFIRMED", "You already confirmed this session.");
    session.learner_confirmed_at = now;
  } else {
    return fail<Out>("BAD_REQUEST", "Only the teacher or learner can confirm.");
  }

  // Dec 15 (approved by rune): peer sessions no longer move credits, so friends can't
  // farm them. Only organizations award credits (workshops/tutoring, see lib/org-credits.ts).
  const creditsMoved = false;
  if (session.teacher_confirmed_at && session.learner_confirmed_at) {
    session.status = "completed";
  } else {
    session.status = session.teacher_confirmed_at ? "teacher_confirmed" : "learner_confirmed";
  }
  return ok<Out>({ session, creditsMoved }, session.status === "completed" ? "Session completed" : "Confirmed. Waiting for the other side.");
}

/** GET /api/sessions?studentId= */
export async function getSessions(params: { studentId?: string } = {}) {
  if (await isLive()) return call<{ sessions: Session[] }>(`/api/sessions${qs(params)}`);
  await delay();
  const sessions = params.studentId
    ? db.sessions.filter((s) => s.teacher_id === params.studentId || s.learner_id === params.studentId)
    : db.sessions;
  return ok<{ sessions: Session[] }>({ sessions });
}

/** GET /api/orgs?skill= */
export async function getOrgs(params: { skill?: string } = {}) {
  const skill = params.skill?.trim();
  if (await isLive()) {
    const res = await call<{ orgs: Org[] }>(`/api/orgs${qs(params)}`);
    // Demo safety (Dec 15): the live table may still hold old sample orgs. If it has none of
    // the three School of Computing orgs (LOOP, CSC-SOC, Code Geeks), show the built-in list
    // so the logos, workshops and rewards (lib/org-credits.ts) appear.
    const live = res.ok ? (res.data?.orgs ?? []) : [];
    if (res.ok && !live.some((o) => orgKey(o))) {
      const list = skill ? db.orgs.filter((o) => o.recruiting_skills.some((r) => same(r, skill))) : db.orgs;
      return ok<{ orgs: Org[] }>({ orgs: list });
    }
    return res;
  }
  await delay();
  const orgs = skill ? db.orgs.filter((o) => o.recruiting_skills.some((r) => same(r, skill))) : db.orgs;
  return ok<{ orgs: Org[] }>({ orgs });
}

/**
 * GET /api/me — the logged-in student (Supabase Auth or the prototype login cookie,
 * CLAUDE.md Section 3 rule 5). Used unless NEXT_PUBLIC_REQUIRE_LOGIN=false.
 * Offline (mock) it reads the prototype login cookie instead.
 */
export async function getMe() {
  if (await isLive()) return callLive<{ student: Student }>("/api/me", (d) => ({ student: cleanStudent(d.student) }));
  await delay();
  const student = mockLoggedInStudent(); // offline: who the prototype login cookie says you are
  if (!student) return fail<{ student: Student }>("BAD_REQUEST", "Please log in first.");
  return ok({ student });
}

/* ---------- Link your school ID (/api/me/card) ---------- */

/** linked = you linked an ID card; ready = the server has ID linking switched on (card-link.sql). */
export type CardStatus = { linked: boolean; ready: boolean };

/** Demo mode keeps card links in this browser only: { "04:A2:…": studentId }. */
const CARD_LINKS_KEY = "peerlink:card-links";
function mockCardLinks(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CARD_LINKS_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function saveMockCardLinks(links: Record<string, string>) {
  try {
    localStorage.setItem(CARD_LINKS_KEY, JSON.stringify(links));
  } catch {
    // private mode: links last until the tab closes
  }
}

/** GET /api/me/card — has the logged-in student linked their ID yet? */
export async function getCardStatus() {
  if (await isLive()) return call<CardStatus>("/api/me/card");
  const me = mockLoggedInStudent();
  return ok<CardStatus>({ linked: Boolean(me && Object.values(mockCardLinks()).includes(me.id)), ready: true });
}

/** POST /api/me/card { cardUid } — save the serial number read from YOUR ID card. */
export async function linkCard(cardUid: string) {
  if (await isLive()) return call<{ linked: boolean }>("/api/me/card", { method: "POST", body: { cardUid } });
  await delay();
  const me = mockLoggedInStudent();
  if (!me) return fail<{ linked: boolean }>("BAD_REQUEST", "Please log in first.");
  const tap = parseNfcPayload(cardUid);
  if (tap?.kind !== "uid")
    return fail<{ linked: boolean }>("BAD_REQUEST", "That doesn't look like a serial number. Copy it from NFC Tools' Read tab, like 04:85:C8:5A:40:2B:80.");
  const uid = tap.normalized;
  const links = mockCardLinks();
  const owner = links[uid] && links[uid] !== me.id ? findStudent(links[uid]) : undefined;
  if (owner) return fail<{ linked: boolean }>("BAD_REQUEST", `That ID is already linked to ${owner.name.split(" ")[0]}. Scan your own ID.`);
  for (const k of Object.keys(links)) if (links[k] === me.id) delete links[k]; // one card per student
  links[uid] = me.id;
  saveMockCardLinks(links);
  return ok({ linked: true }, "ID linked");
}

/** DELETE /api/me/card — unlink your ID (lost card, or to redo the demo). */
export async function unlinkCard() {
  if (await isLive()) return call<{ linked: boolean }>("/api/me/card", { method: "DELETE" });
  const me = mockLoggedInStudent();
  const links = mockCardLinks();
  for (const k of Object.keys(links)) if (links[k] === me?.id) delete links[k];
  saveMockCardLinks(links);
  return ok({ linked: false }, "ID unlinked");
}

/** true when students must log in (default). NEXT_PUBLIC_REQUIRE_LOGIN=false = offline "I am:" dropdown demo. */
export const LOGIN_REQUIRED = process.env.NEXT_PUBLIC_REQUIRE_LOGIN !== "false";

/* ================================================================== */
/* Front-end only helpers (not endpoints)                             */
/* ================================================================== */

/** UI preview data that has no backend table (Active strip, suggested slots). */
export const previewData = { activeNowIds: db.activeNowIds, suggestedSlots: db.suggestedSlots };
