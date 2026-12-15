import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { isUuid, readJson, requireId } from "@/lib/db/validate";
import { assertActingAs } from "@/lib/db/auth";
import type { Session } from "@/lib/db/types";

// What the confirm_session SQL function returns (see supabase/schema.sql).
type ConfirmResult =
  | { code: "OK"; session: Session; creditsMoved: boolean }
  | { code: "SESSION_NOT_FOUND" | "ALREADY_CONFIRMED" | "BAD_REQUEST" | "INSUFFICIENT_CREDITS" };

const MESSAGES = {
  SESSION_NOT_FOUND: "We couldn't find that session.",
  ALREADY_CONFIRMED: "You already confirmed this session, or it's already closed.",
  BAD_REQUEST: "Only the teacher or the learner can confirm this session.",
  INSUFFICIENT_CREDITS: "The learner has no credits left, so this session can't be completed.",
} as const;

// POST /api/sessions/[id]/confirm { byStudentId } → { session, creditsMoved }
// All the logic (record confirmation, move credits once, mark completed) runs inside
// ONE Postgres transaction in confirm_session, with row locks. A double tap can
// never credit twice. This route only validates input and translates the result.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: sessionId } = await params;
    if (!isUuid(sessionId)) throw new ApiError("SESSION_NOT_FOUND", MESSAGES.SESSION_NOT_FOUND);

    const body = await readJson(request);
    const byStudentId = requireId(body.byStudentId, "byStudentId");
    await assertActingAs(byStudentId); // you can only confirm as yourself (when login is on)

    const { data, error } = await getDb().rpc("confirm_session", {
      p_session_id: sessionId,
      p_student_id: byStudentId,
    });
    if (error) throw error;

    const result = data as ConfirmResult | null;
    if (!result?.code) {
      // The database still has an old confirm_session: run supabase/schema.sql.
      throw new Error("confirm_session returned an unexpected shape");
    }
    if (result.code !== "OK") throw new ApiError(result.code, MESSAGES[result.code]);

    return success(
      result.creditsMoved ? "Session completed. Credits moved." : "Confirmed. Waiting for the other side.",
      { session: result.session, creditsMoved: result.creditsMoved }
    );
  } catch (err) {
    return handleError(err, "Something went wrong confirming the session.");
  }
}
