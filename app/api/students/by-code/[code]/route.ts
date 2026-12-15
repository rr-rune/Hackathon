import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { STUDENT_COLUMNS } from "@/lib/db/queries";
import type { Student } from "@/lib/db/types";
import { cardUidForms, isMissingColumn } from "@/lib/db/card";
import { normalizeCode, parseNfcPayload } from "@/lib/nfc";

// GET /api/students/by-code/[code] — what an NFC tap, a pasted NFC Tools value or the
// manual code field resolves. [code] can be a code ("ben-2402"), a serial number
// ("04:85:c8:5a:40:2b:80") or a whole tap link (".../tap?code=BEN-2402"); lib/nfc.ts reads it.
// Order: exact nfc_code → linked school ID (card_uid) → nfc_code ignoring hyphens/spaces.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params; // Next.js already URL-decodes params
    const tap = parseNfcPayload(code);
    if (!tap) throw new ApiError("STUDENT_NOT_FOUND", "That code doesn't belong to any student yet.");
    const db = getDb();

    // 1. A typed code, exactly as stored (uses the unique index).
    const exact = await db.from("students").select(STUDENT_COLUMNS).eq("nfc_code", tap.value).maybeSingle();
    if (exact.error) throw exact.error; // real outage → SERVER_ERROR ("network error" on the Tap screen)
    if (exact.data) return success("Student found", { student: exact.data as Student });

    // 2. A school ID's serial number that its owner linked.
    if (tap.kind === "uid") {
      const byCard = await db
        .from("students")
        .select(STUDENT_COLUMNS)
        .in("card_uid", cardUidForms(tap.normalized))
        .limit(1)
        .maybeSingle();
      if (byCard.error && !isMissingColumn(byCard.error)) throw byCard.error;
      if (byCard.data) return success("Student found", { student: byCard.data as Student });
    }

    // 3. Same code typed without its hyphen ("ben01" → "BEN-01"). Codes are short and few.
    const all = await db.from("students").select("nfc_code");
    if (all.error) throw all.error;
    const hit = (all.data ?? []).find((s) => normalizeCode(String(s.nfc_code)) === tap.normalized);
    if (hit) {
      const found = await db.from("students").select(STUDENT_COLUMNS).eq("nfc_code", hit.nfc_code).maybeSingle();
      if (found.error) throw found.error;
      if (found.data) return success("Student found", { student: found.data as Student });
    }

    throw new ApiError(
      "STUDENT_NOT_FOUND",
      tap.kind === "uid"
        ? "That ID isn't linked to anyone yet. Its owner can link it on My Profile."
        : "That code doesn't belong to any student yet.",
    );
  } catch (err) {
    return handleError(err, "Something went wrong looking up the code.");
  }
}
