# PeerLink

**Your next teacher might be sitting beside you. Tap to find out.**

PeerLink is a campus networking and peer-to-peer skill exchange web app for Holy Angel University (HAU) students, built for MINDCRAFT: Human by Design (Dec 14–15, 2026).

- **Tap to connect:** tap student IDs (Web NFC) or type a short code to swap profiles.
- **Skill listing:** each student lists what they *can teach* and *want to learn*.
- **Smart matching:** rule-based overlap, and every match explains why in one sentence. No AI.
- **Learning credits:** everyone starts with 3. Teaching earns 1, learning spends 1, and credits move only when both sides confirm. No money.
- **Also:** browse the directory, suggested meetup spots, and orgs recruiting by skill.

The full concept, rules and API contract are in [CLAUDE.md](CLAUDE.md), the team's source of truth.

## Tech stack

Next.js (App Router, TypeScript) · Tailwind CSS · Supabase (Postgres) · Web NFC · lucide-react · Google Fonts (Graduate, Atkinson Hyperlegible Next, Courier Prime, Kalam)

## Run it locally

```bash
npm install                        # then create .env.local (see below)
npm run dev                        # http://localhost:3000
```

`.env.local` (git-ignored, never commit it):

```bash
SUPABASE_URL=...                  # server-only, ask Pau
SUPABASE_SERVICE_ROLE_KEY=...     # server-only, never share or commit
NEXT_PUBLIC_API_MODE=live         # live = real /api routes; leave out to use built-in demo data
```

Web NFC needs Chrome on Android over HTTPS (use the Vercel deployment). Every tap screen also has a manual code field.

## Project structure

```
app/
├── (pages)/        front end: pages users see ("/" homepage)
├── api/            back end: REST routes (students, match, connect, skills, sessions, orgs, health)
├── nfc-test/       back end: Web NFC hardware test page
├── layout.tsx      front end: fonts + viewport
└── globals.css     front end: HAU design tokens
components/         front end: layout/ · home/ · shared/
hooks/              front end: React hooks
lib/
├── api.ts          front end: the only way the UI gets data
├── mock-data.ts    front end: demo data (offline / mock mode)
└── db/             back end: Supabase client, matching, validation, responses
public/             static files
```

Request flow: `component → lib/api.ts → /api/* route → lib/db → Supabase`

## Team and ownership

| Area | Who | Folders | Branch |
|---|---|---|---|
| Front end | Ney, Gil, Raz, Dang | `app/(pages)`, `components/`, `hooks/`, `lib/api.ts`, `lib/mock-data.ts` | `frontend` |
| Back end | Pau | `app/api/`, `lib/db/`, `supabase/` | `backend` |
| Shared | Everyone, together | `CLAUDE.md`, `types/`, `package.json`, configs, this README | via review |

Never push straight to `main`. See [FRONTEND_FILES.md](FRONTEND_FILES.md) (front-end file map) and [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md) (API contract the UI uses).

## Demo script

1. Pick "Ana" in **I am:** (3 credits, teaches Python, wants Figma).
2. Tap Ben's ID (or enter `BEN-2402`): "You matched! Ben teaches Figma, which you want to learn. You teach Python, which Ben wants."
3. Ana requests a Figma session.
4. Switch to Ben and confirm: status shows waiting for Ana, credits unchanged.
5. Switch to Ana and confirm: completed. Ben 4 credits, Ana 2.

## External resources

Next.js (MIT), React (MIT), Tailwind CSS (MIT), Supabase, Web NFC API (W3C), lucide-react (ISC), and Google Fonts via `next/font`: Graduate, Atkinson Hyperlegible Next, Courier Prime and Kalam (all SIL Open Font License). All illustrations, crests and stamps are hand-written inline SVG in `components/shared/graphics.tsx` (no stock images). AI coding assistants were used for planning and building with the team in control; every member can explain the code.
