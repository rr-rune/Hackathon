import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";
import { requireString, requireOneOf } from "@/lib/db/validate";

// POST /api/skills  { studentId, name, type: "teach" | "want" }
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const studentId = requireString(body.studentId, "studentId");
    const name = requireString(body.name, "name");
    const type = requireOneOf(body.type, "type", ["teach", "want"] as const);

    const { data: student, error: studentError } = await db
      .from("students")
      .select("id")
      .eq("id", studentId)
      .single();

    if (studentError || !student) {
      return respond(false, "STUDENT_NOT_FOUND", "No student with that id");
    }

    const { data: skill, error } = await db
      .from("skills")
      .insert({ student_id: studentId, name, type })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return respond(
          false,
          "DUPLICATE_SKILL",
          `This student already has "${name}" listed as something they ${type}`
        );
      }
      throw error;
    }

    return respond(true, "OK", "Skill added", { skill });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("BAD_REQUEST")) {
      return respond(false, "BAD_REQUEST", err.message.replace("BAD_REQUEST: ", ""));
    }
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong adding the skill");
  }
}