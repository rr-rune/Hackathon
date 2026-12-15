# PeerLink

**Your next teacher might be sitting beside you. Tap to find out.**

PeerLink is a campus networking and peer-to-peer skill exchange web app for Holy Angel University (HAU) students. It was built during MINDCRAFT: Human by Design (Dec 14–15, 2026).

**Live demo:** https://hackathon-umber-phi.vercel.app

## Features

- **Accounts:** sign up and log in with email and password (Supabase Auth).
- **Tap to connect:** tap a classmate's ID or tag, paste a serial number copied from the NFC Tools app, or type their short code. Every tap screen keeps the manual code field visible.
- **Link your school ID:** on My Profile, save your ID's serial number so classmates who tap it get your profile.
- **Skills:** each student lists what they *can teach* and *want to learn*.
- **Matching:** rule-based overlap (teach ↔ want, shared interests, same program). Every match explains why in one sentence. No AI.
- **Sessions:** request a session with a classmate. It completes only when both sides confirm.
- **Learning credits:** everyone starts with 3. Peer sessions don't move credits, so two friends can't farm them. Organizations award credits for their workshops (tutee +1, tutor +2) and offer rewards to spend them on. In this prototype, workshops and rewards are sample data, and attendance is confirmed with a demo button.
- **Browse:** a student directory and an Organizations page (LOOP, CSC-SOC, Code Geeks). Matches can be filtered by All, Peers, or Orgs & councils.

The full concept, rules and API contract are in [CLAUDE.md](CLAUDE.md), the team's source of truth.

## Tech stack

Next.js 16 (App Router, TypeScript) · React 19 · Tailwind CSS 4 · Supabase (Postgres + Auth) · Web NFC · lucide-react · Vercel

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Without any environment variables, the app runs on built-in demo data. Any name logs you in (try `ana` or `ben`).

To use a real Supabase project, create `.env.local`. It is git-ignored, so never commit it.

```bash
NEXT_PUBLIC_SUPABASE_URL=...        # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=...   # publishable / anon key (safe in the browser)
SUPABASE_URL=...                    # same project URL, used by server routes
SUPABASE_SERVICE_ROLE_KEY=...       # secret key: server only, never share or commit
```

Optional switches:

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_DEMO_LOGIN=true` | Allow the "any name logs in" demo login even when Supabase is set up |
| `NEXT_PUBLIC_REQUIRE_LOGIN=false` | Turn login off entirely (offline demo) |
| `NEXT_PUBLIC_API_MODE` | Force `live` (API routes) or `mock` (demo data) instead of auto-detecting |

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

### Database setup

In the Supabase SQL Editor, run the files in `supabase/` in this order:

1. `schema.sql` creates the tables.
2. `seed.sql` adds the sample data.
3. `card-link.sql` enables school ID linking.
4. `org-credits.sql` makes peer sessions stop moving credits.

`demo-accounts.sql` links the seeded demo students to logins, and `reset.sql` clears the data.

## NFC notes

- Web NFC only works in **Chrome on Android over HTTPS**, so use the deployed site. iPhones can't use Web NFC; they use the code field or the paste button.
- Many school IDs (for example MIFARE Classic) can't be read by Chrome. For these, read the ID in the **NFC Tools** Android app, copy its Serial number, and use **Paste from NFC Tools**.
- A writable tag can carry a tap link (`/tap?code=<CODE>`). On My Profile, copy it and write it with NFC Tools → Write → URL / URI. Any Android phone that taps the tag opens that student's profile.
- `/nfc-test` is a small page for checking that a phone can read tags.

## Project structure

```
app/
├── (auth)/          login and signup pages
├── (pages)/         app pages: home, tap, matches, sessions, profile, directory, orgs
├── api/             REST routes: students, match, connect, skills, sessions, orgs, me, auth, health
├── nfc-test/        Web NFC hardware test page
├── layout.tsx       fonts and root layout
└── globals.css      design tokens (HAU maroon and gold)
components/          UI by area: auth, tap, profile, matches, sessions, orgs, directory, layout, shared, motion
hooks/               React hooks (app state, NFC reader, NFC Tools paste)
lib/
├── api.ts           the only way the UI gets data (live API or demo data)
├── nfc.ts           reads codes, serial numbers and tap links
├── db/              server-side Supabase access, matching, validation
└── supabase/        Supabase browser/server clients for login
middleware.ts        sends logged-out visitors to /login
supabase/            SQL: schema, seed and migrations
public/orgs/         organization logos
```

Request flow: `component → lib/api.ts → /api/* route → lib/db → Supabase`

## Team

| Area | Who | Folders |
|---|---|---|
| Front end | Ney, Gil, Raz, Dang | `app/(pages)`, `app/(auth)`, `components/`, `hooks/`, `lib/api.ts` |
| Back end | Pau | `app/api/`, `lib/db/`, `supabase/` |

See [FRONTEND_FILES.md](FRONTEND_FILES.md) (front-end file map) and [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md) (API notes).

## Privacy

- A tap shares only name, program, skills and interests.
- Passwords are handled by Supabase Auth and never stored in PeerLink's tables.
- A student code or ID serial number identifies a student; it is not a password.
- No money or payment data.

## External resources

Next.js, React, Tailwind CSS and lucide-react (open source), Supabase, the Web NFC API (W3C), and Google Fonts via `next/font`: Source Serif 4, Public Sans and IBM Plex Mono (SIL Open Font License). The NFC Tools app by wakdev is used only as an optional companion app on Android. Organization logos belong to their organizations.

AI coding assistants were used for planning and building, with the team in control; every member can explain the code.
