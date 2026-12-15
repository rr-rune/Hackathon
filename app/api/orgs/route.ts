import { getDb } from "@/lib/db/server";
import { handleError, success } from "@/lib/db/respond";
import type { Org } from "@/lib/db/types";

// GET /api/orgs?skill= → { orgs }
// With ?skill=, only orgs recruiting exactly that skill (case-insensitive), like the mock.
export async function GET(request: Request) {
  const skill = new URL(request.url).searchParams.get("skill")?.trim().toLowerCase();

  try {
    const { data, error } = await getDb().from("orgs").select("*").order("name");
    if (error) throw error;

    let orgs = (data ?? []) as Org[];
    if (skill) {
      // A handful of orgs: filtering here is simpler than an array query in SQL.
      orgs = orgs.filter((org) => (org.recruiting_skills ?? []).some((s) => s.toLowerCase() === skill));
    }

    return success("Orgs found", { orgs });
  } catch (err) {
    return handleError(err, "Something went wrong fetching orgs.");
  }
}
