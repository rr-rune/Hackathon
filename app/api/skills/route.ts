import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { readJson, requireId, requireOneOf, requireString } from "@/lib/db/validate";
import { requireStudent } from "@/lib/db/queries";
import { assertActingAs } from "@/lib/db/auth";
import type { Skill } from "@/lib/db/types";

// POST /api/skills { studentId, name, type: "teach" | "want" } → { skill }
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const studentId = requireId(body.studentId, "studentId");
    const name = requireString(body.name, "Skill name", 60);
    const type = requireOneOf(body.type, "type", ["teach", "want"] as const);

    await assertActingAs(studentId); // you can only edit your own profile (when login is on)
    await requireStudent(studentId);

    const { data, error } = await getDb()
      .from("skills")
      .insert({ student_id: studentId, name, type })
      .select("id, student_id, name, type")
      .single();

    if (error) {
      // 23505 = unique violation: same skill (ignoring case) already on this list.
      if (error.code === "23505") throw new ApiError("DUPLICATE_SKILL", "You already listed that skill.");
      throw error;
    }

    return success("Skill added", { skill: data as Skill });
  } catch (err) {
    return handleError(err, "Something went wrong adding the skill.");
  }
}
