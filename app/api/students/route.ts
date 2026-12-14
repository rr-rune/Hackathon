import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

// GET /api/students?search=&skill=
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();
  const skill = searchParams.get("skill")?.trim();

  try {
    let studentIds: string[] | null = null;

    // If filtering by skill, first find which students teach/want it
    if (skill) {
      const { data: skillRows, error: skillError } = await db
        .from("skills")
        .select("student_id")
        .ilike("name", `%${skill}%`);

      if (skillError) throw skillError;
      studentIds = [...new Set(skillRows.map((r) => r.student_id))];

      if (studentIds.length === 0) {
        return respond(true, "OK", "No students found", { students: [] });
      }
    }

    let query = db.from("students").select("*").order("name");
    if (studentIds) query = query.in("id", studentIds);
    if (search) query = query.or(`name.ilike.%${search}%,program.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) throw error;

    return respond(true, "OK", "Students found", { students: data });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong fetching students");
  }
}