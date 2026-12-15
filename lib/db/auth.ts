// "Who is making this request?" — used by every write route and by GET /api/me.
//
// CLAUDE.md Section 3 rule 5: students log in with Supabase Auth (email + password),
// and every write must come from the logged-in student, so nobody can act as someone else.
// students.user_id links each student row to its Supabase Auth account.
//
// Login is ON by default. Only NEXT_PUBLIC_REQUIRE_LOGIN=false turns it off. It is NEXT_PUBLIC_
// because the browser also needs to know which mode is on (login vs. the old "I am:"
// dropdown, which still runs the offline mock demo). It's a yes/no flag, not a secret.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getDb } from "@/lib/db/server";
import { ApiError } from "@/lib/db/respond";

export const loginRequired = () => process.env.NEXT_PUBLIC_REQUIRE_LOGIN !== "false"; // ON unless explicitly "false"

/** The student id linked to the logged-in Supabase Auth user, or null if nobody is logged in. */
export async function currentStudentId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser(); // verifies the session cookie with Supabase
  if (!data.user) return null;

  const { data: row, error } = await getDb()
    .from("students")
    .select("id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (error) throw error;
  return row?.id ?? null;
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
