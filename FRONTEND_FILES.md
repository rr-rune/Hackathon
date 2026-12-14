# FRONTEND.md — Front-end map (who owns what)

Read this before editing UI code. Ownership follows **CLAUDE.md Section 4 (Folder ownership)** and **Section 13 (Working rules)**.
Every front-end file starts with a header line `OWNER: Front end · Created by Dang in Step 1`, so you can tell at a glance.

## Who owns which folder

| Area | Owner | Folders / files | Rule |
|---|---|---|---|
| **Front end** | Ney, Gil, Raz, Dang | `app/(pages)/`, `components/`, `hooks/`, `lib/api.ts`, `lib/mock-data.ts`, `app/layout.tsx`, `app/globals.css`, `FRONTEND.md`, `BACKEND_HANDOFF.md` | Front-end chats edit only these |
| **Back end** | Pau | `app/api/`, `lib/db/`, `supabase/` | Front end never touches these |
| **Shared** | Both, together | `types/index.ts`, `CLAUDE.md`, `package.json`, `package-lock.json`, `README.md`, config files | Flag a change first, agree, then edit |

## What Dang changed in Step 1 (branch `feat/frontend-homepage`)

### New files (front end)
| File | What it does |
|---|---|
| `app/(pages)/page.tsx` | The `/` route. Renders `<HomePage />`. `(pages)` is a route group, so it does not appear in the URL. |
| `lib/mock-data.ts` | Demo data in the Section 5 shape: Ana + Ben (demo pair), 4 more HAU students, LOOP / CSC-SOC / Code Geeks. |
| `lib/api.ts` | One typed async function per Section 6 endpoint, returning `{ ok, code, message, data }`. Uses mock data now; each has a `TODO(backend)` fetch line. Also holds the local types until `types/index.ts` exists. |
| `hooks/use-async.ts` | Runs an API call and gives `loading / error / success` states. |
| `hooks/use-current-student.ts` | The "I am:" picker, saved in localStorage. Defaults to Ana. |
| `hooks/use-directory.ts` | Loads all students with their skills. |
| `components/ui/*` | Small reusable pieces: `button`, `avatar`, `skill-tag`, `modal` (native `<dialog>`), `states` (loading / empty / error). |
| `components/layout/top-bar.tsx` | Wordmark, verified HAU pill, "I am:" dropdown, credits chip. |
| `components/layout/app-nav.tsx` | Floating bottom nav on phones (safe-area padding), sidebar on desktop. |
| `components/home/home-page.tsx` | The homepage container: loads data, holds modal state, lays out sections. |
| `components/home/campus-pass-card.tsx` | Maroon & Gold hero card with credits and the Tap / Enter Code buttons. |
| `components/home/tap-connect-preview.tsx` | Visual explainer of two IDs connecting + overlap. |
| `components/home/connect-modal.tsx` | Tap / code modal with every tap result state (matched, no overlap, unknown code, NFC not supported, network error). |
| `components/home/smart-matches.tsx` | Top ranked matches with plain-English reasons. |
| `components/home/directory-feed.tsx` | Search, filter pills, "Active on campus now" strip, peer cards. |
| `components/home/peer-card.tsx` | One student card (tags, gold match banner, two actions). |
| `components/home/sessions-preview.tsx` | Your sessions with Confirm button + meetup slots + "Propose Time & Spot" preview. |
| `components/home/org-discovery.tsx` | Recruiting orgs + "View Recruiting Skills" modal. |
| `components/home/request-modal.tsx`, `profile-modal.tsx` | "Request 1-Cr Session" and "View Profile" modals. |
| `components/home/match-reason.ts` | Turns a match into one sentence ("Ben teaches Figma, which you want to learn…"). |
| `components/home/skill-categories.ts` | Maps skills to the filter pills (WebDev, Figma, Editing, Photo, Math). |
| `components/home/section-heading.tsx` | Shared section title. |
| `FRONTEND.md` | This file. |
| `BACKEND_HANDOFF.md` | What the front end expects from Pau's API routes. |

### Replaced create-next-app defaults (front end)
| File | Change |
|---|---|
| `app/layout.tsx` | Geist fonts → Plus Jakarta Sans + Fraunces; mobile viewport (`viewport-fit=cover`, theme colour). |
| `app/globals.css` | Default colours → HAU design tokens (maroon, gold, pastel chips), focus rings, safe-area helpers. |
| `app/page.tsx` | **Deleted.** It was the create-next-app placeholder and would clash with `app/(pages)/page.tsx` (both are `/`). |

### Shared files touched (please review)
| File | Change | Why |
|---|---|---|
| `package.json`, `package-lock.json` | Added `lucide-react` (one dependency, nothing else changed) | Section 7 asks for Lucide icons. Open-source, ISC licence: add to **External Resources** in the System Summary. |

### Not touched
`app/api/`, `lib/db/`, `supabase/`, `types/index.ts`, `CLAUDE.md`, `README.md`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `branch-test.txt`.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run build` also needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set (in `.env.local`, never committed) because the back end's `/api/health` route reads them at build time. The homepage itself uses mock data and needs no keys.

## Demo script check (Section 8)

1. "I am: Ana" → 3 credits, teaches Python, wants Figma.
2. **Tap / Scan Student ID** → Start scanning → Demo tap (or type `BEN-2402`) → "You matched!"
3. **Request Figma session**.
4. Switch "I am:" to Ben → Sessions → **Confirm** → "Waiting for Ana", credits unchanged.
5. Switch back to Ana → **Confirm** → completed. Ben 4, Ana 2.

Mock data lives in browser memory, so refreshing the page resets the demo.
