# BACKEND_HANDOFF.md — Front end → Back end bridge

**From:** Front end (Step 1, branch `frontend`)
**For:** Pau and Pau's Claude session (owner of `app/api/`, `lib/db/`, `supabase/`)
**Source of truth:** `CLAUDE.md` Sections 5 (data model) and 6 (API contract). Nothing here changes a LOCKED section.

---

## 1. How the front end talks to data

Every UI component calls **only** the typed async functions in `lib/api.ts`. **Your routes are now wired in.** With `NEXT_PUBLIC_API_MODE=live` in `.env.local`, every function calls your `/api/*` route; without it, it falls back to `lib/mock-data.ts`.

```
UI component → lib/api.ts → (live) fetch('/api/...') → app/api/* → lib/db/* → Supabase
                          → (mock) lib/mock-data.ts
```

Tested on the `frontend` branch against your routes (with a stand-in database): student list, profile, matches and Enter Code → connect all render correctly.

## 2. Functions the UI calls (all must return `{ ok, code, message, data }`)

| `lib/api.ts` function | Route | Body / query | `data` the UI reads |
|---|---|---|---|
| `getStudents({ search?, skill? })` | `GET /api/students` | `?search=&skill=` | `{ students: Student[] }` |
| `getStudentById(id)` | `GET /api/students/[id]` | | `{ student, skills: Skill[] }` |
| `getStudentByCode(code)` | `GET /api/students/by-code/[code]` | | `{ student }` |
| `addSkill({ studentId, name, type })` | `POST /api/skills` | JSON | `{ skill }` |
| `getMatches(studentId)` | `GET /api/match/[studentId]` | | `{ matches: Match[] }` sorted by score desc |
| `connectStudents({ studentAId, studentBId })` | `POST /api/connect` | JSON | `{ studentA, studentB, match }` |
| `requestSession({ teacherId, learnerId, skillName })` | `POST /api/sessions/request` | JSON | `{ session }` |
| `confirmSession(id, { byStudentId })` | `POST /api/sessions/[id]/confirm` | JSON | `{ session, creditsMoved }` |
| `getSessions({ studentId? })` | `GET /api/sessions` | `?studentId=` | `{ sessions: Session[] }` |
| `getOrgs({ skill? })` | `GET /api/orgs` | `?skill=` | `{ orgs: Org[] }` |

The UI shows `message` to the user on errors, so please write it as a plain sentence (e.g. "You need at least 1 credit.") and use the Section 6 `code`s:
`OK, STUDENT_NOT_FOUND, SKILL_NOT_FOUND, SESSION_NOT_FOUND, ALREADY_CONFIRMED, INSUFFICIENT_CREDITS, DUPLICATE_SKILL, BAD_REQUEST, SERVER_ERROR`.

## 3. Data shapes (Section 5, as typed in `lib/api.ts`)

```ts
Student = { id, name, program, year_level: number, bio, interests: string[], nfc_code, credits: number }
Skill   = { id, student_id, name, type: "teach" | "want" }
Session = { id, teacher_id, learner_id, skill_name,
            status: "requested" | "teacher_confirmed" | "learner_confirmed" | "completed" | "cancelled",
            teacher_confirmed_at: string | null, learner_confirmed_at: string | null,
            scheduled_at?: string | null, location?: string | null, created_at: string }
Org     = { id, name, description, recruiting_skills: string[] }
Match   = { student: Student, sharedInterests: string[], theyTeachYouWant: string[],
            youTeachTheyWant: string[], score: number }
```

Column names are snake_case, exactly like the tables. Request bodies are camelCase, exactly like Section 6.

**`types/index.ts` does not exist yet.** It is a shared file, so the front end did not create it. These types live in `lib/api.ts` for now. Suggested next step, done together: move them into `types/index.ts`, and the front end will change `lib/api.ts` to `export type { ... } from "@/types"`.

## 4. Behaviour the mock already follows (please match it)

- **Matching** (`computeMatch` in `lib/api.ts`): teach↔want overlap = 3 points each, shared interest = 1, same program = 1. Case-insensitive skill names. `getMatches` leaves out score-0 students and sorts high to low.
- **Codes**: `getStudentByCode` is case-insensitive (`ben-2402` finds `BEN-2402`).
- **Requesting**: learner with `credits <= 0` → `INSUFFICIENT_CREDITS`. New sessions start as `requested`, no credits move.
- **Confirming**: teacher confirm sets `teacher_confirmed_at`, learner confirm sets `learner_confirmed_at`. Same person twice → `ALREADY_CONFIRMED`. Someone else → `BAD_REQUEST`. Only when **both** are set: teacher `+1`, learner `−1`, status `completed`, `creditsMoved: true`.
- **Connect**: same student on both sides → `BAD_REQUEST`.
- **Seed data**: please seed Supabase with the same rows as `lib/mock-data.ts` (same ids are fine) so the Section 8 demo works identically. Ana (`ANA-2401`) and Ben (`BEN-2402`) both start with 3 credits.

