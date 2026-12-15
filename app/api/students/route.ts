import { getDb } from "@/lib/db/server";
import { handleError, success } from "@/lib/db/respond";
import { likeSafe } from "@/lib/db/validate";
import { STUDENT_COLUMNS } from "@/lib/db/queries";
import type { Student } from "@/lib/db/types";

/** Ids of students who list a skill matching `pattern` (teach or want). */
async function studentIdsWithSkill(pattern: string): Promise<string[]> {
  const { data, error } = await getDb().from("skills").select("student_id").ilike("name", pattern);
  if (error) throw error;
  return [...new Set((data ?? []).map((r) => r.student_id as string))];
}

// GET /api/students?search=&skill=
//   search → name, program, or any skill name contains the text (case-insensitive)
//   skill  → lists exactly this skill (case-insensitive), as teacher or learner
// Same rules as the mock in lib/api.ts.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = likeSafe(searchParams.get("search") ?? "");
  const skill = likeSafe(searchParams.get("skill") ?? "");

  try {
    let query = getDb().from("students").select(STUDENT_COLUMNS).order("name");

    if (skill) {
      const ids = await studentIdsWithSkill(skill); // no wildcards → exact, ignoring case
      if (ids.length === 0) return success("No students found", { students: [] });
      query = query.in("id", ids);
    }

    if (search) {
      const ids = await studentIdsWithSkill(`%${search}%`);
      const filters = [`name.ilike.%${search}%`, `program.ilike.%${search}%`];
      if (ids.length > 0) filters.push(`id.in.(${ids.join(",")})`); // ids are UUIDs from our own table
      query = query.or(filters.join(","));
    }

    const { data, error } = await query;
    if (error) throw error;

    return success("Students found", { students: (data ?? []) as Student[] });
  } catch (err) {
    return handleError(err, "Something went wrong fetching students.");
  }
}
