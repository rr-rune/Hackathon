import { getDb } from "@/lib/db/server";
import { handleError, success } from "@/lib/db/respond";
import { STUDENT_COLUMNS, findSkills, requireStudent } from "@/lib/db/queries";
import { computeMatch, groupSkillsByStudent } from "@/lib/db/matching";
import type { Student } from "@/lib/db/types";

// GET /api/match/[studentId] → { matches } ranked high to low, score-0 students left out.
// One campus is small (hundreds of students), so we load everyone once and score in
// memory: 3 queries total, no matter how many students there are.
export async function GET(_request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    const { studentId } = await params;
    const me = await requireStudent(studentId);

    const [othersResult, allSkills] = await Promise.all([
      getDb().from("students").select(STUDENT_COLUMNS).neq("id", me.id),
      findSkills(),
    ]);
    if (othersResult.error) throw othersResult.error;

    const skillsByStudent = groupSkillsByStudent(allSkills);
    const matches = ((othersResult.data ?? []) as Student[])
      .map((other) => computeMatch(me, other, skillsByStudent))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);

    return success("Matches found", { matches });
  } catch (err) {
    return handleError(err, "Something went wrong finding your matches.");
  }
}
