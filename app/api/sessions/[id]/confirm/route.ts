import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";
import { requireString } from "@/lib/db/validate";

// POST /api/sessions/[id]/confirm  { byStudentId }
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const byStudentId = requireString(body.byStudentId, "byStudentId");

    const { data, error } = await db.rpc("confirm_session", {
      p_session_id: id,
      p_student_id: byStudentId,
    });

    if (error) {
      const msg = error.message;
      if (msg.includes("SESSION_NOT_FOUND")) return respond(false, "SESSION_NOT_FOUND", "No session with that id");
      if (msg.includes("ALREADY_CONFIRMED")) return respond(false, "ALREADY_CONFIRMED", "Already confirmed by you, or this session already finished");
      if (msg.includes("BAD_REQUEST")) return respond(false, "BAD_REQUEST", "This student isn't part of this session");
      if (msg.includes("INSUFFICIENT_CREDITS")) return respond(false, "INSUFFICIENT_CREDITS", "The learner doesn't have enough credits");
      throw error;
    }

    const result = data?.[0];
    return respond(
      true,
      "OK",
      result.credits_moved ? "Session completed, credits moved" : "Confirmation recorded",
      { session: result, creditsMoved: result.credits_moved }
    );
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("BAD_REQUEST")) {
      return respond(false, "BAD_REQUEST", err.message.replace("BAD_REQUEST: ", ""));
    }
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong confirming the session");
  }
}