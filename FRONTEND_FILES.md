# FRONTEND_FILES.md — what the `frontend` branch adds and who owns what

Read this before editing UI code. Ownership follows **CLAUDE.md Section 4 (Folder ownership)** and **Section 13 (Working rules)**.
Every front-end file starts with a header line `OWNER: Front end · Created by Dang in Step 1 (branch frontend)`, so you can tell at a glance whose file it is.

## Whole project structure (standard Next.js App Router layout)

```
app/
├── (pages)/            FRONT END  pages users see (route group, not in the URL)
│   ├── layout.tsx                 shared app shell for every page
│   ├── page.tsx                   "/" homepage
│   ├── tap/page.tsx               "/tap" Tap / Connect
│   ├── matches/page.tsx           "/matches"
│   ├── sessions/page.tsx          "/sessions"
│   ├── profile/page.tsx           "/profile" My Profile
│   ├── directory/page.tsx         "/directory"
│   └── orgs/page.tsx              "/orgs"
├── api/                BACK END   REST routes (Section 6), server only
│   ├── students/  match/  connect/  skills/  sessions/  orgs/  health/
├── nfc-test/           BACK END   Pau's Web NFC hardware test page (/nfc-test)
├── layout.tsx          FRONT END  fonts + viewport (wraps every page)
└── globals.css         FRONT END  HAU design tokens
components/             FRONT END  layout/ · home/ · tap/ · matches/ · sessions/ · profile/ · directory/ · orgs/ · shared/
hooks/                  FRONT END  React hooks
lib/
├── api.ts              FRONT END  the only file the UI uses to get data
├── mock-data.ts        FRONT END  demo data for offline/mock mode
└── db/                 BACK END   Supabase client, matching, response + validation helpers
public/                 SHARED     static files
CLAUDE.md, README.md, package.json, configs   SHARED
FRONTEND_FILES.md, BACKEND_HANDOFF.md         FRONT END docs
```

How a request flows:
`component → hooks/use-async → lib/api.ts → fetch('/api/...') → app/api/*/route.ts → lib/db/* → Supabase`

## Boundary: do not touch from the front end

| Path | Owner | Status on this branch |
|---|---|---|
| `app/api/` | Back end (Pau) | **Untouched** (merged in from `main` as-is) |
| `lib/db/` | Back end (Pau) | **Untouched** (merged in from `main` as-is) |
| `app/nfc-test/` | Back end (Pau) | **Untouched** |
| `supabase/` | Back end (Pau) | Not in the repo yet |
| `types/index.ts` | Shared (change only together) | Not in the repo yet; front-end types live in `lib/api.ts` |
| `CLAUDE.md`, `README.md`, configs | Shared | **Untouched** |

## Live API or mock data

`lib/api.ts` picks its data source **automatically** when the page loads: it asks `GET /api/students` once. If Supabase answers, the whole session uses Pau's live routes. If not (no keys, no Wi-Fi, database down, or no answer within 3.5 seconds), it uses the demo data and the top bar shows a dashed **Demo data** tag (on phones too). It never mixes the two in one session. Every live call gives up after 10 seconds with a plain "Can't reach the server" message instead of spinning forever, and empty database columns (program, bio, interests, year) are filled with safe defaults so a half-filled profile can't crash a page.

```bash
# .env.local  (git-ignored, never committed)
SUPABASE_URL=...                 # from Pau, server-only
SUPABASE_SERVICE_ROLE_KEY=...    # from Pau, server-only, never share or put in client code
# NEXT_PUBLIC_API_MODE=live      # optional: force live or mock; leave out for automatic
```

Restart `npm run dev` after changing it. Mock mode is the safety net for the pitch if Wi-Fi or Supabase fails.
(We don't probe `/api/health`: it's prerendered at build time and only checks that the keys exist.)

## Directory tree (front-end files only)

