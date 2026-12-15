/**
 * lib/demo-session.ts — "anything you type logs you in" for the prototype.
 * OWNER: Front end · Created by Dang (branch main)
 *
 * Used by the login/signup pages (browser), middleware.ts (edge of every request)
 * and lib/db/auth.ts (API write routes), so it has no server-only or browser-only imports.
 *
 * 1. resolveLogin("ana")            → the seeded demo student Ana (by first name, full name,
 *    resolveLogin("ana@hau.edu.ph")    email prefix or tap code), so the Section 8 demo works.
 *    resolveLogin("judge@hau.edu.ph") → a new profile "Judge" with a fixed tap code made from
 *                                       what was typed, so the same input is the same person.
 * 2. The result is kept in the `peerlink_demo_session` cookie (readable by the server and the
 *    browser) and mirrored in localStorage. Supabase Auth is still tried first where it's set up;
 *    this cookie is the fallback when it isn't (see app/(auth)/login/page.tsx).
 *
 * Honest limit: this is a prototype login. Anyone can type "ana" and act as Ana, the same as the
 * old "I am:" dropdown (CLAUDE.md Section 3 rule 5). Real accounts (Supabase users that signed up
 * themselves) can't be reached this way: lib/db/auth.ts refuses them.
 */
import { students as seededStudents } from "./mock-data";

export const DEMO_COOKIE = "peerlink_demo_session";

/**
 * Is the "any name logs you in" fallback on?
 *   NEXT_PUBLIC_DEMO_LOGIN=true  → always on
 *   NEXT_PUBLIC_DEMO_LOGIN=false → always off
 *   not set → off when Supabase is configured (real accounts only), on when it isn't
 *             (an offline laptop with no keys can still run the demo).
 */
export const demoLoginOn = () => {
  const flag = process.env.NEXT_PUBLIC_DEMO_LOGIN;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
};
const STORAGE_KEY = "peerlink:demo-session";
const WEEK = 60 * 60 * 24 * 7;

/** Who the cookie says you are. `code` is the student's tap code (unique in the database). */
export type DemoProfile = {
  code: string;
  name: string;
  program: string;
  seeded: boolean; // one of the six demo students (Ana, Ben, ...)
};

/** Tap codes of the seeded demo students (same in lib/mock-data.ts and supabase/seed.sql). */
export const SEEDED_CODES = seededStudents.map((s) => s.nfc_code.toUpperCase());

/** "Ana.Reyes", "ana reyes", "ANA-2401" → "ana reyes", "ana 2401": compare loosely. */
const loose = (s: string) => s.toLowerCase().replace(/[\s._\-+]+/g, " ").trim();

/** The part before "@" for emails, or the whole text. */
const localPart = (input: string) => (input.includes("@") ? input.split("@")[0] : input);

/** "juan.dela.cruz@gmail.com" → "Juan Dela Cruz", "judge@hau.edu.ph" → "Judge". */
export function displayNameFrom(input: string): string {
  const words = localPart(input.trim())
    .split(/[\s._\-+]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}'’]/gu, ""))
    .filter((w) => w && !/^\d+$/.test(w)); // drop bare numbers like "2024"
  const name = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ")
    .slice(0, 60)
    .trim();
  return name || "HAU Student";
}

/** Short, stable hash (FNV-1a) → 4 easy-to-type characters, first one a letter. */
function hash4(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
  let out = letters[h % letters.length];
  for (let i = 0; i < 3; i++) {
    h = Math.floor(h / 32);
    out += chars[h % chars.length];
  }
  return out;
}

/** A tap code for a new profile: "Judge" + "judge@hau.edu.ph" → "JUD-K7QX". Same input → same code. */
function guestCode(name: string, identity: string): string {
  const prefix = (name.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase() + "XXX").slice(0, 3);
  return `${prefix}-${hash4(loose(identity))}`;
}

/**
 * Turns whatever was typed into a profile. Never fails: empty input is handled by the form.
 * `nameHint` / `program` come from the Sign up form (optional).
 */
export function resolveLogin(identifier: string, nameHint = "", program = ""): DemoProfile {
  const raw = loose(identifier);
  const local = loose(localPart(identifier));
  const seeded = seededStudents.find((s) => {
    const first = loose(s.name.split(" ")[0]);
    return raw === loose(s.nfc_code) || local === first || local === loose(s.name) || loose(nameHint) === loose(s.name);
  });
  if (seeded) return { code: seeded.nfc_code.toUpperCase(), name: seeded.name, program: seeded.program, seeded: true };

  const name = nameHint.trim() ? displayNameFrom(nameHint) : displayNameFrom(identifier);
  return { code: guestCode(name, identifier), name, program: program.trim().slice(0, 80), seeded: false };
}

/** Cookie text ⇄ profile. Anything malformed or oversized reads as "not logged in". */
export function encodeProfile(p: DemoProfile): string {
  return encodeURIComponent(JSON.stringify({ c: p.code, n: p.name, p: p.program }));
}

export function decodeProfile(value: string | undefined | null): DemoProfile | null {
  if (!value || value.length > 600) return null;
  try {
    const o = JSON.parse(decodeURIComponent(value)) as { c?: unknown; n?: unknown; p?: unknown };
    const code = typeof o.c === "string" ? o.c.trim().toUpperCase() : "";
    const name = typeof o.n === "string" ? o.n.trim().slice(0, 60) : "";
    const program = typeof o.p === "string" ? o.p.trim().slice(0, 80) : "";
    if (!/^[A-Z0-9-]{3,20}$/.test(code) || !name) return null;
    // "seeded" is worked out here, never trusted from the cookie.
    return { code, name, program, seeded: SEEDED_CODES.includes(code) };
  } catch {
    return null;
  }
}

/* ---------------- Browser only ---------------- */

/** The profile in this browser's cookie, or null. */
export function readDemoSession(): DemoProfile | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${DEMO_COOKIE}=`));
  return decodeProfile(hit?.slice(DEMO_COOKIE.length + 1));
}

/** Logs this browser in as `p` (cookie for the server + localStorage copy). */
export function writeDemoSession(p: DemoProfile) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${DEMO_COOKIE}=${encodeProfile(p)}; Path=/; Max-Age=${WEEK}; SameSite=Lax${secure}`;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // private mode / storage full: the cookie alone is enough
  }
}

/** Logs this browser out of the demo session. */
export function clearDemoSession() {
  document.cookie = `${DEMO_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
}
