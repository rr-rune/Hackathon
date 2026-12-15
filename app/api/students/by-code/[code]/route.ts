import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { STUDENT_COLUMNS } from "@/lib/db/queries";
import type { Student } from "@/lib/db/types";
import { cleanCardUid, isMissingColumn } from "@/lib/db/card";

// GET /api/students/by-code/[code] — what an NFC tap (or the manual code field) resolves.
// Looks at nfc_code (typed codes) first, then card_uid (a linked school ID's serial).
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
    if (data) return success("Student found", { student: data as Student });

    // Not a typed code: maybe a tapped school ID that its owner linked (students.card_uid).
    const uid = cleanCardUid(clean);
    if (uid) {
      const byCard = await getDb().from("students").select(STUDENT_COLUMNS).eq("card_uid", uid).maybeSingle();
      if (byCard.error && !isMissingColumn(byCard.error)) throw byCard.error;
      if (byCard.data) return success("Student found", { student: byCard.data as Student });
      throw new ApiError("STUDENT_NOT_FOUND", "That ID isn't linked to anyone yet. Ask them to link it on their Tap page.");
    }
    throw new ApiError("STUDENT_NOT_FOUND", "That code doesn't belong to any student yet.");
  } catch (err) {
    return handleError(err, "Something went wrong looking up the code.");
  }
}