## 5. Improvement notes for the back end

1. **Make confirm atomic.** Do the "both confirmed → move credits → mark completed" step in one Postgres transaction or an RPC function, with `WHERE status <> 'completed'`, so a double tap can never credit twice (Judge 2 looks for this).
2. **Re-check credits at completion**, not only at request time, in case the learner spent credits on another session in between.
3. **Optional (non-breaking) `include=skills` on `GET /api/students`.** The directory currently calls `getStudentById` once per student to get skills (`hooks/use-directory.ts`). Adding `skills` to each student when `?include=skills` is passed would make it one request. If you add it, tell the front end and we will switch.
4. **Scheduling has no endpoint yet.** The "Propose Time & Spot" button is preview-only. If we build it, we'd need something like `POST /api/sessions/[id]/schedule { scheduledAt, location }`. That is a contract change, so it needs team lead approval first.
5. **Return 200 with `ok: false`** (or a 4xx with the same JSON envelope). The front end reads the JSON either way, but never return an HTML error page.
6. **Never return the Supabase service key or any server env value** in responses. Only `nfc_code` (an identifier, not a password) is shown in the UI.

7. **`/api/health` breaks `npm run build` without env vars.** `lib/db/server.ts` reads `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` at import, and the route is prerendered as static, so a build with no `.env.local` fails ("Failed to collect page data for /api/health"). Consider `export const dynamic = "force-dynamic"` on API routes and creating the client lazily inside the handler. (Front end did not change these files.)

## 6. Front-end-only data (no table needed)

`lib/mock-data.ts` also exports `activeNowIds` (the "Active on Campus Now" strip) and `suggestedSlots` (meetup suggestions). These are decoration for the homepage preview and are **not** part of the Section 5 model. The back end does not need to store them.

## 7. Notes from wiring your routes (Dec 15)

- **`/api/connect` match shape.** Your route returns `match: { score, bTeachesAWants, aTeachesBWants, sharedInterests }` (no `student`). `lib/api.ts` reshapes it into `{ student: studentB, theyTeachYouWant, youTeachTheyWant, sharedInterests, score }`, so nothing needs changing. If you rename those keys, tell the front end.
- **`supabase/` is not in the repo.** The `confirm_session` RPC, table SQL and seed rows live only in your Supabase project. Please commit them (e.g. `supabase/schema.sql`, `supabase/seed.sql`) so anyone can rebuild the database and judges can see the transactional credit logic.
- **Seed with the mock data.** The UI falls back to the student named "Ana" if the saved id isn't found, so UUID ids are fine. For the demo tap, Ben's `nfc_code` should be `BEN-2402` (or tell us the real codes).
- **"Active on campus now" and meetup slots** stay front-end preview data in live mode; no table needed.
- **`by-code` hides outages as "not found".** `/api/students/by-code/[code]` (and `/api/students/[id]`) return `STUDENT_NOT_FOUND` whenever `.single()` returns *any* error. Tested with the database down: a tap says "Unknown code" after ~7 s instead of "Network error". Suggested fix: treat only `error.code === "PGRST116"` (no rows) as `STUDENT_NOT_FOUND`, and throw anything else so it becomes `SERVER_ERROR`.
- **Nullable columns.** If `program`, `bio`, `interests` or `year_level` can be empty in the table, that's fine: `lib/api.ts` fills safe defaults.

## 8. Already lined up with your helpers

`lib/db/respond.ts` on `backend` returns the same `{ ok, code, message, data }` envelope and the same `ApiCode` list as `lib/api.ts`. Error codes come back with 4xx/5xx statuses, which is fine: the front end reads the JSON body whatever the status.

## 9. Ready-to-copy starter prompt for the back-end Claude session

```text
Read CLAUDE.md completely and follow every LOCKED section and Section 13 working rule.
You are working for Pau (back end) on the `backend` branch of rr-rune/Hackathon.
Only create or edit files in app/api/, lib/db/, supabase/. Never touch app/(pages)/,
components/, hooks/, lib/api.ts, lib/mock-data.ts, app/layout.tsx, app/globals.css.
Flag any change to types/index.ts or the Section 6 contract before making it.

Read BACKEND_HANDOFF.md and lib/api.ts (front-end bridge, read only). Then:
1. Check every Section 6 route still matches what lib/api.ts expects (see section 7)
   (same data keys, same codes, plain-sentence messages).
2. Commit the schema, confirm_session RPC and seed SQL under supabase/ (Ana ANA-2401, Ben BEN-2402, 3 credits each).
3. Make POST /api/sessions/[id]/confirm atomic: move credits (teacher +1, learner -1) and set
   status 'completed' in one transaction, only when both sides have confirmed, never twice.
4. Keep SUPABASE_SERVICE_ROLE_KEY server-only. Do not let /api/health break `npm run build`
   when env vars are missing.
Work one step at a time: explain each file in plain English, list files changed, give a
commit message, and wait for "next".
```