```
app/
├── (pages)/
│   ├── layout.tsx               wraps every page in <AppShell>
│   ├── page.tsx                 "/" route → <HomePage />
│   ├── tap/page.tsx             "/tap" → <TapScreen />
│   ├── matches/page.tsx         "/matches" → <MatchesScreen />
│   ├── sessions/page.tsx        "/sessions" → <SessionsScreen />
│   ├── profile/page.tsx         "/profile" → <ProfileScreen />
│   ├── directory/page.tsx       "/directory" → <DirectoryScreen />
│   └── orgs/page.tsx            "/orgs" → <OrgsScreen />
├── layout.tsx                   fonts + mobile viewport        (edited)
└── globals.css                  HAU tokens, depth, animations  (edited)
components/
├── layout/                      app chrome, shared by every page
│   ├── app-shell.tsx
│   ├── top-bar.tsx
│   └── app-nav.tsx
├── home/                        homepage sections (Step 1)
│   ├── home-page.tsx            container: data + modals + layout
│   ├── campus-pass-card.tsx
│   ├── tap-connect-preview.tsx
│   ├── smart-matches.tsx
│   ├── directory-teaser.tsx
│   ├── peer-card.tsx
│   ├── sessions-preview.tsx
│   ├── org-discovery.tsx
│   ├── request-modal.tsx
│   ├── profile-modal.tsx
│   └── match-reason.ts
├── tap/tap-screen.tsx           Tap / Connect (Step 2A)
├── matches/matches-screen.tsx   ranked matches page
├── sessions/                    Sessions page
│   ├── sessions-screen.tsx
│   ├── session-slip.tsx         one session as a registrar slip + confirm
│   └── meetup-spots.tsx
├── profile/profile-screen.tsx   My Profile + Add a skill
├── directory/                   directory-screen.tsx · directory-feed.tsx · skill-categories.ts
├── orgs/orgs-screen.tsx
└── shared/                      reusable building blocks for any page
    ├── graphics.tsx             PeerLink SVG emblem, guilloché, contactless mark, credit seal
    ├── mini-pass.tsx
    ├── match-note.tsx           yellow-pad "why you match" note
    ├── page-header.tsx
    ├── student-line.ts
    ├── button.tsx
    ├── avatar.tsx
    ├── skill-tag.tsx
    ├── modal.tsx
    ├── states.tsx
    └── section-heading.tsx
hooks/
├── use-app.tsx
├── use-nfc.ts
├── use-peer-modals.tsx
├── use-async.ts
├── use-current-student.ts
└── use-directory.ts
lib/
├── api.ts                       typed API bridge (front end)
└── mock-data.ts                 demo data (front end)
FRONTEND_FILES.md                this file
BACKEND_HANDOFF.md               what the UI expects from the API
```

## Every file, and what it does

### Data bridge
| File | Purpose |
|---|---|
| `lib/mock-data.ts` | Demo data in the Section 5 shape: Ana + Ben (Section 8 demo pair), 4 more HAU students, LOOP / CSC-SOC / Code Geeks. Also two UI-only lists (active-now strip, meetup slots). |
| `lib/api.ts` | One typed async function per Section 6 route, each returning `{ ok, code, message, data }`. In live mode it calls Pau's `/api/*` routes; in mock mode it uses `lib/mock-data.ts`. Also reshapes `/api/connect`'s match into the UI's `Match` type, and holds the local types. |
| `hooks/use-app.tsx` | Shared app state every page reads with `useApp()`: everyone in the directory, who "I am" is, live or demo mode, and `refresh()` after a change. |
| `hooks/use-nfc.ts` | Web NFC reader (`NDEFReader`, Chrome on Android only). Reads the tag's text record, or its serial number if it has none. Reports idle / scanning / not supported / blocked / error. |
| `hooks/use-async.ts` | Runs one API call and exposes `loading / error / success` + `reload`. Keeps old data on screen while reloading. |
| `hooks/use-current-student.ts` | The "I am:" picker (no real login). Saved in localStorage; defaults to Ana. |
| `hooks/use-directory.ts` | Loads students together with their skills. |
| `hooks/use-peer-modals.tsx` | The View Profile + Request Session modals, shared by Home, Matches and Directory. |

### Login (any input logs you in)
| File | Purpose |
|---|---|
| `lib/demo-session.ts` | Turns whatever was typed into a profile. `ana`, `ana@…`, `Ana Reyes` or `ANA-2401` → seeded Ana (same for Ben and the others); anything else (`judge@hau.edu.ph`) → a new profile "Judge" with 3 credits and a fixed tap code. Saves it in the `peerlink_demo_session` cookie + localStorage. `NEXT_PUBLIC_DEMO_LOGIN=false` switches this off. |
| `components/auth/log-in.ts` | What Log in / Sign up do: try Supabase Auth first (only if the keys are set and an email was typed, 5 s limit), then fall back to the demo cookie. |
| `app/(auth)/login/page.tsx`, `app/(auth)/signup/page.tsx` | One "Email or name" text field + password; nothing is rejected except an empty field. |
| `components/layout/logout-button.tsx` | Clears the demo cookie, local storage and the Supabase session, then goes to `/login`. |
| `middleware.ts` *(shared, touched for this)* | Lets a page through if there is a Supabase session **or** a demo cookie. |
| `lib/db/auth.ts` *(back end, touched for this)* | `currentStudentId()` reads the demo cookie when there is no Supabase user, and creates the student row if needed. A profile that has its own Supabase login can't be opened through the cookie. |

