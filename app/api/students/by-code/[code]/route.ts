import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { STUDENT_COLUMNS } from "@/lib/db/queries";
import type { Student } from "@/lib/db/types";

// GET /api/students/by-code/[code] — what an NFC tap (or the manual code field) resolves.
// Codes are stored in UPPER CASE, so "ben-2402" finds "BEN-2402" and still uses the unique index.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const clean = code.trim().toUpperCase(); // Next.js already URL-decodes params
    if (!clean || clean.length > 64) {
      throw new ApiError("STUDENT_NOT_FOUND", "That code doesn't belong to any student yet.");
    }

    const { data, error } = await getDb()
      .from("students")
      .select(STUDENT_COLUMNS)
      .eq("nfc_code", clean)
      .maybeSingle();
    if (error) throw error; // real outage → SERVER_ERROR ("network error" on the Tap screen)
    if (!data) throw new ApiError("STUDENT_NOT_FOUND", "That code doesn't belong to any student yet.");

    return success("Student found", { student: data as Student });
  } catch (err) {
    return handleError(err, "Something went wrong looking up the code.");
  }
}
