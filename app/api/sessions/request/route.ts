import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { readJson, requireId, requireString } from "@/lib/db/validate";
import { findStudents } from "@/lib/db/queries";
import { assertActingAs } from "@/lib/db/auth";
import type { Session } from "@/lib/db/types";

// POST /api/sessions/request { teacherId, learnerId, skillName } → { session }
// Creates a "requested" session. No credits move here; they only move in
// confirm_session once BOTH sides confirm (Section 3 rule 2).
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const teacherId = requireId(body.teacherId, "teacherId");
    const learnerId = requireId(body.learnerId, "learnerId");
    const skillName = requireString(body.skillName, "Skill", 60);

    if (teacherId === learnerId) {
      throw new ApiError("BAD_REQUEST", "Teacher and learner can't be the same person.");
    }
    await assertActingAs(teacherId, learnerId); // must be one of the two (when login is on)

    const people = await findStudents([teacherId, learnerId]);
    const learner = people.find((p) => p.id === learnerId);
    if (!learner || !people.some((p) => p.id === teacherId)) {
      throw new ApiError("STUDENT_NOT_FOUND", "We couldn't find one of those students.");
    }
    // Section 3 rule 3: a learner with 0 credits can't request. (Re-checked at completion too.)
    if (learner.credits < 1) {
      throw new ApiError("INSUFFICIENT_CREDITS", "You need at least 1 credit. Teach a session to earn one.");
    }

    const { data, error } = await getDb()
      .from("sessions")
      .insert({ teacher_id: teacherId, learner_id: learnerId, skill_name: skillName })
      .select("*")
      .single();

    if (error) {
      // 23505 = the "one open request" unique index: a double tap, or already requested.
      if (error.code === "23505") {
        throw new ApiError("BAD_REQUEST", "You already have an open request for this skill with this person.");
      }
      throw error;
    }

    return success("Session requested", { session: data as Session });
  } catch (err) {
    return handleError(err, "Something went wrong requesting the session.");
  }
}
