# PeerLink — Project Source of Truth

> Read this file before every task. If a request conflicts with this file, stop and ask the team lead instead of changing the concept.
> Design (colours, layout, fonts, wording, animations) can change freely. Everything marked **LOCKED** cannot change without the lead's approval.

---

## 1. Concept (LOCKED)

**PeerLink** is a student networking platform + peer-to-peer skill exchange for one campus.

- Students **tap IDs** (NFC) to exchange profiles.
- Each student lists skills they **can teach** and skills they **want to learn**.
- The app **matches** students on overlap.
- Teaching earns **learning credits**; credits are spent to learn from others. No real money.

**One-line pitch:** Your next teacher might be sitting beside you. Tap to find out.

### Problems we solve (LOCKED)
1. Peer help in councils is scheduled and subject-limited; students with an urgent or off-topic need have nowhere to turn between sessions.
2. Students with niche talents (editing, photography, specific software) have no visible way to be found and asked for help.
3. Group projects often form by proximity, not by actual complementary skills.
4. Asking for help feels like an imposition, and teaching gets nothing back, so peer support relies on one-sided favours instead of a system where both sides benefit.

### Users
- **Students** (learners and teachers, the same person can be both).
- **Student orgs** (optional: recruiting by skill).

---

## 2. Scope (LOCKED)

| Priority | Feature | Notes |
|---|---|---|
| **Must** | Tap-to-connect profile exchange | NFC tap OR manual code entry (fallback always visible) |
| **Must** | Skill listing | "Can teach" and "Want to learn" lists per student |
| **Must** | Smart matching | Rule-based overlap only. No AI/ML. |
| **Must** | Student login (Supabase Auth) | Email/password sign-up and sign-in; replaces the "I am:" dropdown |
| **Should** | Learning credits + sessions | Two-sided confirmation before credits move |
| **Could** | Browse directory | Search/filter by skill, interest, program |
| **Could** | Session scheduling | Time and place for a session |
| **Could** | Org discovery | Orgs recruiting for specific skills |

**Do not add** features outside this table (chat, payments, AI tutors, notifications, social feed, ratings). If time is left over, polish what exists.

---

## 3. Non-negotiable rules (LOCKED)

1. **NFC fallback:** every tap screen shows a manual "Enter code" field, not hidden. Web NFC only works on Android Chrome over HTTPS.
2. **Two-sided confirmation:** credits move only when BOTH teacher and learner confirm a session. One side confirming does nothing to credits.
3. **Credits rule:** every student starts with 3 credits. Completed session = teacher +1, learner −1. A learner with 0 credits cannot request a session.
4. **Rule-based matching:** a match is shared interests, shared program, or teach↔want overlap in either direction. Explainable in one sentence.
5. **Login (Supabase Auth + demo fallback):** The app tries Supabase Auth first (email + password). If Supabase is not configured, unreachable, or the input is a name rather than an email, the `peerlink_demo_session` cookie is used instead — any name or email logs you in for the prototype. Seeded names (`ana`, `ben`, etc.) open the matching demo student; anything else creates a new 3-credit student. Accounts that have their own Supabase login **cannot** be opened through the cookie. Every write-action API route (`/api/skills`, `/api/sessions/request`, `/api/sessions/[id]/confirm`, `/api/connect`) checks that the session (Supabase or cookie) matches the student id in the request — nobody can act as someone else. Opening any page while logged out redirects to `/login` (`middleware.ts`). `NEXT_PUBLIC_DEMO_LOGIN=false` turns the cookie fallback off (Supabase-only mode).
6. **Never delete records:** cancelled sessions are marked `cancelled`.
7. **Secrets:** Supabase service key stays server-side only. Never in client code or git.
8. **Everyone must be able to explain the code.** Keep it simple and commented.

---

## 4. Tech stack (LOCKED)

- Next.js (App Router, TypeScript), Tailwind, shadcn/ui
- Supabase (Postgres) via server-only API routes
- Vercel deployment (HTTPS needed for Web NFC)

### Folder ownership
| Area | Owner | Folders |
|---|---|---|
| Front end | Ney (+ Gil, Raz for UI pieces) | `app/(pages)`, `components/`, `hooks/`, `lib/api.ts`, `lib/mock-data.ts` |
| Back end | Pau | `app/api/`, `lib/db/`, `supabase/` |
| Shared | Both (change only together) | `types/index.ts`, this file |

---

## 5. Data model (LOCKED)

```
students  (id, name, program, year_level, bio, interests text[], nfc_code unique, credits int default 3,
           user_id → auth.users, nullable, card_uid text unique nullable — linked school ID serial)
skills    (id, student_id → students, name, type 'teach'|'want')   unique(student_id, name, type)
sessions  (id, teacher_id → students, learner_id → students, skill_name,
           status 'requested'|'teacher_confirmed'|'learner_confirmed'|'completed'|'cancelled',
           teacher_confirmed_at, learner_confirmed_at, scheduled_at?, location?, created_at)
orgs      (id, name, description, recruiting_skills text[])
```

