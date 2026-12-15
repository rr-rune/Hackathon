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

## 5. Improvement notes for the back end (status after the Dec 15 back-end audit)

1. **Atomic confirm — DONE.** `confirm_session` in `supabase/schema.sql` locks the session and both students (`FOR UPDATE`) and does "record confirmation → move credits → mark completed" in one transaction. A double tap waits for the first call and then gets `ALREADY_CONFIRMED`; credits can never move twice.
2. **Re-check credits at completion — DONE** inside the same function. `credits >= 0` is also a table CHECK.
3. **`include=skills` on `GET /api/students` — not built** (would be a non-breaking addition; ask if wanted).
4. **Scheduling endpoint — not built** (contract change, needs lead approval).
5. **JSON envelope on every error — DONE.** One `handleError()` in `lib/db/respond.ts`; broken JSON bodies are `BAD_REQUEST`, outages are `SERVER_ERROR`.
6. **No secrets in responses — DONE.** Student rows are selected with an explicit column list (`STUDENT_COLUMNS`), so even `user_id` is never sent.
7. **`npm run build` without env vars — DONE.** The client is created lazily (`getDb()`), and `/api/health` uses `await connection()` (Cache Components is on, so `export const dynamic` is not allowed). Health now does a real 1-row read.

## 6. Front-end-only data (no table needed)

`lib/mock-data.ts` also exports `activeNowIds` (the "Active on Campus Now" strip) and `suggestedSlots` (meetup suggestions). These are decoration for the homepage preview and are **not** part of the Section 5 model. The back end does not need to store them.

## 7. Notes from wiring your routes (Dec 15) — status

- **`/api/connect` match shape — kept as `{ score, bTeachesAWants, aTeachesBWants, sharedInterests }`.** (An uncommitted edit had renamed these keys, which would have made every tap show "no overlap". Reverted; the route comment says not to rename without telling the front end.)
- **`supabase/` — DONE.** `schema.sql` (tables, checks, indexes, RLS, `confirm_session`), `seed.sql` (same people as `lib/mock-data.ts`: Ana `ANA-2401`, Ben `BEN-2402`, 3 credits each, fixed UUIDs) and `reset.sql`.
- **⚠ The live Supabase project is NOT yet on this schema.** It still has the old seed (`DEMO-ANA`/`DEMO-BEN`, Ana 2 / Ben 4 credits after an earlier run, `year_level` stored as text like "3rd Year") and the OLD `confirm_session`. Until someone runs `reset.sql → schema.sql → seed.sql` in the SQL Editor, **confirming a session returns SERVER_ERROR** and `BEN-2402` is "unknown code". Do this before the demo.
- **Codes are case-insensitive — DONE.** Stored upper case (CHECK), looked up with `toUpperCase()`, so the unique index is used.
- **Outages no longer look like "not found" — DONE.** `maybeSingle()` everywhere; only "no row" becomes `STUDENT_NOT_FOUND`, anything else is `SERVER_ERROR` (Tap screen shows "network error").
- **Old mock ids** like `stu-ana` saved in a browser return `STUDENT_NOT_FOUND` (not an error), so the UI's "fall back to Ana" logic works.
- **Same filtering rules as the mock:** `search` matches name, program or any skill name; `?skill=` and `GET /api/orgs?skill=` match the exact skill ignoring case; same-program matching ignores case.

## 8. Already lined up with your helpers

`lib/db/respond.ts` on `backend` returns the same `{ ok, code, message, data }` envelope and the same `ApiCode` list as `lib/api.ts`. Error codes come back with 4xx/5xx statuses, which is fine: the front end reads the JSON body whatever the status.

## 9. Back-end layout (current)

```
lib/db/server.ts    getDb(): lazy service-role client, "server-only"
lib/db/respond.ts   respond()/success(), ApiError, handleError()  ← the one catch block
lib/db/validate.ts  readJson, requireString/Id/OneOf, isUuid, likeSafe (safe PostgREST filters)
lib/db/queries.ts   STUDENT_COLUMNS, findStudent(s), requireStudent, findSkills
lib/db/matching.ts  computeMatch (same rules as lib/api.ts mock)
lib/db/types.ts     re-exports Student/Skill/Session/Org/Match from lib/api.ts until types/index.ts exists
lib/db/auth.ts      currentStudentId(), assertActingAs(...ids): enforced unless NEXT_PUBLIC_REQUIRE_LOGIN=false
supabase/           schema.sql, seed.sql, reset.sql
```

**Security model:** the browser never queries Supabase tables. RLS is ON with no policies on all four tables (the public anon key can do nothing); API routes use the service-role key, which bypasses RLS. `confirm_session` can only be executed by `service_role`.

**Duplicate requests:** a partial unique index allows one *open* request per (teacher, learner, skill). A second one returns `BAD_REQUEST` "You already have an open request for this skill with this person."

**Login (Supabase Auth) is ON (lead approved, CLAUDE.md Section 3 rule 5 updated).** **On by default**; only `NEXT_PUBLIC_REQUIRE_LOGIN=false` turns it off (NEXT_PUBLIC so the browser knows the mode; it's a flag, not a secret).
- `middleware.ts` runs on every page request: logged out → `/login?next=<page>` (after login you land back on that page). If the public Supabase keys are missing it still redirects, and `/login` shows which setting is missing. API routes are not redirected; they answer `BAD_REQUEST "Please log in first."`.
- `GET /api/me` → `{ student }` of the logged-in user. `lib/api.ts` `getMe()`; `components/layout/app-shell.tsx` uses it as "who am I" instead of the dropdown; the top bar shows name, credits and Log out.
- Write routes check `assertActingAs(...)`: you can only act as yourself.
- `POST /api/auth/signup` creates the login + student row (3 credits, random 6-char tap code).
- Demo accounts: create `ana@peerlink.demo` / `ben@peerlink.demo` in Supabase Auth, then run `supabase/demo-accounts.sql`.
- With the switch off (e.g. offline mock), the "I am:" dropdown still works exactly as before.
- Vercel needs: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, then redeploy. Next 16 warns that `middleware.ts` should become `proxy.ts` (warning only).

## 10. Ready-to-copy starter prompt for the back-end Claude session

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
