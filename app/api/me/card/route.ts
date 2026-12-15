import { connection } from "next/server";
import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { readJson } from "@/lib/db/validate";
import { currentStudentId } from "@/lib/db/auth";
import { cardUidForms, cleanCardUid, isMissingColumn } from "@/lib/db/card";

// /api/me/card — link the logged-in student's school ID card (its NFC serial number).
// OWNER: Back end · added for the "link your ID first" flow (Dang, Dec 15).
//   GET    → { linked, ready }   linked = this student has a card; ready = the column exists
//   POST   { cardUid } → { linked: true }   saves the serial the phone read from YOUR card
//   DELETE → { linked: false }  unlinks it (e.g. lost card, or re-doing the demo)
// Needs supabase/card-link.sql (adds students.card_uid). Until it is run, GET says ready:false
// and the rest of the app keeps working. Same { ok, code, message, data } envelope.

const notReady = () =>
  new ApiError("SERVER_ERROR", "ID linking isn't switched on yet. Run supabase/card-link.sql in Supabase first.");

async function me(): Promise<string> {
  const id = await currentStudentId();
  if (!id) throw new ApiError("BAD_REQUEST", "Please log in first.");
  return id;
}

export async function GET() {
  await connection();
  try {
    const id = await me();
    const { data, error } = await getDb().from("students").select("card_uid").eq("id", id).maybeSingle();
    if (isMissingColumn(error)) return success("ID linking not set up", { linked: false, ready: false });
    if (error) throw error;
    return success("Card status", { linked: Boolean(data?.card_uid), ready: true });
  } catch (err) {
    return handleError(err, "Something went wrong checking your ID.");
  }
}

export async function POST(request: Request) {
  try {
    const id = await me();
    const body = await readJson(request);
    const uid = cleanCardUid(body.cardUid);
    if (!uid) throw new ApiError("BAD_REQUEST", "That doesn't look like a serial number. Copy it from NFC Tools' Read tab, like 04:85:C8:5A:40:2B:80.");

    const db = getDb();
    // One card, one student: refuse a card someone else already linked.
    const { data: owner, error: findError } = await db
      .from("students")
      .select("id, name")
      .in("card_uid", cardUidForms(uid))
      .limit(1)
      .maybeSingle();
    if (isMissingColumn(findError)) throw notReady();
    if (findError) throw findError;
    if (owner && owner.id !== id) {
      throw new ApiError("BAD_REQUEST", `That ID is already linked to ${String(owner.name).split(" ")[0]}. Scan your own ID.`);
    }

    const { error } = await db.from("students").update({ card_uid: uid }).eq("id", id);
    if (isMissingColumn(error)) throw notReady();
    if (error?.code === "23505") throw new ApiError("BAD_REQUEST", "That ID is already linked to someone else.");
    if (error) throw error;
    return success("ID linked", { linked: true });
  } catch (err) {
    return handleError(err, "Something went wrong linking your ID.");
  }
}

export async function DELETE() {
  try {
    const id = await me();
    const { error } = await getDb().from("students").update({ card_uid: null }).eq("id", id);
    if (isMissingColumn(error)) throw notReady();
    if (error) throw error;
    return success("ID unlinked", { linked: false });
  } catch (err) {
    return handleError(err, "Something went wrong unlinking your ID.");
  }
}
