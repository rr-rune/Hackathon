import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

// GET /api/orgs?skill=
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const skill = searchParams.get("skill")?.trim();

  try {
    const { data, error } = await db.from("orgs").select("*").order("name");
    if (error) throw error;

    let orgs = data ?? [];
    if (skill) {
      const needle = skill.toLowerCase();
      orgs = orgs.filter((org) =>
        (org.recruiting_skills ?? []).some((s: string) => s.toLowerCase().includes(needle))
      );
    }

    return respond(true, "OK", "Orgs found", { orgs });
  } catch (err) {
    console.error(err);
    return respond(false, "SERVER_ERROR", "Something went wrong fetching orgs");
  }
}