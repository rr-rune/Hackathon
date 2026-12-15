import { ApiError, handleError, success } from "@/lib/db/respond";
import { readJson, requireId } from "@/lib/db/validate";
import { findSkills, findStudents } from "@/lib/db/queries";
import { assertActingAs } from "@/lib/db/auth";
import { computeMatch, groupSkillsByStudent } from "@/lib/db/matching";

// POST /api/connect { studentAId, studentBId } → { studentA, studentB, match }
// The front end resolves the tapped code with GET /api/students/by-code/[code]
// first, then calls this with both ids. A = the person tapping, B = the ID tapped.
// Nothing is stored: a tap only reads two profiles (consent = the physical tap).
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const studentAId = requireId(body.studentAId, "studentAId");
    const studentBId = requireId(body.studentBId, "studentBId");

    if (studentAId === studentBId) {
      throw new ApiError("BAD_REQUEST", "That's your own ID. Tap someone else's.");
    }
    await assertActingAs(studentAId); // you can only tap in as yourself (when login is on)

    const [people, skills] = await Promise.all([
      findStudents([studentAId, studentBId]),
      findSkills([studentAId, studentBId]),
    ]);
    const studentA = people.find((p) => p.id === studentAId);
    const studentB = people.find((p) => p.id === studentBId);
    if (!studentA || !studentB) {
      throw new ApiError("STUDENT_NOT_FOUND", "We couldn't find one of those students.");
    }

    const m = computeMatch(studentA, studentB, groupSkillsByStudent(skills));

    // Named from A's point of view. lib/api.ts reads exactly these keys and
    // reshapes them into a Match, so don't rename them without telling the front end.
    return success("Connected", {
      studentA,
      studentB,
      match: {
        score: m.score,
        bTeachesAWants: m.theyTeachYouWant, // what B teaches that A wants to learn
        aTeachesBWants: m.youTeachTheyWant, // what A teaches that B wants to learn
        sharedInterests: m.sharedInterests,
      },
    });
  } catch (err) {
    return handleError(err, "Something went wrong connecting.");
  }
}
