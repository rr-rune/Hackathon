// "Who is making this request?" — used by every write route and by GET /api/me.
//
// CLAUDE.md Section 3 rule 5: every write must come from the logged-in student, so nobody
// can act as someone else. Two ways to be logged in, checked in this order:
//   1. Supabase Auth (email + password). students.user_id links the row to the account.
//   2. The prototype fallback cookie `peerlink_demo_session` (lib/demo-session.ts), set when
//      Supabase isn't configured, can't be reached, or rejects the login. It names a student
//      by tap code. A new name gets its own student row here (3 credits, the column default).
//      Real accounts are protected: the cookie can never act as a student linked to a
//      Supabase login, except the six fictional seeded demo students (Ana, Ben, ...).
//
// Login is ON by default. Only NEXT_PUBLIC_REQUIRE_LOGIN=false turns it off (the offline
// "I am:" dropdown demo). NEXT_PUBLIC_DEMO_LOGIN=false turns off the fallback cookie only,
// back to strict Supabase-only login.
import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getDb } from "@/lib/db/server";
import { ApiError } from "@/lib/db/respond";
import { DEMO_COOKIE, decodeProfile, demoLoginOn } from "@/lib/demo-session";

export const loginRequired = () => process.env.NEXT_PUBLIC_REQUIRE_LOGIN !== "false"; // ON unless explicitly "false"

const supabaseConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** The Supabase Auth user id, or null (not set up, not logged in, or Supabase unreachable). */
async function supabaseUserId(): Promise<string | null> {
  if (!supabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser(); // verifies the session cookie with Supabase
    return data.user?.id ?? null;
  } catch {
    return null; // auth server down: fall through to the fallback cookie
  }
}

/**
 * The student named by the fallback cookie. Creates the row the first time a new name
 * logs in (same tap code every time for the same typed name, so a refresh is the same person).
 */
async function demoStudentId(): Promise<string | null> {
  if (!demoLoginOn()) return null;
  const profile = decodeProfile((await cookies()).get(DEMO_COOKIE)?.value);
  if (!profile) return null;

  const db = getDb();
  const find = () => db.from("students").select("id, user_id").eq("nfc_code", profile.code).maybeSingle();

  const { data: row, error } = await find();
  if (error) throw error;
  if (row) {
    // A real account's row can only be used through its own Supabase login.
    if (row.user_id && !profile.seeded) throw new ApiError("BAD_REQUEST", "That profile has its own login. Log in with its email and password.");
    return row.id as string;
  }
  if (profile.seeded) return null; // demo student missing: the database hasn't been seeded

  const { data: created, error: insertError } = await db
    .from("students")
    .insert({ name: profile.name, program: profile.program || null, nfc_code: profile.code }) // credits default to 3
    .select("id")
    .single();
  if (!insertError) return created.id as string;
  if (insertError.code === "23505") {
    // Two requests created it at the same moment: use the one that won.
    const again = await find();
    if (again.error) throw again.error;
    if (again.data) return again.data.id as string;
  }
  throw insertError;
}

/** The logged-in student's id, or null if nobody is logged in. */
export async function currentStudentId(): Promise<string | null> {
  const userId = await supabaseUserId();
  if (userId) {
    const { data: row, error } = await getDb().from("students").select("id").eq("user_id", userId).maybeSingle();
    if (error) throw error;
    if (row) return row.id as string;
    // A Supabase login without a student row: try the fallback cookie before giving up.
  }
  return demoStudentId();
}

/**
 * Throws unless the caller may act as `studentId`.
 * With login switched off this does nothing (offline/dropdown demo mode).
 * `allowed` lets a route accept more than one id (e.g. teacher OR learner).
 */
export async function assertActingAs(...allowed: string[]): Promise<void> {
  if (!loginRequired()) return;

  const me = await currentStudentId();
  if (!me) throw new ApiError("BAD_REQUEST", "Please log in first.");
  if (!allowed.includes(me)) throw new ApiError("BAD_REQUEST", "You can only do this as yourself.");
}
