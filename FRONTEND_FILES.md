# FRONTEND_FILES.md — what the `frontend` branch adds and who owns what

Read this before editing UI code. Ownership follows **CLAUDE.md Section 4 (Folder ownership)** and **Section 13 (Working rules)**.
Every front-end file starts with a header line `OWNER: Front end · Created by Dang in Step 1 (branch frontend)`, so you can tell at a glance whose file it is.

## Boundary: do not touch from the front end

| Path | Owner | Status on this branch |
|---|---|---|
| `app/api/` | Back end (Pau, `backend` branch) | **Untouched** |
| `lib/db/` | Back end (Pau, `backend` branch) | **Untouched** |
| `supabase/` | Back end (Pau, `backend` branch) | **Untouched** (does not exist yet) |
| `types/index.ts` | Shared (change only together) | **Untouched** (does not exist yet; front-end types live in `lib/api.ts` for now) |
| `CLAUDE.md`, `README.md`, configs | Shared | **Untouched** |

## Directory tree (front-end files only)

```
app/
├── (pages)/
│   └── page.tsx                 "/" route → <HomePage />
├── layout.tsx                   fonts + mobile viewport        (edited)
└── globals.css                  HAU tokens, depth, animations  (edited)
components/
├── layout/                      app chrome, shared by every page
│   ├── top-bar.tsx
│   └── app-nav.tsx
├── home/                        homepage sections (Step 1)
│   ├── home-page.tsx            container: data + modals + layout
│   ├── campus-pass-card.tsx
│   ├── tap-connect-preview.tsx
│   ├── connect-modal.tsx
│   ├── smart-matches.tsx
│   ├── directory-feed.tsx
│   ├── peer-card.tsx
│   ├── sessions-preview.tsx
│   ├── org-discovery.tsx
│   ├── request-modal.tsx
│   ├── profile-modal.tsx
│   ├── match-reason.ts
│   └── skill-categories.ts
└── shared/                      reusable building blocks for any page
    ├── graphics.tsx             PeerLink SVG emblem, guilloché, contactless mark, credit seal
    ├── button.tsx
    ├── avatar.tsx
    ├── skill-tag.tsx
    ├── modal.tsx
    ├── states.tsx
    └── section-heading.tsx
hooks/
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
| `lib/api.ts` | One typed async function per Section 6 route, each returning `{ ok, code, message, data }`. Uses mock data today; each has a `TODO(backend)` fetch line. Holds the local types and the rule-based match score. |
| `hooks/use-async.ts` | Runs one API call and exposes `loading / error / success` + `reload`. Keeps old data on screen while reloading. |
| `hooks/use-current-student.ts` | The "I am:" picker (no real login). Saved in localStorage; defaults to Ana. |
| `hooks/use-directory.ts` | Loads students together with their skills. |

### Layout (`components/layout/`)
| File | Purpose |
|---|---|
| `top-bar.tsx` | PeerLink emblem + wordmark, verified `HAU · School of Computing` pill, "I am:" dropdown, credits chip. |
| `app-nav.tsx` | Floating rounded bottom bar on phones (safe-area padding), sidebar rail on `lg:` screens. Items scroll to homepage sections for now. |

### Homepage (`components/home/`)
| File | Purpose |
|---|---|
| `home-page.tsx` | Loads students, matches, sessions and orgs; holds which modal is open; lays out the page (one column on phones, sidebar + main + right rail on desktop). |
| `campus-pass-card.tsx` | The hero: a Maroon ID-card design with guilloché linework, contactless mark, tap code in mono, gold credit seal, and the Tap / Enter Code buttons. |
| `tap-connect-preview.tsx` | Interactive handshake: press Play and two mini passes slide together, then the overlap chips appear. |
| `connect-modal.tsx` | The Tap / Enter Code modal. Handles matched, no overlap, unknown code, NFC not supported and network error. Code field always visible. |
| `smart-matches.tsx` | Top matches, each with a gold one-sentence "why". |
| `directory-feed.tsx` | Search (visible label), filter pills, Active on Campus Now strip, peer cards. |
| `peer-card.tsx` | One student card: tags, match banner, Request 1-Cr Session + View Profile. |
| `sessions-preview.tsx` | Your sessions, who still needs to confirm, Confirm button; meetup slots and a Propose Time & Spot preview. |
| `org-discovery.tsx` | Recruiting orgs + View Recruiting Skills modal. |
| `request-modal.tsx` / `profile-modal.tsx` | Request a session (shows credit cost) / view a full profile. |
| `match-reason.ts` | Turns a match into one sentence. |
| `skill-categories.ts` | Maps skill names to the filter pills. |

### Shared (`components/shared/`)
| File | Purpose |
|---|---|
| `graphics.tsx` | Hand-made inline SVGs: PeerLink emblem (two interlocking links), guilloché security pattern (drawn from a spirograph formula), contactless mark, Learning Credits coin seal. No image files. |
| `button.tsx` | Primary (maroon), secondary, gold and ghost buttons, ≥44px tall, press feedback. |
| `avatar.tsx` | Initials avatars (no photos stored). |
| `skill-tag.tsx` | Pastel Can Teach (green) / Wants to Learn (blue) tags. |
| `modal.tsx` | Accessible modal on native `<dialog>` (focus trap, Esc to close). Bottom sheet on phones. |
| `states.tsx` | Loading skeleton, empty and error blocks. |
| `section-heading.tsx` | Section title + one-line explainer. |

### Edited create-next-app files
| File | Change |
|---|---|
| `app/layout.tsx` | Fonts: **Space Grotesk** (headings, wordmark, credit numbers), **DM Sans** (body), **JetBrains Mono** (tap codes). Mobile viewport with `viewport-fit=cover`. |
| `app/globals.css` | HAU colour tokens (Section 7), card depth shadows, focus rings, safe-area helpers, handshake animation, reduced-motion off switch. |
| `app/page.tsx` | **Deleted.** It was the create-next-app placeholder and clashed with `app/(pages)/page.tsx` (both are `/`). |

### Shared files touched (please review)
| File | Change | Why |
|---|---|---|
| `package.json`, `package-lock.json` | Added `lucide-react` only | Section 7 asks for Lucide icons. ISC licence: list under External Resources. |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run build` also needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (never committed), because the back end's `/api/health` reads them at build time. The homepage itself runs on mock data.

## Demo script check (Section 8)

1. "I am: Ana" → 3 credits, teaches Python, wants Figma.
2. Tap / Scan Student ID → Start scanning → Demo tap (or Enter Code `BEN-2402`) → "You matched!"
3. Request Figma session.
4. Switch "I am:" to Ben → Sessions → Confirm → "Waiting for Ana", credits unchanged.
5. Switch to Ana → Confirm → completed. Ben 4, Ana 2.

Mock data lives in browser memory, so a page refresh resets the demo.

## External resources used (for the System Summary)
Next.js, React, Tailwind CSS, lucide-react (ISC), Google Fonts via `next/font`: Space Grotesk, DM Sans, JetBrains Mono (all SIL Open Font License).