`nfc_code` is the short manual code (typed on the Tap screen). `card_uid` is the serial number of the student's own school ID, saved when they link it (Tap screen, step 1); a tapped ID is looked up by `nfc_code` first, then `card_uid`. Neither is a password. Added by `supabase/card-link.sql`.

---

## 6. API contract (LOCKED)

Every response: `{ ok: boolean, code: string, message: string, data?: object }`

Codes: `OK`, `STUDENT_NOT_FOUND`, `SKILL_NOT_FOUND`, `SESSION_NOT_FOUND`, `ALREADY_CONFIRMED`, `INSUFFICIENT_CREDITS`, `DUPLICATE_SKILL`, `BAD_REQUEST`, `SERVER_ERROR`

| Method | Route | Body / query | `data` returned |
|---|---|---|---|
| GET | `/api/students` | `?search=&skill=` | `{ students }` |
| GET | `/api/students/[id]` | | `{ student, skills }` |
| GET | `/api/students/by-code/[code]` | | `{ student }` (used after a tap) |
| POST | `/api/skills` | `{ studentId, name, type }` | `{ skill }` |
| GET | `/api/match/[studentId]` | | `{ matches: [{ student, sharedInterests[], theyTeachYouWant[], youTeachTheyWant[], score }] }` sorted by score |
| POST | `/api/connect` | `{ studentAId, studentBId }` | `{ studentA, studentB, match }` |
| POST | `/api/sessions/request` | `{ teacherId, learnerId, skillName }` | `{ session }` |
| POST | `/api/sessions/[id]/confirm` | `{ byStudentId }` | `{ session, creditsMoved: boolean }` |
| GET | `/api/sessions` | `?studentId=` | `{ sessions }` |
| GET | `/api/orgs` | `?skill=` | `{ orgs }` |
| GET | `/api/me` | (login cookie) | `{ student }` the logged-in student |
| GET / POST / DELETE | `/api/me/card` | POST `{ cardUid }` | GET `{ linked, ready }`; link or unlink the logged-in student's school ID |
| POST | `/api/auth/signup` | `{ email, password, name, program }` | `{ student }` (creates login + student row) |

**Match score (simple):** teach↔want overlap = 3 points each, shared interest = 1, same program = 1.

---

## 7. Screens (concept LOCKED, design free)

| Screen | Device | Must show |
|---|---|---|
| **Log in / Sign up** | Both | Email + password, labelled fields, clear errors. Top bar shows who is signed in + Log out |
| **Tap / Connect** | Phone first | "Start scanning" button, manual code field, result with both profiles + match summary |
| **My profile** | Both | My info, credits balance, my teach/want skills, add skill |
| **Matches** | Both | Ranked matches with *why* they match ("They teach Figma, which you want") |
| **Sessions** | Both | Request, status, who still needs to confirm, confirm button |
| **Directory** (Could) | Laptop | Search/filter students |
| **Orgs** (Could) | Laptop | Orgs and skills they're recruiting |

### States every screen must handle
Loading, empty, error, success. Tap results: **matched**, **no overlap yet**, **unknown code**, **NFC not supported**, **network error**.

### Design rules (free to change, but follow these)
- Phone screens: one main action, big tap targets.
- Readable contrast, labels on inputs, visible focus states, keyboard usable.
- Always explain *why* two people match, never just a score.

---

## 8. Demo script (LOCKED)

1. Log in as Ana (`ana@peerlink.demo`) → show her teach/want skills and 3 credits.
2. Tap Ana's ID with Ben's on the phone → **"You matched! Ben teaches Figma, which you want to learn. You teach Python, which he wants."**
3. Ana requests a Figma session with Ben.
4. Ben confirms from his own login (second device, or log out/in) → status shows "waiting for Ana". Credits unchanged.
5. Ana confirms → session completed → Ben 4 credits, Ana 2 credits.
6. (If built) Directory search and org discovery.

---

## 9. Responsible tech points (for pitch and summary)

- Students control what's on their profile; nothing is shared until they tap.
- No money, no payment data.
- Matching is transparent and rule-based, every match shows its reason.
- Two-sided confirmation prevents credit farming.
- NFC code is an identifier, not a password; prototype uses demo data only.
- Passwords are handled by Supabase Auth (hashed there); PeerLink's tables never store them. Nobody can act as another student.

---

## 10. Event rules (LOCKED — from the official MINDCRAFT mechanics)

