import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

// GET /api/students/by-code/[code] — this is what a tap resolves
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  try {
    const { data: student, error } = await db
      .from("students")
      .select("*")
      .eq("nfc_code", code)
      .single();

    if (error || !student) {
      return respond(false, "STUDENT_NOT_FOUND", "No student matches that code");
    }

    return respond(true, "OK", "Student found", { student });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong looking up the code");
  }
}