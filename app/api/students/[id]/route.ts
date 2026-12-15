import { handleError, success } from "@/lib/db/respond";
import { findSkills, requireStudent } from "@/lib/db/queries";

// GET /api/students/[id] → { student, skills }
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const student = await requireStudent(id); // STUDENT_NOT_FOUND if missing
    const skills = await findSkills([student.id]);

    return success("Student found", { student, skills });
  } catch (err) {
    return handleError(err, "Something went wrong fetching the student.");
  }
}
