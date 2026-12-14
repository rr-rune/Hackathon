import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";
import { computeMatch, groupSkillsByStudent, type SkillRow, type StudentRow } from "@/lib/db/matching";

// GET /api/match/[studentId]
export async function GET(
  request: Request,
  { params }: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await params;

  try {
    const { data: me, error: meError } = await db
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (meError || !me) {
      return respond(false, "STUDENT_NOT_FOUND", "No student with that id");
    }

    const { data: allSkills, error: skillsError } = await db
      .from("skills")
      .select("student_id, name, type");
    if (skillsError) throw skillsError;

    const { data: others, error: othersError } = await db
      .from("students")
      .select("*")
      .neq("id", studentId);
    if (othersError) throw othersError;

    const skillsByStudent = groupSkillsByStudent(allSkills as SkillRow[]);

    const matches = (others as StudentRow[])
      .map((other) => computeMatch(me, other, skillsByStudent))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);

    return respond(true, "OK", "Matches found", { matches });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong computing matches");
  }
}