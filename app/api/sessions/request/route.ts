import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";
import { requireString } from "@/lib/db/validate";

// POST /api/sessions/request  { teacherId, learnerId, skillName }
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const teacherId = requireString(body.teacherId, "teacherId");
    const learnerId = requireString(body.learnerId, "learnerId");
    const skillName = requireString(body.skillName, "skillName");

    if (teacherId === learnerId) {
      return respond(false, "BAD_REQUEST", "Teacher and learner can't be the same person");
    }

    const { data: people, error: peopleError } = await db
      .from("students")
      .select("id, credits")
      .in("id", [teacherId, learnerId]);
    if (peopleError) throw peopleError;

    const teacher = people?.find((p) => p.id === teacherId);
    const learner = people?.find((p) => p.id === learnerId);

    if (!teacher || !learner) {
      return respond(false, "STUDENT_NOT_FOUND", "Teacher or learner not found");
    }
    if (learner.credits < 1) {
      return respond(false, "INSUFFICIENT_CREDITS", "This student has no credits left to spend");
    }

    const { data: session, error } = await db
      .from("sessions")
      .insert({ teacher_id: teacherId, learner_id: learnerId, skill_name: skillName })
      .select()
      .single();
    if (error) throw error;

    return respond(true, "OK", "Session requested", { session });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("BAD_REQUEST")) {
      return respond(false, "BAD_REQUEST", err.message.replace("BAD_REQUEST: ", ""));
    }
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong requesting the session");
  }
}