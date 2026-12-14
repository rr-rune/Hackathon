import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

// GET /api/students/[id]
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const { data: student, error: studentError } = await db
      .from("students")
      .select("*")
      .eq("id", id)
      .single();

    if (studentError || !student) {
      return respond(false, "STUDENT_NOT_FOUND", "No student with that id");
    }

    const { data: skills, error: skillsError } = await db
      .from("skills")
      .select("*")
      .eq("student_id", id);

    if (skillsError) throw skillsError;

    return respond(true, "OK", "Student found", { student, skills });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong fetching the student");
  }
}