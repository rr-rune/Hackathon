import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";
import { requireString } from "@/lib/db/validate";
import { computeMatch, groupSkillsByStudent, type SkillRow, type StudentRow } from "@/lib/db/matching";

// POST /api/connect  { studentAId, studentBId }
// The front end resolves each tapped code via GET /api/students/by-code/[code]
// first, then calls this with both resulting ids.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const studentAId = requireString(body.studentAId, "studentAId");
    const studentBId = requireString(body.studentBId, "studentBId");

    if (studentAId === studentBId) {
      return respond(false, "BAD_REQUEST", "Can't connect a student with themselves");
    }

    const { data: students, error: studentsError } = await db
      .from("students")
      .select("*")
      .in("id", [studentAId, studentBId]);
    if (studentsError) throw studentsError;

    const studentA = students?.find((s) => s.id === studentAId);
    const studentB = students?.find((s) => s.id === studentBId);

    if (!studentA || !studentB) {
      return respond(false, "STUDENT_NOT_FOUND", "One or both students were not found");
    }

    const { data: allSkills, error: skillsError } = await db
      .from("skills")
      .select("student_id, name, type")
      .in("student_id", [studentAId, studentBId]);
    if (skillsError) throw skillsError;

    const skillsByStudent = groupSkillsByStudent(allSkills as SkillRow[]);
    const match = computeMatch(studentA as StudentRow, studentB as StudentRow, skillsByStudent);

    return respond(true, "OK", "Connected", {
      studentA,
      studentB,
      match: {
        score: match.score,
        bTeachesAWants: match.theyTeachYouWant, // what B teaches that A wants to learn
        aTeachesBWants: match.youTeachTheyWant, // what A teaches that B wants to learn
        sharedInterests: match.sharedInterests,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("BAD_REQUEST")) {
      return respond(false, "BAD_REQUEST", err.message.replace("BAD_REQUEST: ", ""));
    }
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong connecting students");
  }
}