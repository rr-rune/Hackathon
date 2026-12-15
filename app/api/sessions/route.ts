import { getDb } from "@/lib/db/server";
import { handleError, success } from "@/lib/db/respond";
import { isUuid } from "@/lib/db/validate";
import type { Session } from "@/lib/db/types";

// GET /api/sessions?studentId= → { sessions }, newest first.
// With studentId: only sessions where that student is the teacher OR the learner.
export async function GET(request: Request) {
  const studentId = new URL(request.url).searchParams.get("studentId")?.trim();

  try {
    // Not one of our ids (e.g. an old mock id) → that student simply has no sessions.
    if (studentId && !isUuid(studentId)) return success("Sessions found", { sessions: [] });

    let query = getDb().from("sessions").select("*").order("created_at", { ascending: false });
    // Safe to put in the filter string: isUuid() above allows only hex digits and dashes.
    if (studentId) query = query.or(`teacher_id.eq.${studentId},learner_id.eq.${studentId}`);

    const { data, error } = await query;
    if (error) throw error;

    return success("Sessions found", { sessions: (data ?? []) as Session[] });
  } catch (err) {
    return handleError(err, "Something went wrong fetching sessions.");
  }
}
