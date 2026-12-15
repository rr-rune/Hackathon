import { connection } from "next/server";
import { getDb } from "@/lib/db/server";
import { handleError, success } from "@/lib/db/respond";

// GET /api/health → is the database actually answering? (cheap 1-row read)
export async function GET() {
  // Wait for a real request: never prerender this at build time
  // (so `npm run build` works without keys, and the answer is always live).
  await connection();

  try {
    const { error } = await getDb().from("orgs").select("id").limit(1);
    if (error) throw error;
    return success("Backend and database are running", {});
  } catch (err) {
    return handleError(err, "The database isn't reachable right now.");
  }
}