### Layout (`components/layout/`)
| File | Purpose |
|---|---|
| `app-shell.tsx` | Wraps every page: skip link, top bar, nav, loading/error states, and the `useApp()` data. |
| `top-bar.tsx` | PeerLink emblem + wordmark, verified `HAU · School of Computing` pill, "I am:" dropdown, credits chip, and a "Demo data" tag when not live. |
| `app-nav.tsx` | Floating rounded bottom bar on phones (safe-area padding), sidebar rail on `lg:` screens. Every item is a real page. Phone bottom bar: Home, Tap / Connect, Matches, Sessions, My Profile. Desktop sidebar adds "Explore": Directory, Orgs (on phones those are linked from the homepage sections). |

### Homepage (`components/home/`)
| File | Purpose |
|---|---|
| `home-page.tsx` | A dashboard: your pass, the tap preview, top 2 matches, your next session slips, a directory teaser and orgs. One column on phones, main + right rail on desktop. Full lists live on their own pages. |
| `campus-pass-card.tsx` | The hero, drawn like a real HAU ID: lanyard slot, ID-photo box, varsity-lettered name, typewritten fields, barcode + tap code, gold credit stamp, Tap / Enter Code buttons. |
| `tap-connect-preview.tsx` | Interactive handshake: press Play and two mini passes slide together, then the overlap chips appear. "Try a real tap" is outlined so the pass's gold Tap button stays the one main action. |
| `smart-matches.tsx` | Top 2 matches + "All matches" link. |
| `directory-teaser.tsx` | Active-on-campus faces + a search box that opens `/directory?q=…`. Phones reach Directory from here. |
| `peer-card.tsx` | One student card: yellow-pad reason, tags (matched ones outlined in dark gold), Request 1-Cr Session + View Profile. Only the best match gets the filled maroon button; the rest are outlined, so a list isn't a wall of maroon. |
| `sessions-preview.tsx` | The 2 slips that matter most (yours to sign first) + "All" link. |
| `org-discovery.tsx` | Orgs with crests; each row opens `/orgs`. Phones reach Orgs from here. |
| `request-modal.tsx` / `profile-modal.tsx` | Request a session (cost, and your balance before → after; blocked with a plain reason at 0 credits) / view a full profile. |
| `match-reason.ts` | Turns a match into one sentence. |

### Tap / Connect (`components/tap/`, route `/tap`)
| File | Purpose |
|---|---|
| `tap-screen.tsx` | Start scanning (Web NFC) + an always-visible registrar "Enter code" field. Five results: matched (two passes + yellow-pad reason + Request session), no overlap yet, unknown code (or your own ID), NFC not supported, network error. Practice link for laptops/iPhones. Replaces the old connect modal. |

### Full pages (Part 3)
| File | Purpose |
|---|---|
| `matches/matches-screen.tsx` | Every match, ranked (No. 1, No. 2…) with the score spelled out ("9 pts · 2 skill overlaps") and the reason on yellow pad. |
| `sessions/sessions-screen.tsx` | Slips sorted into "Needs your signature", "Waiting on the other side", "Done". Meetup spots on the side. |
| `sessions/session-slip.tsx` | One session as a registrar slip: teacher + learner signature boxes, a rubber stamp ("WAITING FOR ANA" → "VERIFIED & COMPLETED"), and the Confirm button only for whoever still has to sign. |
| `sessions/meetup-spots.tsx` | Suggested campus spots + "Propose Time & Spot" (honest preview: no API route to save it yet). |
| `profile/profile-screen.tsx` | Your pass (without the tap buttons), bio, interests, what a tap shares, your skills, and the Add a skill form on yellow pad (suggests existing skill names; handles duplicates). |
| `directory/directory-screen.tsx` | Full directory page. `?q=Figma` pre-fills the search. |
| `directory/directory-feed.tsx` | Search (visible label), category pills, Active on Campus Now strip, peer cards. Filters the loaded list, so typing is instant. |
| `directory/skill-categories.ts` | Maps skill names to the filter pills. |
| `orgs/orgs-screen.tsx` | Org crests, recruiting skills (yours ticked + outlined in dark gold), a "Show orgs that need" filter (instant, no extra request), and "Find classmates with X" links. |

