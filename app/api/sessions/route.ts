import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

// GET /api/sessions?studentId=
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get("studentId")?.trim();

  try {
    let query = db.from("sessions").select("*").order("created_at", { ascending: false });

    if (studentId) {
      query = query.or(`teacher_id.eq.${studentId},learner_id.eq.${studentId}`);
    }

    const { data, error } = await query;
    if (error) throw error;

    return respond(true, "OK", "Sessions found", { sessions: data });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong fetching sessions");
  }
}