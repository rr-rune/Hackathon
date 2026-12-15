// "Who is making this request?" — one helper used by every write route.
//
// CLAUDE.md Section 3 rule 5 (LOCKED) says the prototype has NO real login:
// the user picks themselves from the "I am:" dropdown. So by default this
// check is OFF and the student id in the request body is trusted.
//
// Supabase Auth login is built and ready, behind ONE switch:
//   REQUIRE_LOGIN=true in .env.local  →  every write must come from the
//   logged-in student (nobody can act as someone else).
// Turn it on only after the team lead approves the change to Section 3 rule 5
// and the front end reads "who am I" from the login instead of the dropdown.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getDb } from "@/lib/db/server";
import { ApiError } from "@/lib/db/respond";

export const loginRequired = () => process.env.REQUIRE_LOGIN === "true";

/** The student id linked to the logged-in Supabase Auth user, or null. */
async function currentStudentId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser(); // verifies the session with Supabase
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
 * With REQUIRE_LOGIN off this does nothing (dropdown prototype).
 * `allowed` lets a route accept more than one id (e.g. teacher OR learner).
 */
export async function assertActingAs(...allowed: string[]): Promise<void> {
  if (!loginRequired()) return;

  const me = await currentStudentId();
  if (!me) throw new ApiError("BAD_REQUEST", "Please log in first.");
  if (!allowed.includes(me)) throw new ApiError("BAD_REQUEST", "You can only do this as yourself.");
}