### Shared (`components/shared/`)
| File | Purpose |
|---|---|
| `graphics.tsx` | Hand-made inline SVGs: PeerLink emblem (two woven links), guilloché security pattern (spirograph formula), contactless mark, Learning Credits gold rubber stamp, ID barcode generated from the tap code, session-slip ConfirmStamp, OrgCrest shields, and SpotArt drawings for empty states. Stamps share one ink filter (rough edges + specks where ink didn't take). No image files. |
| `match-note.tsx` | The yellow-pad "why you match" note + Kalam "Perfect swap!". Used on cards, the profile modal and the tap result. |
| `page-header.tsx` | Eyebrow + varsity title + one sentence at the top of each page. |
| `student-line.ts` | "BS Computer Science · Year 3", skipping empty fields (never prints "Year null"). |
| `mini-pass.tsx` | Small HAU pass (name, program, tap code) used on the tap result and the homepage handshake preview. |
| `button.tsx` | Primary (maroon), secondary, gold and ghost buttons, ≥44px tall, press feedback. |
| `avatar.tsx` | Initials avatars (no photos stored). |
| `skill-tag.tsx` | Pastel Can Teach (green) / Wants to Learn (blue) tags. |
| `modal.tsx` | Accessible modal on native `<dialog>` (focus trap, Esc to close). Bottom sheet on phones. |
| `states.tsx` | Loading skeleton, empty (with a drawing and a next step) and error blocks. |
| `section-heading.tsx` | Section title + one-line explainer. |

### Edited create-next-app files
| File | Change |
|---|---|
| `app/layout.tsx` | Fonts from HAU student life: **Graduate** (varsity-jacket lettering: wordmark, names, headings, credit numbers), **Atkinson Hyperlegible Next** (body, built for legibility), **Courier Prime** (registrar typewriter: tap codes, field labels), **Kalam** (pen note, only on "Perfect swap!"). Mobile viewport with `viewport-fit=cover`. |
| `app/globals.css` | HAU colour tokens (Section 7), `.yellow-pad` ruled-paper match notes, lanyard slot, card depth, focus rings, safe-area helpers, handshake + stamp animations, reduced-motion off switch. |
| `app/page.tsx` | **Deleted.** It was the create-next-app placeholder and clashed with `app/(pages)/page.tsx` (both are `/`). |

### Shared files touched (please review)
| File | Change | Why |
|---|---|---|
| `package.json`, `package-lock.json` | Added `lucide-react` only | Section 7 asks for Lucide icons. ISC licence: list under External Resources. |

## Accessibility checks (Part 1 audit, Dec 15)

- Text and badge contrast all ≥ 4.5:1 (lowest: white/80 on the pass, 5.5:1). Placeholders 4.8:1.
- Focus ring: maroon on light surfaces (11:1), pale gold on the maroon pass (6.9:1). Input outlines 3.6:1.
- "Skip to content" link, labelled inputs, 16px input text (no iOS zoom), 44px+ tap targets, screen-reader note when "I am:" changes.
- No horizontal scroll at 375, 390 and 1440 wide on all 7 pages. Animations switch off with reduced motion.
- Part 3 check: one `<h1>` per page, every input/select has a visible label, inputs 16px, buttons ≥44px.
- Part 3 deep audit (Dec 15): keyboard Tab order checked (skip link → I am → nav → page), Esc closes dialogs and returns focus, reduced motion stops looping pings/spinners (not just shortens them), match outlines use `gold-600` (#B08325, ≥3:1 on every chip tint) plus a hidden "(part of your match)" label, org fits get a tick as well as colour.
- Next 16 `cacheComponents` keeps the last page hidden in the DOM, so ids that appear on two pages (the pass title) use `useId()`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run build` also needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (never committed), because the back end's `/api/health` reads them at build time. The homepage itself runs on mock data.

## Demo script check (Section 8)

1. "I am: Ana" → 3 credits, teaches Python, wants Figma.
2. Tap / Scan Student ID → `/tap` → Start scanning (Android) or Enter code `BEN-2402` → "You matched!" on yellow pad.
3. Request Figma session → See Sessions (`/sessions`): slip stamped "WAITING FOR BOTH".
4. Switch "I am:" to Ben → Confirm → stamp "WAITING FOR ANA", credits unchanged.
5. Switch to Ana → Confirm → stamp "VERIFIED & COMPLETED", credit chip re-stamps. Ben 4, Ana 2.
6. Directory search, Orgs.

Mock data lives in browser memory, so a page refresh resets the demo.

## Notes on Pau's API (Step 2 audit)
- `/api/students/by-code/[code]` matches the code exactly (case-sensitive). The UI uppercases typed codes; NFC tags are sent as read.
- `/api/connect` returns `bTeachesAWants` / `aTeachesBWants`; `lib/api.ts` renames them to `theyTeachYouWant` / `youTeachTheyWant`.
- `/api/connect` rejects tapping your own ID; the tap screen catches that first and says so.
- `supabase/` SQL and the `confirm_session` function aren't in the repo yet.
- `/api/students/by-code/[code]` answers `STUDENT_NOT_FOUND` for ANY database error (including "database down"), so a tap during an outage says "Unknown code". Flagged for Pau in BACKEND_HANDOFF.md §7.
- If Supabase can't be reached, routes take about 7 s to fail; the UI caps its wait (3.5 s probe, 10 s per call).

## External resources used (for the System Summary)
Next.js, React, Tailwind CSS, lucide-react (ISC), Google Fonts via `next/font`: Graduate, Atkinson Hyperlegible Next, Courier Prime, Kalam (all SIL Open Font License).
