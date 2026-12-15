import { connection } from "next/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { currentStudentId } from "@/lib/db/auth";
import { requireStudent } from "@/lib/db/queries";

// GET /api/me → { student } — the student who is logged in right now.
// The app shell calls this once to know "who am I" (replaces the "I am:" dropdown).
// Small addition to the Section 6 contract; same { ok, code, message, data } envelope.
export async function GET() {
  await connection(); // per-request only: never prerender (it depends on the login cookie)

  try {
    const id = await currentStudentId();
    if (!id) throw new ApiError("BAD_REQUEST", "Please log in first.");

    const student = await requireStudent(id);
    return success("Logged in", { student });
  } catch (err) {
    return handleError(err, "Something went wrong checking your login.");
  }
}