**Event:** MINDCRAFT: Human by Design, Dec 14–15, 2026 (Day 1 SJH-201, Day 2 PGN-311). Organised by LOOP and CSC-SOC with Code Geeks.
**Theme:** innovative, functional, human-centred web applications addressing real-world problems.
**Guide question:** How can modern software development and emerging technologies address real-world problems while prioritising human needs?

### Technical rules we must follow
- Output must be a **functional web application** (local demo is allowed; deployment optional, but we deploy for HTTPS/Web NFC).
- **Core functionality must be built during the official hackathon period.** The repo may only hold an empty starter template from before the event.
- **No previously completed or pre-built project.**
- **AI-assisted development is allowed, but every member must understand, explain and demonstrate the code.** Keep code simple and commented.
- **No outside assistance directly developing the output.** AI help is for planning, explaining and building with the team in control; the team owns every line.
- Open-source libraries/APIs allowed **with attribution** (list them in External Resources).
- UI/UX must be **in the real app**. No separate Figma required.
- **No malicious code, offensive content, or features that compromise privacy or security.**
- All members contribute and must be able to explain their part.

### Deadlines
| Item | Deadline |
|---|---|
| One-Page System Summary (PDF, organisers' template, max 1 page) | **Dec 15, 8:00 AM** |
| Web app, source code, presentation materials | **End of dev period, Dec 15 (~2:00 PM)** |
| Changes after deadline | Not allowed |

Only the **team leader** submits.

### Submission folder (Google Drive)
`MINDCRAFT 2026 - Project Submissions / MINDCRAFT - <Team Name>/`
- `01_System_Summary` — PDF
- `02_Web_Application` — deployed link or run-locally instructions
- `03_Source_Code` — GitHub link or zip
- `04_Presentation_Materials` — slides (if any)

### One-Page System Summary (required sections)
| Section | PeerLink content |
|---|---|
| Team Name | (fill in) |
| Project Title | PeerLink |
| Problem Statement | Section 1 problems, condensed |
| Proposed Solution | Tap-to-connect networking + skill exchange with learning credits |
| Target Users | Students of one campus; student orgs |
| Core Features | Tap-to-connect, skill listing, smart matching, learning credits |
| Technology Stack | Next.js, TypeScript, Tailwind, shadcn/ui, Supabase, Vercel, Web NFC |
| Innovation and Expected Impact | NFC-based discovery + credit-based skill economy; peer help any time, any skill, no money |
| External Resources | Next.js, Supabase, shadcn/ui, Tailwind, Web NFC API, any icon/font libraries used |

### Presentation (7 min pitch + live demo, 3 min Q&A)
Must cover: problem and users, solution, core features, UI/UX considerations, technical implementation, **live demo**, impact, future improvements. Everyone should be ready to explain their contribution.

---

## 11. Judging alignment

| Judge | Weight | How PeerLink scores |
|---|---|---|
| **1 — UI/UX & Human-Centred** | 35% | Clear users and pain points; one action per phone screen; match reasons explained; accessible (contrast, labels, focus, keyboard); responsive phone + laptop; loading/empty/error states |
| **2 — Web Dev & RAD** | 35% | Core features working end to end; clean API contract; transactional credit logic (no double-crediting); error handling with clear codes; organised folders; README |
| **3 — Emerging Tech & Responsible AI** | 30% | Web NFC used for real in-person discovery; rule-based transparent matching (AI not required); consent-based sharing; no money or sensitive data; clear pitch |

Special awards we can target: **Best UI/UX**, **Best Project Pitch**.

---

## 12. Planning principles (from our project brief)

- Don't invent statistics or claim every school has these problems. Say "many students" or cite a real source.
- Don't add AI just to look innovative.
- Distinguish what's technically possible, what's feasible in the hackathon, and what fits the real campus.
- **NFC reality check:** not every school ID is NFC-readable (some are 125 kHz RFID or encrypted). Test the actual ID on the demo phone. If it doesn't read, use NTAG stickers or the manual code. Present it honestly as a prototype.
- Philippine context: follow the **Data Privacy Act of 2012** spirit, collect only what's needed, profiles are opt-in, no data shared without a tap or the student's choice.
- Prioritise a working demo over many half-finished features.

---

## 13. Working rules for AI assistants

- Work one step at a time. After each step: explain in plain language, list files changed, give a commit message, wait for "next".
- Don't change sections marked LOCKED. If something seems wrong, say so and ask.
- Front-end chats don't edit back-end folders, and back-end chats don't edit front-end folders.
- If `types/index.ts` or the contract must change, flag it so both sides update together.
- Follow Section 10 event rules at all times. If a request would break one (pre-built code, missing attribution, privacy risk), refuse that part and explain why.
- Help the team understand the code, not just produce it. Judges will ask any member to explain their work.
